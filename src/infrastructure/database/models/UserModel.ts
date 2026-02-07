import mongoose, { Schema, type Document } from 'mongoose';
import type { User } from '../../../domain/entities/User.js';

export interface UserDocument extends Omit<User, 'id'>, Document {}

const UserSchema: Schema = new Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  passwordHash: { type: String, required: true },
  role: { type: String, enum: ['user', 'admin'], default: 'user' },
  savedJobs: [{ type: Schema.Types.ObjectId, ref: 'Job' }],
  createdAt: { type: Date, default: Date.now },
});

export const UserModel = mongoose.model<UserDocument>('User', UserSchema);
