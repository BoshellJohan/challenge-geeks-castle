import { User } from '../entities/user.entity';

export interface UserRepository {
  create(data: {
    username: string;
    email: string;
    password: string | null;
  }): Promise<User>;
  updatePassword(id: string, password: string): Promise<void>;
  findById(id: string): Promise<User | null>;
  findByEmail(email: string): Promise<User | null>;
  findAll(): Promise<User[]>;
}

export const USER_REPOSITORY = Symbol('UserRepository');
