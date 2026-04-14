import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowRight, Briefcase, FileText, PieChart } from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="flex flex-col min-h-screen bg-slate-50">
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
      <main className="flex-1">
        <section className="w-full py-12 md:py-24 lg:py-32 xl:py-48">
          <div className="container px-4 md:px-6 mx-auto">
            <div className="flex flex-col items-center space-y-4 text-center">
              <div className="space-y-2">
                <h1 className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl lg:text-6xl/none text-slate-900">
                  AI-Powered Job Screening
                </h1>
                <p className="mx-auto max-w-[700px] text-slate-500 md:text-xl dark:text-slate-400">
                  Automate your hiring process. Extract skills, match candidates, and make data-driven decisions with our intelligent screening system.
                </p>
              </div>
              <div className="space-x-4 flex items-center justify-center">
                <Link href="/jobs">
                  <Button className="bg-indigo-600 hover:bg-indigo-700 text-white">
                    View Open Jobs
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
                <Link href="/hr/dashboard">
                  <Button variant="outline" className="border-indigo-600 text-indigo-600 hover:bg-indigo-50">
                    HR Dashboard
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </section>
        <section className="w-full py-12 md:py-24 lg:py-32 bg-white">
          <div className="container px-4 md:px-6 mx-auto">
            <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
              <div className="flex flex-col items-center space-y-4 text-center">
                <div className="p-4 bg-indigo-100 rounded-full">
                  <FileText className="h-8 w-8 text-indigo-600" />
                </div>
                <h2 className="text-xl font-bold">Smart Extraction</h2>
                <p className="text-slate-500">
                  Automatically extract skills and experience from candidate resumes using advanced NLP.
                </p>
              </div>
              <div className="flex flex-col items-center space-y-4 text-center">
                <div className="p-4 bg-indigo-100 rounded-full">
                  <Briefcase className="h-8 w-8 text-indigo-600" />
                </div>
                <h2 className="text-xl font-bold">Precision Matching</h2>
                <p className="text-slate-500">
                  Calculate match scores based on required skills and categorize candidates instantly.
                </p>
              </div>
              <div className="flex flex-col items-center space-y-4 text-center">
                <div className="p-4 bg-indigo-100 rounded-full">
                  <PieChart className="h-8 w-8 text-indigo-600" />
                </div>
                <h2 className="text-xl font-bold">HR Analytics</h2>
                <p className="text-slate-500">
                  Visualize candidate categories, application trends, and skill gaps in real-time.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>
      <footer className="flex flex-col gap-2 sm:flex-row py-6 w-full shrink-0 items-center px-4 md:px-6 border-t bg-white">
        <p className="text-xs text-slate-500">© 2026 AI Recruiter. All rights reserved.</p>
      </footer>
    </div>
  );
}
