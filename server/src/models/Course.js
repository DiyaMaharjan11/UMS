import mongoose from 'mongoose';

const courseSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true, uppercase: true, trim: true },
    name: { type: String, required: true },
    department: { type: String, default: 'Computer Science' },
    credits: { type: Number, default: 3 },
    instructor: { type: String, default: 'Faculty Staff' },
    instructorId: { type: String, default: '' },
    schedule: { type: String, default: 'TBD' },
    room: { type: String, default: 'Hall A' },
    maxCapacity: { type: Number, default: 40 },
    enrolledStudents: [{ type: String }], // Array of Student user IDs
    description: { type: String, default: '' },
  },
  { timestamps: true },
);

export const Course = mongoose.model('Course', courseSchema);
