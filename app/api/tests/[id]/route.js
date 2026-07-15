import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Test from '@/models/Test';

export async function GET(request, { params }) {
  try {
    const { id } = await params;
    await dbConnect();
    const test = await Test.findById(id);
    if (!test) {
      return NextResponse.json({ success: false, error: 'Test not found' }, { status: 404 });
    }
    return NextResponse.json({ success: true, data: test });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
}

export async function PUT(request, { params }) {
  try {
    const { id } = await params;
    await dbConnect();
    const body = await request.json();
    
    // Tìm và cập nhật toàn bộ test (title, questions)
    const test = await Test.findByIdAndUpdate(id, body, {
      new: true,
      runValidators: true
    });
    
    if (!test) {
      return NextResponse.json({ success: false, error: 'Test not found' }, { status: 404 });
    }
    
    return NextResponse.json({ success: true, data: test });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
}

export async function DELETE(request, { params }) {
  try {
    const { id } = await params;
    await dbConnect();
    
    // Xóa test
    const deletedTest = await Test.findByIdAndDelete(id);
    
    if (!deletedTest) {
      return NextResponse.json({ success: false, error: 'Test not found' }, { status: 404 });
    }
    
    return NextResponse.json({ success: true, data: {} });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 400 });
  }
}
