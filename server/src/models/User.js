import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    customId: { type: String },
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true },
    role: { type: String, enum: ['student', 'faculty', 'admin'], default: 'student' },
    department: { type: String, default: 'General' },
    status: { type: String, enum: ['active', 'suspended'], default: 'active' },
    phone: { type: String, default: '' },
    enrollmentNo: { type: String, default: '' },
    semester: { type: String, default: '' },
    bio: { type: String, default: '' },
    employeeId: { type: String, default: '' },
    title: { type: String, default: '' },
  },
  { timestamps: true },
);

export const User = mongoose.model('User', userSchema);
