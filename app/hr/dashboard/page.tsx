'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Briefcase, Users, FileText, Activity } from 'lucide-react';
import {
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  ResponsiveContainer,
} from 'recharts';

const COLORS = ['#10b981', '#f59e0b', '#f43f5e'];

export default function HRDashboardPage() {
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchResults = async () => {
      try {
        const res = await fetch('/api/upload');
        if (res.ok) {
          const data = await res.json();
          setResults(data);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchResults();
  }, []);

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center bg-slate-50">Loading dashboard...</div>;
  }

  // Calculate stats
  const totalApplications = results.length;
  const strongMatches = results.filter((r) => r.category === 'strong match').length;
  const partialMatches = results.filter((r) => r.category === 'partial match').length;
  const weakMatches = results.filter((r) => r.category === 'weak match').length;

  const pieData = [
    { name: 'Strong Match', value: strongMatches },
    { name: 'Partial Match', value: partialMatches },
    { name: 'Weak Match', value: weakMatches },
  ];

  // Mock timeline data based on current results
  const timelineData = [
    { name: 'Mon', applications: Math.max(0, totalApplications - 5) },
    { name: 'Tue', applications: Math.max(0, totalApplications - 3) },
    { name: 'Wed', applications: Math.max(0, totalApplications - 1) },
    { name: 'Thu', applications: totalApplications },
    { name: 'Fri', applications: totalApplications + 2 },
  ];

  // Calculate most common skills
  const skillCounts: Record<string, number> = {};
  results.forEach((r) => {
    r.extractedSkills.forEach((skill: string) => {
      skillCounts[skill] = (skillCounts[skill] || 0) + 1;
    });
  });

  const barData = Object.entries(skillCounts)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  // Skill gap analysis
  const gapCounts: Record<string, number> = {};
  results.forEach((r) => {
    r.missingSkills.forEach((skill: string) => {
      gapCounts[skill] = (gapCounts[skill] || 0) + 1;
    });
  });

  const gapData = Object.entries(gapCounts)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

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
          <Link className="text-sm font-medium text-indigo-600" href="/hr/dashboard">
            HR Dashboard
          </Link>
        </nav>
      </header>

      <main className="container mx-auto px-4 py-12">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900">HR Analytics Dashboard</h1>
          <p className="text-slate-500 mt-2">Overview of candidate applications and AI screening results.</p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 mb-8">
          <div className="bg-white rounded-xl shadow-sm border p-6">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-medium text-slate-500">Total Applications</h3>
              <Users className="h-5 w-5 text-indigo-500" />
            </div>
            <p className="text-3xl font-bold text-slate-900 mt-4">{totalApplications}</p>
          </div>
          <div className="bg-white rounded-xl shadow-sm border p-6">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-medium text-slate-500">Strong Matches</h3>
              <Activity className="h-5 w-5 text-emerald-500" />
            </div>
            <p className="text-3xl font-bold text-slate-900 mt-4">{strongMatches}</p>
          </div>
          <div className="bg-white rounded-xl shadow-sm border p-6">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-medium text-slate-500">Partial Matches</h3>
              <FileText className="h-5 w-5 text-amber-500" />
            </div>
            <p className="text-3xl font-bold text-slate-900 mt-4">{partialMatches}</p>
          </div>
          <div className="bg-white rounded-xl shadow-sm border p-6">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-medium text-slate-500">Weak Matches</h3>
              <Activity className="h-5 w-5 text-rose-500" />
            </div>
            <p className="text-3xl font-bold text-slate-900 mt-4">{weakMatches}</p>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2 mb-8">
          <div className="bg-white rounded-xl shadow-sm border p-6">
            <h3 className="text-lg font-semibold text-slate-900 mb-6">Candidate Categories</h3>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    fill="#8884d8"
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border p-6">
            <h3 className="text-lg font-semibold text-slate-900 mb-6">Applications Over Time</h3>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={timelineData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} />
                  <YAxis axisLine={false} tickLine={false} />
                  <Tooltip />
                  <Line type="monotone" dataKey="applications" stroke="#4f46e5" strokeWidth={3} dot={{ r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <div className="bg-white rounded-xl shadow-sm border p-6">
            <h3 className="text-lg font-semibold text-slate-900 mb-6">Most Common Skills</h3>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={barData} layout="vertical" margin={{ top: 5, right: 30, left: 40, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                  <XAxis type="number" axisLine={false} tickLine={false} />
                  <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#4f46e5" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border p-6">
            <h3 className="text-lg font-semibold text-slate-900 mb-6">Skill Gap Analysis (Missing Skills)</h3>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={gapData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    fill="#8884d8"
                    paddingAngle={5}
                    dataKey="count"
                  >
                    {gapData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
