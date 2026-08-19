import mongoose from 'mongoose';

const submissionSchema = new mongoose.Schema({
  studentId: { type: String, required: true },
  studentName: { type: String, required: true },
  submittedAt: { type: Date, default: Date.now },
  fileUrl: { type: String, default: 'submission.pdf' },
  grade: { type: Number, default: null },
  feedback: { type: String, default: '' },
  status: { type: String, enum: ['Submitted', 'Graded'], default: 'Submitted' },
});

const assignmentSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    courseCode: { type: String, required: true },
    courseName: { type: String, required: true },
    dueDate: { type: String, required: true },
    totalPoints: { type: Number, default: 100 },
    description: { type: String, default: '' },
    createdById: { type: String, required: true },
    submissions: [submissionSchema],
  },
  { timestamps: true },
);

export const Assignment = mongoose.model('Assignment', assignmentSchema);
