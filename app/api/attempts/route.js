import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Attempt from '@/models/Attempt';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const testId = searchParams.get('testId');
    await dbConnect();
    
    let query = {};
    if (testId) {
      query.testId = testId;
    }
    
    const attempts = await Attempt.find(query).sort({ createdAt: -1 }).populate('testId', 'title');
    return NextResponse.json({ success: true, data: attempts });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
}

export async function POST(request) {
  try {
    await dbConnect();
    const body = await request.json();
    // body expected: { testId, answers: [{ questionId, selectedOption, shuffledOptions }] }
    const attempt = await Attempt.create(body);
    return NextResponse.json({ success: true, data: attempt }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
}
