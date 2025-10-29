import { Model, Document } from 'mongoose';
import { Repository, PaginationOptions, PaginatedResult } from '../interfaces/Repository';
import logger from '@config/logger';

export abstract class BaseRepository<T, D extends Document> implements Repository<T> {
  protected model: Model<D>;

  constructor(model: Model<D>) {
    this.model = model;
  }

  async findById(id: string): Promise<T | null> {
    try {
      const document = await this.model.findById(id).lean();
      return document ? this.transformDocument(document) : null;
    } catch (error) {
      logger.error(`Error finding ${this.model.modelName} by ID ${id}:`, error);
      throw error;
    }
  }

  async findAll(filters: any = {}): Promise<T[]> {
    try {
      const documents = await this.model.find(filters).lean();
      return documents.map(doc => this.transformDocument(doc));
    } catch (error) {
      logger.error(`Error finding all ${this.model.modelName}:`, error);
      throw error;
    }
  }

  async findWithPagination(
    filters: any = {},
    options: PaginationOptions
  ): Promise<PaginatedResult<T>> {
    try {
      const { page, limit, sortBy = 'createdAt', sortOrder = 'desc' } = options;
      const skip = (page - 1) * limit;
      const sort: { [key: string]: 1 | -1 } = { [sortBy]: sortOrder === 'asc' ? 1 : -1 };

      const [documents, total] = await Promise.all([
        this.model.find(filters).sort(sort).skip(skip).limit(limit).lean(),
        this.model.countDocuments(filters)
      ]);

      return {
        data: documents.map(doc => this.transformDocument(doc)),
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      };
    } catch (error) {
      logger.error(`Error finding ${this.model.modelName} with pagination:`, error);
      throw error;
    }
  }

  async create(data: Omit<T, 'id' | 'createdAt' | 'updatedAt'>): Promise<T> {
    try {
      const document = new this.model(data);
      const savedDocument = await document.save();
      return this.transformDocument(savedDocument.toObject());
    } catch (error) {
      logger.error(`Error creating ${this.model.modelName}:`, error);
      throw error;
    }
  }

  async update(id: string, data: Partial<T>): Promise<T | null> {
    try {
      const document = await this.model.findByIdAndUpdate(
        id,
        { ...data, updatedAt: new Date() },
        { new: true, runValidators: true }
      ).lean();
      
      return document ? this.transformDocument(document) : null;
    } catch (error) {
      logger.error(`Error updating ${this.model.modelName} with ID ${id}:`, error);
      throw error;
    }
  }

  async delete(id: string): Promise<boolean> {
    try {
      const result = await this.model.findByIdAndDelete(id);
      return !!result;
    } catch (error) {
      logger.error(`Error deleting ${this.model.modelName} with ID ${id}:`, error);
      throw error;
    }
  }

  async count(filters: any = {}): Promise<number> {
    try {
      return await this.model.countDocuments(filters);
    } catch (error) {
      logger.error(`Error counting ${this.model.modelName}:`, error);
      throw error;
    }
  }

  protected transformDocument(doc: any): T {
    // Transform _id to id and remove mongoose specific fields
    const transformed = { ...doc };
    if (transformed._id) {
      transformed.id = transformed._id.toString();
      delete transformed._id;
      delete transformed.__v;
    }
    return transformed as T;
  }
}