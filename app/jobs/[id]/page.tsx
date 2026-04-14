'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Briefcase, MapPin, Building, UploadCloud, Loader2, FileText } from 'lucide-react';
import { JOBS } from '@/lib/data';
import { GoogleGenAI, Type } from '@google/genai';

export default function JobDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const jobId = params.id as string;
  const job = JOBS.find((j) => j.id === jobId);

  const [file, setFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!job) {
    return <div className="p-12 text-center text-xl text-slate-500">Job not found.</div>;
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setError(null);
    }
  };

  const handleUpload = async () => {
    if (!file) {
      setError('Please select a resume file first.');
      return;
    }

    setIsUploading(true);
    setError(null);

    try {
      // Initialize Gemini API
      const apiKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY;
      if (!apiKey) {
        throw new Error('Gemini API key is not configured');
      }
      
      const ai = new GoogleGenAI({ apiKey });

      // Convert file to base64
      const arrayBuffer = await file.arrayBuffer();
      const base64Pdf = btoa(
        new Uint8Array(arrayBuffer).reduce((data, byte) => data + String.fromCharCode(byte), '')
      );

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
      const reqSkillsLower = job.requiredSkills.map((s) => s.toLowerCase());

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
          matchedSkills.push(job.requiredSkills[index]);
        } else {
          missingSkills.push(job.requiredSkills[index]);
        }
      });

      const score = Math.round((matchedCount / job.requiredSkills.length) * 100);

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
        extractedSkills: extractedData.extractedSkills || [],
        matchedSkills,
        missingSkills,
        score,
        category,
        timestamp: new Date().toISOString(),
      };

      // Save result to backend
      const saveResponse = await fetch('/api/save-result', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(finalResult),
      });

      if (!saveResponse.ok) {
        const errData = await saveResponse.json().catch(() => ({}));
        throw new Error(errData.error || 'Failed to save result');
      }

      // Navigate to results page with the returned data ID
      router.push(`/results/${resultId}`);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'An error occurred while processing your resume. Please try again.');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="px-6 lg:px-14 h-16 flex items-center border-b bg-white">
        <Link className="flex items-center justify-center" href="/">
          <Briefcase className="h-6 w-6 text-indigo-600" />
          <span className="ml-2 text-xl font-bold text-slate-900">AI Recruiter</span>
        </Link>
        <nav className="ml-auto flex gap-4 sm:gap-6">
          <Link className="text-sm font-medium text-indigo-600" href="/jobs">
            Jobs
          </Link>
          <Link className="text-sm font-medium hover:text-indigo-600 transition-colors" href="/hr/dashboard">
            HR Dashboard
          </Link>
        </nav>
      </header>
      <main className="container mx-auto px-4 py-12 max-w-4xl">
        <div className="bg-white rounded-xl shadow-sm border p-8 md:p-12">
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
            <div>
              <h1 className="text-3xl font-bold text-slate-900">{job.title}</h1>
              <div className="flex flex-wrap items-center gap-4 text-slate-500 mt-4 text-sm font-medium">
                <div className="flex items-center">
                  <Building className="h-4 w-4 mr-1" />
                  {job.department}
                </div>
                <div className="flex items-center">
                  <MapPin className="h-4 w-4 mr-1" />
                  {job.location}
                </div>
              </div>
            </div>
          </div>

          <div className="mt-8">
            <h2 className="text-xl font-semibold text-slate-900">About the Role</h2>
            <p className="text-slate-600 mt-4 leading-relaxed">{job.description}</p>
          </div>

          <div className="mt-8">
            <h2 className="text-xl font-semibold text-slate-900">Required Skills</h2>
            <div className="mt-4 flex flex-wrap gap-2">
              {job.requiredSkills.map((skill) => (
                <span key={skill} className="px-3 py-1.5 bg-indigo-50 text-indigo-700 text-sm rounded-md font-medium">
                  {skill}
                </span>
              ))}
            </div>
          </div>

          <div className="mt-12 border-t pt-8">
            <h2 className="text-xl font-semibold text-slate-900">Apply with AI Screening</h2>
            <p className="text-slate-500 mt-2 text-sm">
              Upload your resume (PDF). Our AI will extract your skills and match them against the requirements.
            </p>

            <div className="mt-6">
              <div className="border-2 border-dashed border-slate-300 rounded-xl p-8 text-center hover:bg-slate-50 transition-colors">
                <input
                  type="file"
                  id="resume-upload"
                  className="hidden"
                  accept=".pdf"
                  onChange={handleFileChange}
                />
                <label htmlFor="resume-upload" className="cursor-pointer flex flex-col items-center">
                  <UploadCloud className="h-12 w-12 text-slate-400 mb-4" />
                  <span className="text-sm font-medium text-indigo-600 hover:text-indigo-700">
                    Click to select a file
                  </span>
                  <span className="text-xs text-slate-500 mt-1">PDF up to 5MB</span>
                </label>
                {file && (
                  <div className="mt-4 p-3 bg-indigo-50 text-indigo-700 rounded-md text-sm font-medium flex items-center justify-center">
                    <FileText className="h-4 w-4 mr-2" />
                    {file.name}
                  </div>
                )}
              </div>

              {error && <p className="text-red-500 text-sm mt-4 font-medium">{error}</p>}

              <Button
                onClick={handleUpload}
                disabled={!file || isUploading}
                className="w-full mt-6 bg-indigo-600 hover:bg-indigo-700 text-white h-12 text-lg"
              >
                {isUploading ? (
                  <>
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                    Processing Resume...
                  </>
                ) : (
                  'Submit Application'
                )}
              </Button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}


