import type { User } from "../domain/entities/User.js";
import type { UserResponse } from "../application/dtos/UserResponse.js";
import type { UserDocument } from "../infrastructure/database/models/UserModel.js";

export function toUserDomain(doc: UserDocument): User {
  return {
    id: doc._id.toString(),
    name: doc.name,
    email: doc.email,
    passwordHash: doc.passwordHash,
    role: doc.role as any,
    savedJobs: doc.savedJobs ? doc.savedJobs.map((id) => id.toString()) : [],
    createdAt: doc.createdAt,
  };
}

export function toUserResponse(user: User): UserResponse {
  return {
    id: user.id || "",
    name: user.name,
    email: user.email,
    role: user.role,
    savedJobs: user.savedJobs,
  };
}
