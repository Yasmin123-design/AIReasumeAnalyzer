import mongoose, { Schema, type Document } from 'mongoose';
import type { Job } from '../../../domain/entities/Job.js';

export interface JobDocument extends Omit<Job, 'id'>, Document {}

const JobSchema: Schema = new Schema({
  title: { type: String, required: true },
  company: { type: String, required: true },
  description: { type: String, required: true },
  requirements: [{ type: String }],
  skillsRequired: [{ type: String }],
  location: { type: String, required: true },
  experienceLevel: { type: String, required: true },
  minYearsExperience: { type: Number, required: true },
  salaryRange: {
    min: { type: Number },
    max: { type: Number }
  },
  createdAt: { type: Date, default: Date.now },
});

export const JobModel = mongoose.model<JobDocument>('Job', JobSchema);
