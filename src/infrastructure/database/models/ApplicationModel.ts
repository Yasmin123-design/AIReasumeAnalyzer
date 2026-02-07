import mongoose, { Schema, type Document } from 'mongoose';
import type { Application } from '../../../domain/entities/Application.js';

export interface ApplicationDocument extends Omit<Application, 'id'>, Document {}

const ApplicationSchema: Schema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  jobId: { type: Schema.Types.ObjectId, ref: 'Job', required: true },
  cvId: { type: Schema.Types.ObjectId, ref: 'CV', required: true },
  status: { type: String, enum: ['applied', 'interview', 'rejected'], default: 'applied' },
  appliedAt: { type: Date, default: Date.now },
});

export const ApplicationModel = mongoose.model<ApplicationDocument>('Application', ApplicationSchema);
