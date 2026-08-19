import mongoose from 'mongoose';

const courseGradeSchema = new mongoose.Schema({
  code: { type: String, required: true },
  name: { type: String, required: true },
  grade: { type: String, required: true },
  credits: { type: Number, default: 3 },
  points: { type: Number, default: 4.0 },
});

const semesterResultSchema = new mongoose.Schema({
  term: { type: String, required: true },
  gpa: { type: String, default: '3.50' },
  courses: [courseGradeSchema],
});

const resultSchema = new mongoose.Schema(
  {
    studentId: { type: String, required: true, unique: true },
    cgpa: { type: String, default: '3.80' },
    totalCreditsCompleted: { type: Number, default: 0 },
    semesters: [semesterResultSchema],
  },
  { timestamps: true },
);

export const Result = mongoose.model('Result', resultSchema);
