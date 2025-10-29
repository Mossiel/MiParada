import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User, CreateUserRequest, UpdateUserRequest, UserRole } from '../types/entities';
import { UserRepository, IUserRepository } from '../repositories/UserRepository';
import { config } from '@config/environment';
import { AppError } from '../middleware/errorHandler';
import logger from '@config/logger';

export interface IUserService {
  createUser(userData: CreateUserRequest): Promise<User>;
  getUserById(id: string): Promise<User>;
  getAllUsers(page?: number, limit?: number): Promise<{ users: User[]; total: number }>;
  updateUser(id: string, userData: UpdateUserRequest): Promise<User>;
  deleteUser(id: string): Promise<boolean>;
  login(email: string, password: string): Promise<{ user: User; token: string }>;
  getUserByEmail(email: string): Promise<User>;
}

export class UserService implements IUserService {
  private userRepository: IUserRepository;

  constructor() {
    this.userRepository = new UserRepository();
  }

  async createUser(userData: CreateUserRequest): Promise<User> {
    try {
      // Check if user already exists
      const existingUser = await this.userRepository.findByEmail(userData.email);
      if (existingUser) {
        throw new AppError('User with this email already exists', 400);
      }

      // Hash password
      const saltRounds = 12;
      const hashedPassword = await bcrypt.hash(userData.password, saltRounds);

      // Create user data
      const newUserData = {
        ...userData,
        password: hashedPassword,
        role: userData.role || UserRole.USER,
        isActive: true,
      };

      const user = await this.userRepository.create(newUserData);
      logger.info(`User created successfully: ${user.email}`);
      
      return user;
    } catch (error) {
      logger.error('Error creating user:', error);
      throw error;
    }
  }

  async getUserById(id: string): Promise<User> {
    try {
      const user = await this.userRepository.findById(id);
      if (!user) {
        throw new AppError('User not found', 404);
      }
      return user;
    } catch (error) {
      logger.error(`Error getting user by ID ${id}:`, error);
      throw error;
    }
  }

  async getAllUsers(page: number = 1, limit: number = 10): Promise<{ users: User[]; total: number }> {
    try {
      const result = await this.userRepository.findWithPagination(
        { isActive: true },
        { page, limit, sortBy: 'createdAt', sortOrder: 'desc' }
      );
      
      return {
        users: result.data,
        total: result.total,
      };
    } catch (error) {
      logger.error('Error getting all users:', error);
      throw error;
    }
  }

  async updateUser(id: string, userData: UpdateUserRequest): Promise<User> {
    try {
      const updatedUser = await this.userRepository.update(id, userData);
      if (!updatedUser) {
        throw new AppError('User not found', 404);
      }
      
      logger.info(`User updated successfully: ${id}`);
      return updatedUser;
    } catch (error) {
      logger.error(`Error updating user ${id}:`, error);
      throw error;
    }
  }

  async deleteUser(id: string): Promise<boolean> {
    try {
      // Soft delete by setting isActive to false
      const updatedUser = await this.userRepository.update(id, { isActive: false } as UpdateUserRequest);
      if (!updatedUser) {
        throw new AppError('User not found', 404);
      }
      
      logger.info(`User deleted successfully: ${id}`);
      return true;
    } catch (error) {
      logger.error(`Error deleting user ${id}:`, error);
      throw error;
    }
  }

  async login(email: string, password: string): Promise<{ user: User; token: string }> {
    try {
      // Find user with password
      const user = await this.userRepository.findByEmailWithPassword(email);
      if (!user) {
        throw new AppError('Invalid credentials', 401);
      }

      if (!user.isActive) {
        throw new AppError('User account is deactivated', 401);
      }

      // Check password
      const isPasswordValid = await bcrypt.compare(password, user.password);
      if (!isPasswordValid) {
        throw new AppError('Invalid credentials', 401);
      }

      // Generate JWT token
      const token = jwt.sign(
        { 
          userId: user.id, 
          email: user.email, 
          role: user.role 
        },
        config.jwtSecret,
        { expiresIn: '7d' }
      );

      // Remove password from user object
      const { password: _, ...userWithoutPassword } = user;

      logger.info(`User logged in successfully: ${user.email}`);
      
      return {
        user: userWithoutPassword as User,
        token,
      };
    } catch (error) {
      logger.error('Error during login:', error);
      throw error;
    }
  }

  async getUserByEmail(email: string): Promise<User> {
    try {
      const user = await this.userRepository.findByEmail(email);
      if (!user) {
        throw new AppError('User not found', 404);
      }
      return user;
    } catch (error) {
      logger.error(`Error getting user by email ${email}:`, error);
      throw error;
    }
  }
}