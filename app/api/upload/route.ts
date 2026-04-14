import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenAI, Type } from '@google/genai';
import { resultsStore } from '@/lib/store';

// Initialize Gemini API
const ai = new GoogleGenAI({ apiKey: process.env.NEXT_PUBLIC_GEMINI_API_KEY || process.env.GEMINI_API_KEY });

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get('resume') as File | null;
    const jobId = formData.get('jobId') as string | null;
    const requiredSkillsStr = formData.get('requiredSkills') as string | null;

    if (!file || !jobId || !requiredSkillsStr) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const requiredSkills = JSON.parse(requiredSkillsStr) as string[];

    // Convert file to base64
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const base64Pdf = buffer.toString('base64');

    // Call Gemini to extract skills
    const prompt = `
      You are an expert HR recruiter. Extract the candidate's name, email, and a list of their technical and professional skills from the provided resume.
      Also, provide a brief summary of their experience.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: {
        parts: [
          {
            inlineData: {
              data: base64Pdf,
              mimeType: 'application/pdf',
            },
          },
          {
            text: prompt,
          },
        ],
      },
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            candidateName: { type: Type.STRING },
            email: { type: Type.STRING },
            summary: { type: Type.STRING },
            extractedSkills: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
          },
          required: ['candidateName', 'email', 'summary', 'extractedSkills'],
        },
      },
    });

    const resultText = response.text;
    if (!resultText) {
      throw new Error('Failed to generate content from Gemini');
    }

    const extractedData = JSON.parse(resultText);
    const extractedSkills = (extractedData.extractedSkills || []).map((s: string) => s.toLowerCase());
    const reqSkillsLower = requiredSkills.map((s) => s.toLowerCase());

    // Calculate match score
    let matchedCount = 0;
    const matchedSkills: string[] = [];
    const missingSkills: string[] = [];

    reqSkillsLower.forEach((reqSkill, index) => {
      // Simple substring matching for skills
      const isMatch = extractedSkills.some((extSkill: string) => 
        extSkill.includes(reqSkill) || reqSkill.includes(extSkill)
      );
      
      if (isMatch) {
        matchedCount++;
        matchedSkills.push(requiredSkills[index]);
      } else {
        missingSkills.push(requiredSkills[index]);
      }
    });

    const score = Math.round((matchedCount / requiredSkills.length) * 100);

    let category = 'weak match';
    if (score >= 80) category = 'strong match';
    else if (score >= 50) category = 'partial match';

    const resultId = Math.random().toString(36).substring(7);
    
    const finalResult = {
      id: resultId,
      jobId,
      candidateName: extractedData.candidateName || 'Unknown Candidate',
      email: extractedData.email || 'No email provided',
      summary: extractedData.summary || 'No summary available',
      extractedSkills: extractedData.extractedSkills,
      matchedSkills,
      missingSkills,
      score,
      category,
      timestamp: new Date().toISOString(),
    };

    // Store result
    resultsStore.set(resultId, finalResult);

    return NextResponse.json(finalResult);
  } catch (error: any) {
    console.error('Error processing resume:', error);
    return NextResponse.json({ error: error.message || 'Internal server error' }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id');

  if (id) {
    const result = resultsStore.get(id);
    if (result) {
      return NextResponse.json(result);
    }
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }

  // Return all results for dashboard
  const allResults = Array.from(resultsStore.values());
  return NextResponse.json(allResults);
}
