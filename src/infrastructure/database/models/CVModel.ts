import mongoose, { Schema, type Document } from 'mongoose';
import type { CV } from '../../../domain/entities/CV.js';

export interface CVDocument extends Omit<CV, 'id'>, Document {}

const ExperienceSchema = new Schema({
  company: { type: String, required: true },
  role: { type: String, required: true },
  duration: { type: String, required: true },
  description: { type: String },
});

const EducationSchema = new Schema({
  institution: { type: String, required: true },
  degree: { type: String, required: true },
  fieldOfStudy: { type: String, required: true },
  graduationYear: { type: String, required: true },
});

const CVSchema: Schema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true },
  email: { type: String, required: true },
  phone: { type: String },
  skills: [{ type: String }],
  experience: [ExperienceSchema],
  education: [EducationSchema],
  rawText: { type: String },
  fileUrl: { type: String, required: true },
  parsedAt: { type: Date },
  status: { type: String, enum: ['pending', 'parsed', 'failed'], default: 'pending' },
});

export const CVModel = mongoose.model<CVDocument>('CV', CVSchema);
