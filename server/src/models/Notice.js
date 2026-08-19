import mongoose from 'mongoose';

const noticeSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    message: { type: String, required: true },
    category: { type: String, default: 'Academic' },
    priority: { type: String, enum: ['High', 'Medium', 'Low'], default: 'Medium' },
    date: { type: String, default: () => new Date().toISOString().split('T')[0] },
    author: { type: String, default: 'University Admin' },
  },
  { timestamps: true },
);

export const Notice = mongoose.model('Notice', noticeSchema);
