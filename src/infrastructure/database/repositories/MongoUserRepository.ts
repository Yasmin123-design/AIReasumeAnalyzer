import type { UserRepository } from '../../../domain/repositories/UserRepository.js';
import type { User } from '../../../domain/entities/User.js';
import { UserModel, type UserDocument } from '../models/UserModel.js';
import { toUserDomain } from "../../../mappers/UserMapper.js";

export class MongoUserRepository implements UserRepository {
  async findById(id: string): Promise<User | null> {
    const user = await UserModel.findById(id);
    return user ? toUserDomain(user) : null;
  }

  async findByEmail(email: string): Promise<User | null> {
    const user = await UserModel.findOne({ email });
    return user ? toUserDomain(user) : null;
  }

  async save(user: User): Promise<User> {
    const newUser = new UserModel(user);
    const saved = await newUser.save();
    return toUserDomain(saved);
  }

  async update(id: string, user: Partial<User>): Promise<User | null> {
    const updated = await UserModel.findByIdAndUpdate(id, user, { new: true });
    return updated ? toUserDomain(updated) : null;
  }

  async findAll(): Promise<User[]> {
    const users = await UserModel.find();
    return users.map(user => toUserDomain(user));
  }

  async delete(id: string): Promise<void> {
    await UserModel.findByIdAndDelete(id);
  }
}
