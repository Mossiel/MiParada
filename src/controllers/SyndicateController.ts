import { Request, Response, NextFunction } from 'express';
import { SyndicateService, ISyndicateService } from '../services/SyndicateService';
import { CreateSyndicateRequest, UpdateSyndicateRequest } from '../types/entities';
import { AppError } from '../middleware/errorHandler';
import { AuthenticatedRequest } from '../middleware/auth';
import logger from '@config/logger';

export class SyndicateController {
  private syndicateService: ISyndicateService;

  constructor() {
    this.syndicateService = new SyndicateService();
  }

  // POST /api/syndicates - Protected (admin only)
  createSyndicate = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const syndicateData: CreateSyndicateRequest = req.body;

      // Basic validation
      if (!syndicateData.name) {
        throw new AppError('Syndicate name is required', 400);
      }

      const syndicate = await this.syndicateService.createSyndicate(syndicateData);

      res.status(201).json({
        status: 'success',
        message: 'Syndicate created successfully',
        data: { syndicate }
      });
    } catch (error) {
      next(error);
    }
  };

  // GET /api/syndicates/:id - Public
  getSyndicateById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      
      if (!id) {
        throw new AppError('Syndicate ID is required', 400);
      }

      const syndicate = await this.syndicateService.getSyndicateById(id);

      res.status(200).json({
        status: 'success',
        data: { syndicate }
      });
    } catch (error) {
      next(error);
    }
  };

  // GET /api/syndicates - Public
  getAllSyndicates = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const page = parseInt(req.query['page'] as string) || 1;
      const limit = parseInt(req.query['limit'] as string) || 20;
      const filters: { isActive?: boolean } = {};
      
      if (req.query['isActive'] === 'true') {
        filters.isActive = true;
      } else if (req.query['isActive'] === 'false') {
        filters.isActive = false;
      }

      const result = await this.syndicateService.getAllSyndicates(page, limit, filters);

      res.status(200).json({
        status: 'success',
        data: {
          syndicates: result.syndicates,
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

  // GET /api/syndicates/search - Public
  searchSyndicates = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { q } = req.query;

      if (!q || typeof q !== 'string') {
        throw new AppError('Search query is required', 400);
      }

      if (q.length < 2) {
        throw new AppError('Search query must be at least 2 characters', 400);
      }

      const syndicates = await this.syndicateService.searchByName(q);

      res.status(200).json({
        status: 'success',
        data: {
          syndicates,
          query: q
        }
      });
    } catch (error) {
      next(error);
    }
  };

  // PUT /api/syndicates/:id - Protected (admin only)
  updateSyndicate = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      const syndicateData: UpdateSyndicateRequest = req.body;

      if (!id) {
        throw new AppError('Syndicate ID is required', 400);
      }

      const syndicate = await this.syndicateService.updateSyndicate(id, syndicateData);

      res.status(200).json({
        status: 'success',
        message: 'Syndicate updated successfully',
        data: { syndicate }
      });
    } catch (error) {
      next(error);
    }
  };

  // DELETE /api/syndicates/:id - Protected (admin only)
  deleteSyndicate = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;

      if (!id) {
        throw new AppError('Syndicate ID is required', 400);
      }

      await this.syndicateService.deleteSyndicate(id);

      res.status(200).json({
        status: 'success',
        message: 'Syndicate deleted successfully'
      });
    } catch (error) {
      next(error);
    }
  };

  // PATCH /api/syndicates/:id/toggle - Protected (admin only)
  toggleSyndicate = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;

      if (!id) {
        throw new AppError('Syndicate ID is required', 400);
      }

      const syndicate = await this.syndicateService.toggleActiveStatus(id);

      res.status(200).json({
        status: 'success',
        message: `Syndicate ${syndicate.isActive ? 'activated' : 'deactivated'} successfully`,
        data: { syndicate }
      });
    } catch (error) {
      next(error);
    }
  };
}