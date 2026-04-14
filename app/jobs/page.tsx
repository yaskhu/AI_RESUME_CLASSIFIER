import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Briefcase, MapPin, Building } from 'lucide-react';
import { JOBS } from '@/lib/data';

export default function JobsPage() {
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
      <main className="container mx-auto px-4 py-12">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900">Open Positions</h1>
          <p className="text-slate-500 mt-2">Find your next role and apply with our AI-powered screening process.</p>
        </div>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {JOBS.map((job) => (
            <div key={job.id} className="bg-white rounded-xl shadow-sm border p-6 flex flex-col">
              <h2 className="text-xl font-semibold text-slate-900">{job.title}</h2>
              <div className="flex items-center text-slate-500 mt-2 text-sm">
                <Building className="h-4 w-4 mr-1" />
                {job.department}
              </div>
              <div className="flex items-center text-slate-500 mt-1 text-sm">
                <MapPin className="h-4 w-4 mr-1" />
                {job.location}
              </div>
              <p className="text-slate-600 mt-4 line-clamp-3 flex-1">{job.description}</p>
              <div className="mt-6 flex flex-wrap gap-2">
                {job.requiredSkills.map((skill) => (
                  <span key={skill} className="px-2 py-1 bg-indigo-50 text-indigo-700 text-xs rounded-md font-medium">
                    {skill}
                  </span>
                ))}
              </div>
              <Link href={`/jobs/${job.id}`} className="mt-6">
                <Button className="w-full bg-indigo-600 hover:bg-indigo-700 text-white">View Details & Apply</Button>
              </Link>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
