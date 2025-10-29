import { Request, Response, NextFunction } from 'express';
import { StopStationService, IStopStationService } from '../services/StopStationService';
import { CreateStopStationRequest, UpdateStopStationRequest } from '../types/entities';
import { AppError } from '../middleware/errorHandler';
import { AuthenticatedRequest } from '../middleware/auth';
import logger from '@config/logger';

export class StopStationController {
  private stopStationService: IStopStationService;

  constructor() {
    this.stopStationService = new StopStationService();
  }

  // POST /api/stops - Protected (admin/operator only)
  createStopStation = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const stopData: CreateStopStationRequest = req.body;

      // Basic validation
      if (!stopData.name || !stopData.address || stopData.latitude === undefined || stopData.longitude === undefined) {
        throw new AppError('Name, address, latitude, and longitude are required', 400);
      }

      const stop = await this.stopStationService.createStopStation(stopData);

      res.status(201).json({
        status: 'success',
        message: 'Stop station created successfully',
        data: { stop }
      });
    } catch (error) {
      next(error);
    }
  };

  // GET /api/stops/:id - Public
  getStopStationById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      
      if (!id) {
        throw new AppError('Stop station ID is required', 400);
      }

      const stop = await this.stopStationService.getStopStationById(id);

      res.status(200).json({
        status: 'success',
        data: { stop }
      });
    } catch (error) {
      next(error);
    }
  };

  // GET /api/stops - Public
  getAllStopStations = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const page = parseInt(req.query['page'] as string) || 1;
      const limit = parseInt(req.query['limit'] as string) || 20;
      const filters: { isActive?: boolean } = {};
      
      if (req.query['isActive'] === 'true') {
        filters.isActive = true;
      } else if (req.query['isActive'] === 'false') {
        filters.isActive = false;
      }

      const result = await this.stopStationService.getAllStopStations(page, limit, filters);

      res.status(200).json({
        status: 'success',
        data: {
          stops: result.stations,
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

  // GET /api/stops/nearby - Public
  getNearbyStops = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { lat, lng, radius } = req.query;

      if (!lat || !lng) {
        throw new AppError('Latitude and longitude are required', 400);
      }

      const latitude = parseFloat(lat as string);
      const longitude = parseFloat(lng as string);
      const radiusKm = radius ? parseFloat(radius as string) : 1; // Default 1km

      if (isNaN(latitude) || isNaN(longitude) || isNaN(radiusKm)) {
        throw new AppError('Invalid coordinates or radius', 400);
      }

      const stops = await this.stopStationService.findNearbyStops(latitude, longitude, radiusKm);

      res.status(200).json({
        status: 'success',
        data: {
          stops,
          search: {
            latitude,
            longitude,
            radius: radiusKm
          }
        }
      });
    } catch (error) {
      next(error);
    }
  };

  // GET /api/stops/search - Public
  searchStops = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { q } = req.query;

      if (!q || typeof q !== 'string') {
        throw new AppError('Search query is required', 400);
      }

      if (q.length < 2) {
        throw new AppError('Search query must be at least 2 characters', 400);
      }

      const stops = await this.stopStationService.searchByName(q);

      res.status(200).json({
        status: 'success',
        data: {
          stops,
          query: q
        }
      });
    } catch (error) {
      next(error);
    }
  };

  // PUT /api/stops/:id - Protected (admin/operator only)
  updateStopStation = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      const stopData: UpdateStopStationRequest = req.body;

      if (!id) {
        throw new AppError('Stop station ID is required', 400);
      }

      const stop = await this.stopStationService.updateStopStation(id, stopData);

      res.status(200).json({
        status: 'success',
        message: 'Stop station updated successfully',
        data: { stop }
      });
    } catch (error) {
      next(error);
    }
  };

  // DELETE /api/stops/:id - Protected (admin only)
  deleteStopStation = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;

      if (!id) {
        throw new AppError('Stop station ID is required', 400);
      }

      await this.stopStationService.deleteStopStation(id);

      res.status(200).json({
        status: 'success',
        message: 'Stop station deleted successfully'
      });
    } catch (error) {
      next(error);
    }
  };

  // PATCH /api/stops/:id/toggle - Protected (admin/operator only)
  toggleStopStation = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;

      if (!id) {
        throw new AppError('Stop station ID is required', 400);
      }

      const stop = await this.stopStationService.toggleActiveStatus(id);

      res.status(200).json({
        status: 'success',
        message: `Stop station ${stop.isActive ? 'activated' : 'deactivated'} successfully`,
        data: { stop }
      });
    } catch (error) {
      next(error);
    }
  };
}