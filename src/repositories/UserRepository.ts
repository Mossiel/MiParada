import { User } from '../types/entities';
import { UserModel, UserDocument } from '../models/User';
import { BaseRepository } from './base/BaseRepository';
import { Repository, PaginationOptions, PaginatedResult } from './interfaces/Repository';

export interface IUserRepository extends Repository<User> {
  findByEmail(email: string): Promise<User | null>;
  findByEmailWithPassword(email: string): Promise<User | null>;
  findWithPagination(filters: any, options: PaginationOptions): Promise<PaginatedResult<User>>;
}

export class UserRepository extends BaseRepository<User, UserDocument> implements IUserRepository {
  constructor() {
    super(UserModel);
  }

  async findByEmail(email: string): Promise<User | null> {
    try {
      const document = await this.model.findOne({ email: email.toLowerCase() }).lean();
      return document ? this.transformDocument(document) : null;
    } catch (error) {
      throw error;
    }
  }

  async findByEmailWithPassword(email: string): Promise<User | null> {
    try {
      const document = await this.model.findOne({ email: email.toLowerCase() }).select('+password').lean();
      return document ? this.transformDocument(document) : null;
    } catch (error) {
      throw error;
    }
  }
}