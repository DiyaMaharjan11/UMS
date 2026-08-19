import mongoose from 'mongoose';

const reportSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    category: { type: String, default: 'General' },
    date: { type: String, default: () => new Date().toISOString().split('T')[0] },
    value: { type: String, default: 'Generated' },
    status: { type: String, default: 'Finalized' },
  },
  { timestamps: true },
);

export const Report = mongoose.model('Report', reportSchema);
