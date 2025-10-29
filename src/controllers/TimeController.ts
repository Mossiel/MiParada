import { Request, Response, NextFunction } from 'express';
import { TimeService, ITimeService } from '../services/TimeService';
import { CreateTimeRequest, UpdateTimeRequest, TransportType, DayOfWeek } from '../types/entities';
import { AppError } from '../middleware/errorHandler';
import { AuthenticatedRequest } from '../middleware/auth';
import logger from '@config/logger';

export class TimeController {
  private timeService: ITimeService;

  constructor() {
    this.timeService = new TimeService();
  }

  // POST /api/times - Protected (admin/operator only)
  createTime = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const timeData: CreateTimeRequest = req.body;

      // Basic validation
      if (!timeData.stopStationId || !timeData.syndicateId || !timeData.departureTime || !timeData.dayOfWeek) {
        throw new AppError('Stop station, syndicate, departure time, and days of week are required', 400);
      }

      if (!Array.isArray(timeData.dayOfWeek) || timeData.dayOfWeek.length === 0) {
        throw new AppError('At least one day of the week is required', 400);
      }

      const time = await this.timeService.createTime(timeData);

      res.status(201).json({
        status: 'success',
        message: 'Schedule time created successfully',
        data: { time }
      });
    } catch (error) {
      next(error);
    }
  };

  // GET /api/times/:id - Public
  getTimeById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      
      if (!id) {
        throw new AppError('Time ID is required', 400);
      }

      const time = await this.timeService.getTimeById(id);

      res.status(200).json({
        status: 'success',
        data: { time }
      });
    } catch (error) {
      next(error);
    }
  };

  // GET /api/times - Public
  getAllTimes = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const page = parseInt(req.query['page'] as string) || 1;
      const limit = parseInt(req.query['limit'] as string) || 20;
      const filters: { isActive?: boolean } = {};
      
      if (req.query['isActive'] === 'true') {
        filters.isActive = true;
      } else if (req.query['isActive'] === 'false') {
        filters.isActive = false;
      }

      const result = await this.timeService.getAllTimes(page, limit, filters);

      res.status(200).json({
        status: 'success',
        data: {
          times: result.times,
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

  // GET /api/times/station/:stationId - Public
  getTimesByStation = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { stationId } = req.params;
      const dayOfWeek = req.query['dayOfWeek'] as DayOfWeek;
      const transportType = req.query['transportType'] ? 
        parseInt(req.query['transportType'] as string) as TransportType : 
        undefined;

      if (!stationId) {
        throw new AppError('Station ID is required', 400);
      }

      const times = await this.timeService.getTimesByStation(
        stationId, 
        dayOfWeek, 
        transportType
      );

      res.status(200).json({
        status: 'success',
        data: {
          times,
          filters: {
            stationId,
            dayOfWeek,
            transportType
          }
        }
      });
    } catch (error) {
      next(error);
    }
  };

  // GET /api/times/syndicate/:syndicateId - Public
  getTimesBySyndicate = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { syndicateId } = req.params;
      const dayOfWeek = req.query['dayOfWeek'] as DayOfWeek;
      const transportType = req.query['transportType'] ? 
        parseInt(req.query['transportType'] as string) as TransportType : 
        undefined;

      if (!syndicateId) {
        throw new AppError('Syndicate ID is required', 400);
      }

      const times = await this.timeService.getTimesBySyndicate(
        syndicateId, 
        dayOfWeek, 
        transportType
      );

      res.status(200).json({
        status: 'success',
        data: {
          times,
          filters: {
            syndicateId,
            dayOfWeek,
            transportType
          }
        }
      });
    } catch (error) {
      next(error);
    }
  };

  // GET /api/times/route - Public
  getTimesByRoute = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { fromStationId, toStationId, dayOfWeek } = req.query;

      if (!fromStationId || !toStationId) {
        throw new AppError('From and to station IDs are required', 400);
      }

      const times = await this.timeService.getTimesByRoute(
        fromStationId as string,
        toStationId as string,
        dayOfWeek as DayOfWeek
      );

      res.status(200).json({
        status: 'success',
        data: {
          times,
          route: {
            from: fromStationId,
            to: toStationId,
            dayOfWeek
          }
        }
      });
    } catch (error) {
      next(error);
    }
  };

  // PUT /api/times/:id - Protected (admin/operator only)
  updateTime = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      const timeData: UpdateTimeRequest = req.body;

      if (!id) {
        throw new AppError('Time ID is required', 400);
      }

      const time = await this.timeService.updateTime(id, timeData);

      res.status(200).json({
        status: 'success',
        message: 'Schedule time updated successfully',
        data: { time }
      });
    } catch (error) {
      next(error);
    }
  };

  // DELETE /api/times/:id - Protected (admin/operator only)
  deleteTime = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;

      if (!id) {
        throw new AppError('Time ID is required', 400);
      }

      await this.timeService.deleteTime(id);

      res.status(200).json({
        status: 'success',
        message: 'Schedule time deleted successfully'
      });
    } catch (error) {
      next(error);
    }
  };

  // PATCH /api/times/:id/toggle - Protected (admin/operator only)
  toggleTime = async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;

      if (!id) {
        throw new AppError('Time ID is required', 400);
      }

      const time = await this.timeService.toggleActiveStatus(id);

      res.status(200).json({
        status: 'success',
        message: `Schedule time ${time.isActive ? 'activated' : 'deactivated'} successfully`,
        data: { time }
      });
    } catch (error) {
      next(error);
    }
  };
}