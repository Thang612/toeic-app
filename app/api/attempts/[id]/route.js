import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Attempt from '@/models/Attempt';

export async function GET(request, { params }) {
  try {
    const { id } = await params;
    await dbConnect();
    // populate testId to get the original questions for review
    const attempt = await Attempt.findById(id).populate('testId');
    if (!attempt) {
      return NextResponse.json({ success: false, error: 'Attempt not found' }, { status: 404 });
    }
    return NextResponse.json({ success: true, data: attempt });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
}

export async function PUT(request, { params }) {
  try {
    const { id } = await params;
    await dbConnect();
    const body = await request.json();
    // body expected: { status, totalCorrect, answers: [{ _id, isCorrect, note, ... }] }
    
    const attempt = await Attempt.findByIdAndUpdate(id, body, {
      new: true,
      runValidators: true,
    });
    
    if (!attempt) {
      return NextResponse.json({ success: false, error: 'Attempt not found' }, { status: 404 });
    }
    
    return NextResponse.json({ success: true, data: attempt });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
}
