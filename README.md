# AI Job Screening System

A full-stack AI Job Screening System built for a national-level hackathon.

## Features
- **Landing Page**: Modern introduction to the platform.
- **Job Listings**: View open positions and required skills.
- **Job Details & Resume Upload**: Upload a PDF resume to apply for a specific job.
- **Candidate Result Page**: View the AI-generated match score, extracted skills, and missing skills.
- **HR Analytics Dashboard**: Visualize candidate categories, application trends, and skill gaps using Recharts.

## Tech Stack
- **Frontend**: Next.js (App Router), TypeScript, Tailwind CSS, Recharts, Lucide React.
- **Backend (Functional Demo)**: Next.js API Routes using Gemini API for advanced resume parsing and skill extraction.
- **Backend (Requested)**: Python FastAPI server with PyMuPDF and spaCy (located in the `/backend` folder).

## Folder Structure
```
/
├── app/
│   ├── api/
│   │   └── upload/
│   │       └── route.ts       # Next.js API route (Gemini AI integration)
│   ├── hr/
│   │   └── dashboard/
│   │       └── page.tsx       # HR Analytics Dashboard
│   ├── jobs/
│   │   ├── [id]/
│   │   │   └── page.tsx       # Job Details & Resume Upload
│   │   └── page.tsx           # Job Listings
│   ├── globals.css            # Tailwind CSS
│   ├── layout.tsx             # Root Layout
│   └── page.tsx               # Landing Page
├── backend/
│   ├── main.py                # Python FastAPI Server
│   └── requirements.txt       # Python Dependencies
├── components/
│   └── ui/                    # Reusable UI Components (Buttons, Progress)
├── package.json               # Node.js Dependencies
└── README.md                  # Project Instructions
```

## How to Run the Project

### 1. Running the Next.js Full-Stack App (Recommended for Demo)
The Next.js app includes a fully functional backend using API routes and the Gemini API for superior resume parsing.

1. Install Node.js dependencies:
   ```bash
   npm install
   ```
2. Set up your environment variables. Create a `.env` file in the root directory and add your Gemini API key:
   ```env
   NEXT_PUBLIC_GEMINI_API_KEY="your_gemini_api_key_here"
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```
4. Open [http://localhost:3000](http://localhost:3000) in your browser.

### 2. Running the Python FastAPI Backend (Optional)
If you specifically need to run the Python backend for your hackathon submission:

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Create a virtual environment and activate it:
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows use `venv\Scripts\activate`
   ```
3. Install the Python dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Download the spaCy language model:
   ```bash
   python -m spacy download en_core_web_sm
   ```
5. Start the FastAPI server:
   ```bash
   python main.py
   ```
   The API will be available at `http://localhost:8000`.

*Note: To connect the Next.js frontend to the Python backend, you would need to update the fetch URLs in `app/jobs/[id]/page.tsx`, `app/results/[id]/page.tsx`, and `app/hr/dashboard/page.tsx` from `/api/...` to `http://localhost:8000/api/...`.*
