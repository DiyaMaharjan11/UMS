import mongoose from 'mongoose';

const examSchema = new mongoose.Schema(
  {
    courseCode: { type: String, required: true },
    subject: { type: String, required: true },
    date: { type: String, required: true },
    time: { type: String, required: true },
    venue: { type: String, default: 'Main Hall' },
    seat: { type: String, default: 'TBD' },
  },
  { timestamps: true },
);

export const Exam = mongoose.model('Exam', examSchema);
