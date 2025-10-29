import { Time, CreateTimeRequest, UpdateTimeRequest, TransportType, DayOfWeek } from '../types/entities';
import { TimeRepository, ITimeRepository } from '../repositories/TimeRepository';
import { StopStationService, IStopStationService } from './StopStationService';
import { SyndicateService, ISyndicateService } from './SyndicateService';
import { AppError } from '../middleware/errorHandler';
import logger from '@config/logger';

export interface ITimeService {
  createTime(timeData: CreateTimeRequest): Promise<Time>;
  getTimeById(id: string): Promise<Time>;
  getAllTimes(page?: number, limit?: number, filters?: { isActive?: boolean }): Promise<{ times: Time[]; total: number }>;
  updateTime(id: string, timeData: UpdateTimeRequest): Promise<Time>;
  deleteTime(id: string): Promise<boolean>;
  getTimesByStation(stationId: string, dayOfWeek?: DayOfWeek, transportType?: TransportType): Promise<Time[]>;
  getTimesBySyndicate(syndicateId: string, dayOfWeek?: DayOfWeek, transportType?: TransportType): Promise<Time[]>;
  getTimesByRoute(fromStationId: string, toStationId: string, dayOfWeek?: DayOfWeek): Promise<Time[]>;
  toggleActiveStatus(id: string): Promise<Time>;
}

export class TimeService implements ITimeService {
  private timeRepository: ITimeRepository;
  private stopStationService: IStopStationService;
  private syndicateService: ISyndicateService;

  constructor() {
    this.timeRepository = new TimeRepository();
    this.stopStationService = new StopStationService();
    this.syndicateService = new SyndicateService();
  }

  async createTime(timeData: CreateTimeRequest): Promise<Time> {
    try {
      // Validate required fields
      if (!timeData.stopStationId || !timeData.syndicateId || !timeData.departureTime) {
        throw new AppError('Stop station, syndicate, and departure time are required', 400);
      }

      if (!timeData.dayOfWeek || timeData.dayOfWeek.length === 0) {
        throw new AppError('At least one day of the week is required', 400);
      }

      // Validate time format (HH:mm)
      const timeRegex = /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/;
      if (!timeRegex.test(timeData.departureTime)) {
        throw new AppError('Departure time must be in HH:mm format', 400);
      }

      if (timeData.arrivalTime && !timeRegex.test(timeData.arrivalTime)) {
        throw new AppError('Arrival time must be in HH:mm format', 400);
      }

      // Validate references exist
      await this.stopStationService.getStopStationById(timeData.stopStationId);
      await this.syndicateService.getSyndicateById(timeData.syndicateId);

      // Check for duplicate times by finding existing times for this station
      const existingTimes = await this.timeRepository.findByStopStation(timeData.stopStationId);
      const duplicateTime = existingTimes.find(t => 
        t.departureTime === timeData.departureTime &&
        timeData.dayOfWeek.some(day => t.dayOfWeek.includes(day))
      );

      if (duplicateTime) {
        throw new AppError('A schedule already exists for this time and day combination', 400);
      }

      const time = await this.timeRepository.create({
        ...timeData,
        transportType: timeData.transportType || TransportType.Public,
        isActive: true
      });

      logger.info(`Time schedule created: ${time.id}`);
      return time;
    } catch (error) {
      logger.error(`Error creating time schedule:`, error);
      throw error;
    }
  }

  async getTimeById(id: string): Promise<Time> {
    try {
      const time = await this.timeRepository.findById(id);
      if (!time) {
        throw new AppError('Time schedule not found', 404);
      }
      return time;
    } catch (error) {
      logger.error(`Error getting time by ID ${id}:`, error);
      throw error;
    }
  }

  async getAllTimes(page: number = 1, limit: number = 20, filters?: { isActive?: boolean }): Promise<{ times: Time[]; total: number }> {
    try {
      const queryFilter: any = {};
      
      // Apply isActive filter if provided, otherwise show only active by default
      if (filters?.isActive !== undefined) {
        queryFilter.isActive = filters.isActive;
      } else {
        queryFilter.isActive = true;
      }

      const result = await this.timeRepository.findWithPagination(
        queryFilter,
        { page, limit, sortBy: 'departureTime', sortOrder: 'asc' }
      );
      
      return {
        times: result.data,
        total: result.total
      };
    } catch (error) {
      logger.error(`Error getting all times:`, error);
      throw error;
    }
  }

  async updateTime(id: string, timeData: UpdateTimeRequest): Promise<Time> {
    try {
      // Validate time exists
      await this.getTimeById(id);
      
      // Validate time format if provided
      const timeRegex = /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/;
      if (timeData.departureTime && !timeRegex.test(timeData.departureTime)) {
        throw new AppError('Departure time must be in HH:mm format', 400);
      }

      if (timeData.arrivalTime && !timeRegex.test(timeData.arrivalTime)) {
        throw new AppError('Arrival time must be in HH:mm format', 400);
      }

      // Validate references if provided
      if (timeData.stopStationId) {
        await this.stopStationService.getStopStationById(timeData.stopStationId);
      }

      if (timeData.syndicateId) {
        await this.syndicateService.getSyndicateById(timeData.syndicateId);
      }

      const updateData = {
        ...timeData,
        updatedAt: new Date()
      };

      const time = await this.timeRepository.update(id, updateData);
      if (!time) {
        throw new AppError('Failed to update time schedule', 500);
      }
      
      logger.info(`Time schedule updated: ${id}`);
      return time;
    } catch (error) {
      logger.error(`Error updating time ${id}:`, error);
      throw error;
    }
  }

  async deleteTime(id: string): Promise<boolean> {
    try {
      // Validate time exists
      await this.getTimeById(id);
      
      const result = await this.timeRepository.delete(id);
      
      logger.info(`Time schedule deleted: ${id}`);
      return result;
    } catch (error) {
      logger.error(`Error deleting time ${id}:`, error);
      throw error;
    }
  }

  async getTimesByStation(stationId: string, dayOfWeek?: DayOfWeek, transportType?: TransportType): Promise<Time[]> {
    try {
      // Validate station exists
      await this.stopStationService.getStopStationById(stationId);

      let times = await this.timeRepository.findByStopStation(stationId);
      
      // Apply filters
      if (dayOfWeek) {
        times = times.filter(time => time.dayOfWeek.includes(dayOfWeek));
      }
      
      if (transportType !== undefined) {
        times = times.filter(time => time.transportType === transportType);
      }
      
      return times;
    } catch (error) {
      logger.error(`Error getting times by station ${stationId}:`, error);
      throw error;
    }
  }

  async getTimesBySyndicate(syndicateId: string, dayOfWeek?: DayOfWeek, transportType?: TransportType): Promise<Time[]> {
    try {
      // Validate syndicate exists
      await this.syndicateService.getSyndicateById(syndicateId);

      let times = await this.timeRepository.findBySyndicate(syndicateId);
      
      // Apply filters
      if (dayOfWeek) {
        times = times.filter(time => time.dayOfWeek.includes(dayOfWeek));
      }
      
      if (transportType !== undefined) {
        times = times.filter(time => time.transportType === transportType);
      }
      
      return times;
    } catch (error) {
      logger.error(`Error getting times by syndicate ${syndicateId}:`, error);
      throw error;
    }
  }

  async getTimesByRoute(fromStationId: string, toStationId: string, dayOfWeek?: DayOfWeek): Promise<Time[]> {
    try {
      // Validate stations exist
      await this.stopStationService.getStopStationById(fromStationId);
      await this.stopStationService.getStopStationById(toStationId);

      const dayFilter = dayOfWeek ? [dayOfWeek] : [];
      const times = await this.timeRepository.findByRoute(fromStationId, toStationId, dayFilter);
      return times;
    } catch (error) {
      logger.error(`Error getting times by route ${fromStationId} to ${toStationId}:`, error);
      throw error;
    }
  }

  async toggleActiveStatus(id: string): Promise<Time> {
    try {
      const time = await this.getTimeById(id);
      const updatedTime = await this.updateTime(id, { isActive: !time.isActive });
      
      logger.info(`Time schedule ${id} ${updatedTime.isActive ? 'activated' : 'deactivated'}`);
      return updatedTime;
    } catch (error) {
      logger.error(`Error toggling status for time ${id}:`, error);
      throw error;
    }
  }
}