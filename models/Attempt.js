import mongoose from 'mongoose';

const AnswerSchema = new mongoose.Schema({
  questionId: { type: mongoose.Schema.Types.ObjectId, required: true },
  selectedOption: { type: String, required: false }, 
  shuffledOptions: [{ type: String, required: true }], // Các lựa chọn đã được xáo trộn
  isCorrect: { type: Boolean, default: null }, // Null = chưa tự chấm
  note: { type: String, default: '' }
});

const AttemptSchema = new mongoose.Schema({
  testId: { type: mongoose.Schema.Types.ObjectId, ref: 'Test', required: true },
  status: { type: String, enum: ['completed', 'reviewing'], default: 'completed' },
  totalCorrect: { type: Number, default: 0 },
  answers: [AnswerSchema],
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.models.Attempt || mongoose.model('Attempt', AttemptSchema);
