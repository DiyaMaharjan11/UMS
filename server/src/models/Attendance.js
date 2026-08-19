import mongoose from 'mongoose';

const recordSchema = new mongoose.Schema({
  date: { type: String, required: true },
  status: { type: String, enum: ['Present', 'Absent', 'Late'], required: true },
});

const attendanceSchema = new mongoose.Schema(
  {
    studentId: { type: String, required: true },
    studentName: { type: String, required: true },
    courseCode: { type: String, required: true },
    courseName: { type: String, required: true },
    present: { type: Number, default: 0 },
    total: { type: Number, default: 0 },
    records: [recordSchema],
  },
  { timestamps: true },
);

export const Attendance = mongoose.model('Attendance', attendanceSchema);
