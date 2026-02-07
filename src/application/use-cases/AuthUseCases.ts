import type { UserRepository } from "../../domain/repositories/UserRepository.js";
import type { User } from "../../domain/entities/User.js";
import type { UserResponse } from "../../application/dtos/UserResponse.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { toUserResponse } from "../../mappers/UserMapper.js";

export class AuthUseCases {
  constructor(private userRepository: UserRepository) {}

  async register(
    userData: Omit<User, "id" | "passwordHash" | "createdAt"> & {
      password: string;
    },
  ): Promise<UserResponse> {
    const existingUser = await this.userRepository.findByEmail(userData.email);
    if (existingUser) {
      throw new Error("User already exists");
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(userData.password, salt);

    const newUser: User = {
      name: userData.name,
      email: userData.email,
      passwordHash,
      role: "user",
      savedJobs: [],
      createdAt: new Date(),
    };

    const savedUser = await this.userRepository.save(newUser);

    return toUserResponse(savedUser);
  }

  async login(
    email: string,
    password: string,
  ): Promise<{ user: UserResponse; token: string }> {
    const user = await this.userRepository.findByEmail(email);
    if (!user) throw new Error("Invalid credentials");

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) throw new Error("Invalid credentials");

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET || "secret",
      { expiresIn: "1d" },
    );

    return { user: toUserResponse(user), token };
  }

  async getProfile(id: string): Promise<UserResponse | null> {
    const user = await this.userRepository.findById(id);
    return user ? toUserResponse(user) : null;
  }
}
