import { NextRequest, NextResponse } from 'next/server';
import { resultsStore } from '@/lib/store';

export async function POST(req: NextRequest) {
  try {
    const data = await req.json();
    
    if (!data.id || !data.candidateName) {
      return NextResponse.json({ error: 'Invalid data' }, { status: 400 });
    }

    // Store result
    resultsStore.set(data.id, data);

    return NextResponse.json({ success: true, id: data.id });
  } catch (error: any) {
    console.error('Error saving result:', error);
    return NextResponse.json({ error: error.message || 'Internal server error' }, { status: 500 });
  }
}
