import { Syndicate, CreateSyndicateRequest, UpdateSyndicateRequest } from '../types/entities';
import { SyndicateRepository, ISyndicateRepository } from '../repositories/SyndicateRepository';
import { AppError } from '../middleware/errorHandler';
import logger from '@config/logger';

export interface ISyndicateService {
  createSyndicate(syndicateData: CreateSyndicateRequest): Promise<Syndicate>;
  getSyndicateById(id: string): Promise<Syndicate>;
  getAllSyndicates(page?: number, limit?: number, filters?: { isActive?: boolean }): Promise<{ syndicates: Syndicate[]; total: number }>;
  updateSyndicate(id: string, syndicateData: UpdateSyndicateRequest): Promise<Syndicate>;
  deleteSyndicate(id: string): Promise<boolean>;
  searchByName(name: string): Promise<Syndicate[]>;
  toggleActiveStatus(id: string): Promise<Syndicate>;
}

export class SyndicateService implements ISyndicateService {
  private syndicateRepository: ISyndicateRepository;

  constructor() {
    this.syndicateRepository = new SyndicateRepository();
  }

  async createSyndicate(syndicateData: CreateSyndicateRequest): Promise<Syndicate> {
    try {
      // Validate required fields
      if (!syndicateData.name || syndicateData.name.trim().length === 0) {
        throw new AppError('Syndicate name is required', 400);
      }

      // Check if syndicate already exists
      const existingSyndicates = await this.syndicateRepository.findByName(syndicateData.name.trim());
      if (existingSyndicates.length > 0) {
        throw new AppError('Syndicate with this name already exists', 400);
      }

      const syndicate = await this.syndicateRepository.create({
        ...syndicateData,
        name: syndicateData.name.trim(),
        isActive: true
      });

      logger.info(`Syndicate created: ${syndicate.id} - ${syndicate.name}`);
      return syndicate;
    } catch (error) {
      logger.error(`Error creating syndicate:`, error);
      throw error;
    }
  }

  async getSyndicateById(id: string): Promise<Syndicate> {
    try {
      const syndicate = await this.syndicateRepository.findById(id);
      if (!syndicate) {
        throw new AppError('Syndicate not found', 404);
      }
      return syndicate;
    } catch (error) {
      logger.error(`Error getting syndicate by ID ${id}:`, error);
      throw error;
    }
  }

  async getAllSyndicates(page: number = 1, limit: number = 10, filters?: { isActive?: boolean }): Promise<{ syndicates: Syndicate[]; total: number }> {
    try {
      const queryFilter: any = {};
      
      // Apply isActive filter if provided, otherwise show only active by default
      if (filters?.isActive !== undefined) {
        queryFilter.isActive = filters.isActive;
      } else {
        queryFilter.isActive = true;
      }

      const result = await this.syndicateRepository.findWithPagination(
        queryFilter,
        { page, limit, sortBy: 'name', sortOrder: 'asc' }
      );
      
      return {
        syndicates: result.data,
        total: result.total
      };
    } catch (error) {
      logger.error(`Error getting all syndicates:`, error);
      throw error;
    }
  }

  async updateSyndicate(id: string, syndicateData: UpdateSyndicateRequest): Promise<Syndicate> {
    try {
      // Validate syndicate exists
      const existingSyndicate = await this.getSyndicateById(id);
      
      // If updating name, check for duplicates
      if (syndicateData.name && syndicateData.name.trim() !== existingSyndicate.name) {
        const existingSyndicates = await this.syndicateRepository.findByName(syndicateData.name.trim());
        if (existingSyndicates.length > 0) {
          throw new AppError('Syndicate with this name already exists', 400);
        }
      }

      const updateData = {
        ...syndicateData,
        ...(syndicateData.name && { name: syndicateData.name.trim() }),
        updatedAt: new Date()
      };

      const syndicate = await this.syndicateRepository.update(id, updateData);
      if (!syndicate) {
        throw new AppError('Failed to update syndicate', 500);
      }
      
      logger.info(`Syndicate updated: ${id}`);
      return syndicate;
    } catch (error) {
      logger.error(`Error updating syndicate ${id}:`, error);
      throw error;
    }
  }

  async deleteSyndicate(id: string): Promise<boolean> {
    try {
      // Validate syndicate exists
      await this.getSyndicateById(id);
      
      const result = await this.syndicateRepository.delete(id);
      
      logger.info(`Syndicate deleted: ${id}`);
      return result;
    } catch (error) {
      logger.error(`Error deleting syndicate ${id}:`, error);
      throw error;
    }
  }

  async searchByName(name: string): Promise<Syndicate[]> {
    try {
      if (!name || name.trim().length < 2) {
        throw new AppError('Search query must be at least 2 characters long', 400);
      }

      const syndicates = await this.syndicateRepository.findByName(name.trim());
      return syndicates;
    } catch (error) {
      logger.error(`Error searching syndicates by name ${name}:`, error);
      throw error;
    }
  }

  async toggleActiveStatus(id: string): Promise<Syndicate> {
    try {
      const syndicate = await this.getSyndicateById(id);
      const updatedSyndicate = await this.updateSyndicate(id, { isActive: !syndicate.isActive });
      
      logger.info(`Syndicate ${id} ${updatedSyndicate.isActive ? 'activated' : 'deactivated'}`);
      return updatedSyndicate;
    } catch (error) {
      logger.error(`Error toggling status for syndicate ${id}:`, error);
      throw error;
    }
  }
}