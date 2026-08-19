import mongoose from 'mongoose';

const departmentSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    code: { type: String, required: true, uppercase: true, trim: true },
    head: { type: String, default: 'TBD' },
    facultyCount: { type: Number, default: 0 },
    studentCount: { type: Number, default: 0 },
  },
  { timestamps: true },
);

export const Department = mongoose.model('Department', departmentSchema);
