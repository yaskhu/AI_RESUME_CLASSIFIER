'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Briefcase, CheckCircle2, XCircle, AlertCircle, ArrowLeft } from 'lucide-react';
import { Progress } from '@/components/ui/progress';

export default function CandidateResultPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchResult = async () => {
      try {
        const res = await fetch(`/api/upload?id=${id}`);
        if (!res.ok) throw new Error('Result not found');
        const data = await res.json();
        setResult(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchResult();
  }, [id]);

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center bg-slate-50">Loading results...</div>;
  }

  if (!result) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50">
        <h1 className="text-2xl font-bold text-slate-900 mb-4">Result Not Found</h1>
        <Button onClick={() => router.push('/jobs')}>Back to Jobs</Button>
      </div>
    );
  }

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-emerald-600';
    if (score >= 50) return 'text-amber-500';
    return 'text-rose-500';
  };

  const getScoreBg = (score: number) => {
    if (score >= 80) return 'bg-emerald-100';
    if (score >= 50) return 'bg-amber-100';
    return 'bg-rose-100';
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="px-6 lg:px-14 h-16 flex items-center border-b bg-white">
        <Link className="flex items-center justify-center" href="/">
          <Briefcase className="h-6 w-6 text-indigo-600" />
          <span className="ml-2 text-xl font-bold text-slate-900">AI Recruiter</span>
        </Link>
        <nav className="ml-auto flex gap-4 sm:gap-6">
          <Link className="text-sm font-medium hover:text-indigo-600 transition-colors" href="/jobs">
            Jobs
          </Link>
          <Link className="text-sm font-medium hover:text-indigo-600 transition-colors" href="/hr/dashboard">
            HR Dashboard
          </Link>
        </nav>
      </header>

      <main className="container mx-auto px-4 py-12 max-w-4xl">
        <Button variant="ghost" onClick={() => router.push('/jobs')} className="mb-6 -ml-4 text-slate-500 hover:text-slate-900">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Jobs
        </Button>

        <div className="bg-white rounded-xl shadow-sm border p-8 md:p-12">
          <div className="flex flex-col md:flex-row items-center justify-between gap-8 border-b pb-8">
            <div className="text-center md:text-left">
              <h1 className="text-3xl font-bold text-slate-900">{result.candidateName}</h1>
              <p className="text-slate-500 mt-2">{result.email}</p>
            </div>
            <div className={`flex flex-col items-center justify-center p-6 rounded-2xl ${getScoreBg(result.score)}`}>
              <span className={`text-4xl font-bold ${getScoreColor(result.score)}`}>{result.score}%</span>
              <span className={`text-sm font-medium mt-1 capitalize ${getScoreColor(result.score)}`}>
                {result.category}
              </span>
            </div>
          </div>

          <div className="mt-8">
            <h2 className="text-xl font-semibold text-slate-900">AI Summary</h2>
            <p className="text-slate-600 mt-4 leading-relaxed">{result.summary}</p>
          </div>

          <div className="mt-8 grid md:grid-cols-2 gap-8">
            <div>
              <h3 className="text-lg font-semibold text-slate-900 flex items-center">
                <CheckCircle2 className="h-5 w-5 text-emerald-500 mr-2" />
                Matched Skills
              </h3>
              <ul className="mt-4 space-y-2">
                {result.matchedSkills.length > 0 ? (
                  result.matchedSkills.map((skill: string) => (
                    <li key={skill} className="flex items-center text-slate-600">
                      <div className="h-1.5 w-1.5 rounded-full bg-emerald-500 mr-2" />
                      {skill}
                    </li>
                  ))
                ) : (
                  <li className="text-slate-500 italic">No required skills matched.</li>
                )}
              </ul>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-slate-900 flex items-center">
                <XCircle className="h-5 w-5 text-rose-500 mr-2" />
                Missing Skills
              </h3>
              <ul className="mt-4 space-y-2">
                {result.missingSkills.length > 0 ? (
                  result.missingSkills.map((skill: string) => (
                    <li key={skill} className="flex items-center text-slate-600">
                      <div className="h-1.5 w-1.5 rounded-full bg-rose-500 mr-2" />
                      {skill}
                    </li>
                  ))
                ) : (
                  <li className="text-slate-500 italic">All required skills matched!</li>
                )}
              </ul>
            </div>
          </div>

          <div className="mt-12 border-t pt-8">
            <h3 className="text-lg font-semibold text-slate-900 mb-4">All Extracted Skills</h3>
            <div className="flex flex-wrap gap-2">
              {result.extractedSkills.map((skill: string) => (
                <span key={skill} className="px-3 py-1.5 bg-slate-100 text-slate-700 text-sm rounded-md font-medium">
                  {skill}
                </span>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
