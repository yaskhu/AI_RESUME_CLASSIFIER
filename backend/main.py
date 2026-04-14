from fastapi import FastAPI, File, UploadFile, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import fitz  # PyMuPDF
import spacy
import json
import uuid
from typing import List

app = FastAPI(title="AI Job Screening API")

# Enable CORS for Next.js frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load spaCy model (ensure you run: python -m spacy download en_core_web_sm)
try:
    nlp = spacy.load("en_core_web_sm")
except OSError:
    print("Warning: en_core_web_sm not found. Please run: python -m spacy download en_core_web_sm")
    nlp = None

# In-memory store for demo purposes
results_store = {}

class JobRequirement(BaseModel):
    jobId: str
    requiredSkills: List[str]

def extract_text_from_pdf(file_bytes: bytes) -> str:
    try:
        doc = fitz.open(stream=file_bytes, filetype="pdf")
        text = ""
        for page in doc:
            text += page.get_text()
        return text
    except Exception as e:
        raise Exception(f"Failed to parse PDF: {str(e)}")

def extract_skills_with_spacy(text: str) -> List[str]:
    if not nlp:
        return []
    
    doc = nlp(text)
    # A simple heuristic: extract proper nouns or known tech keywords
    # In a real app, you'd use a custom NER model trained on skills
    extracted = set()
    for ent in doc.ents:
        if ent.label_ in ["ORG", "PRODUCT", "GPE"]:
            extracted.add(ent.text.lower())
            
    # Also look for common tech keywords directly
    common_skills = ["python", "react", "next.js", "typescript", "javascript", "fastapi", "sql", "docker", "pandas", "scikit-learn"]
    text_lower = text.lower()
    for skill in common_skills:
        if skill in text_lower:
            extracted.add(skill)
            
    return list(extracted)

@app.post("/api/upload")
async def upload_resume(
    resume: UploadFile = File(...),
    jobId: str = Form(...),
    requiredSkills: str = Form(...)
):
    if not resume.filename.endswith('.pdf'):
        raise HTTPException(status_code=400, detail="Only PDF files are supported")

    try:
        req_skills = json.loads(requiredSkills)
    except json.JSONDecodeError:
        raise HTTPException(status_code=400, detail="Invalid requiredSkills format")

    # 1. Read PDF
    contents = await resume.read()
    
    # 2. Extract text using PyMuPDF
    try:
        text = extract_text_from_pdf(contents)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

    # 3. Extract skills using spaCy
    extracted_skills = extract_skills_with_spacy(text)
    
    # Fallback if spaCy didn't find much (for demo purposes)
    if len(extracted_skills) < 2:
        text_lower = text.lower()
        extracted_skills = [s for s in req_skills if s.lower() in text_lower]

    # 4. Candidate job matching & 5. Match score calculation
    req_skills_lower = [s.lower() for s in req_skills]
    matched_skills = []
    missing_skills = []
    
    matched_count = 0
    for i, req_skill in enumerate(req_skills_lower):
        # Simple matching logic
        is_match = any(req_skill in ext_skill or ext_skill in req_skill for ext_skill in extracted_skills)
        if is_match:
            matched_count += 1
            matched_skills.append(req_skills[i])
        else:
            missing_skills.append(req_skills[i])

    # Score formula: score = matched_skills / required_skills * 100
    score = round((matched_count / len(req_skills)) * 100) if req_skills else 0

    # Candidate categories
    if score >= 80:
        category = "strong match"
    elif score >= 50:
        category = "partial match"
    else:
        category = "weak match"

    result_id = str(uuid.uuid4())[:8]
    
    result = {
        "id": result_id,
        "jobId": jobId,
        "candidateName": "Candidate (Extracted)", # In a real app, use NER for name
        "email": "candidate@example.com",
        "summary": "Extracted summary from resume...",
        "extractedSkills": extracted_skills,
        "matchedSkills": matched_skills,
        "missingSkills": missing_skills,
        "score": score,
        "category": category
    }
    
    results_store[result_id] = result
    
    return result

@app.get("/api/results/{result_id}")
async def get_result(result_id: str):
    if result_id not in results_store:
        raise HTTPException(status_code=404, detail="Result not found")
    return results_store[result_id]

@app.get("/api/results")
async def get_all_results():
    return list(results_store.values())

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
