import { Request, Response, NextFunction } from 'express';
import { UserService, IUserService } from '../services/UserService';
import { CreateUserRequest, UpdateUserRequest } from '../types/entities';
import { AppError } from '../middleware/errorHandler';
import { AuthenticatedRequest } from '../middleware/auth';
import logger from '@config/logger';

export class UserController {
  private userService: IUserService;

  constructor() {
    this.userService = new UserService();
  }

  // POST /api/users/register
  register = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const userData: CreateUserRequest = req.body;

      // Basic validation
      if (!userData.email || !userData.name || !userData.password) {
        throw new AppError('Email, name, and password are required', 400);
      }

      if (userData.password.length < 6) {
        throw new AppError('Password must be at least 6 characters long', 400);
      }

      const user = await this.userService.createUser(userData);

      res.status(201).json({
        status: 'success',
        message: 'User created successfully',
        data: { user }
      });
    } catch (error) {
      next(error);
    }
  };

  // POST /api/users/login
  login = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        throw new AppError('Email and password are required', 400);
      }

      const result = await this.userService.login(email, password);

      res.status(200).json({
        status: 'success',
        message: 'Login successful',
        data: result
      });
    } catch (error) {
      next(error);
    }
  };

  // GET /api/users/:id
  getUserById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      
      if (!id) {
        throw new AppError('User ID is required', 400);
      }

      const user = await this.userService.getUserById(id);

      res.status(200).json({
        status: 'success',
        data: { user }
      });
    } catch (error) {
      next(error);
    }
  };

  // GET /api/users
  getAllUsers = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const page = parseInt(req.query['page'] as string) || 1;
      const limit = parseInt(req.query['limit'] as string) || 10;

      const result = await this.userService.getAllUsers(page, limit);

      res.status(200).json({
        status: 'success',
        data: {
          users: result.users,
          pagination: {
            page,
            limit,
            total: result.total,
            totalPages: Math.ceil(result.total / limit)
          }
        }
      });
    } catch (error) {
      next(error);
    }
  };

  // PUT /api/users/:id
  updateUser = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      const userData: UpdateUserRequest = req.body;

      if (!id) {
        throw new AppError('User ID is required', 400);
      }

      // Users can only update their own profile unless they're admin
      if (req.user?.role !== 'admin' && req.user?.id !== id) {
        throw new AppError('You can only update your own profile', 403);
      }

      const user = await this.userService.updateUser(id, userData);

      res.status(200).json({
        status: 'success',
        message: 'User updated successfully',
        data: { user }
      });
    } catch (error) {
      next(error);
    }
  };

  // DELETE /api/users/:id
  deleteUser = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;

      if (!id) {
        throw new AppError('User ID is required', 400);
      }

      // Users can only delete their own profile unless they're admin
      if (req.user?.role !== 'admin' && req.user?.id !== id) {
        throw new AppError('You can only delete your own profile', 403);
      }

      await this.userService.deleteUser(id);

      res.status(200).json({
        status: 'success',
        message: 'User deleted successfully'
      });
    } catch (error) {
      next(error);
    }
  };

  // GET /api/users/me
  getCurrentUser = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) {
        throw new AppError('User not authenticated', 401);
      }

      res.status(200).json({
        status: 'success',
        data: { user: req.user }
      });
    } catch (error) {
      next(error);
    }
  };
}