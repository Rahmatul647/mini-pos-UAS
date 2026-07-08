import crypto from "crypto";
import { UserRepository } from "../repositories";
import { User } from "../models";
import { ValidationError } from "../errors";

export class AuthService {
  // Dependency Injection lewat constructor
  constructor(private readonly userRepository: UserRepository) {}

  private hashPassword(plain: string): string {
    return crypto.createHash("sha256").update(plain).digest("hex");
  }

  public login(username: string, password: string): User {
    const user = this.userRepository.findByUsername(username);
    if (!user || user.passwordHash !== this.hashPassword(password)) {
      throw new ValidationError("Username atau password salah");
    }
    return user;
  }
}
