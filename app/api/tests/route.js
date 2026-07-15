import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Test from '@/models/Test';

export async function GET() {
  try {
    await dbConnect();
    const tests = await Test.find({}).sort({ createdAt: -1 });
    return NextResponse.json({ success: true, data: tests });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
}

export async function POST(request) {
  try {
    await dbConnect();
    const body = await request.json();
    const test = await Test.create(body);
    return NextResponse.json({ success: true, data: test }, { status: 201 });
  } catch (error) {
    console.log(error)
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
}
