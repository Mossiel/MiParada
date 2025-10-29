import { Time, TransportType, DayOfWeek } from '../types/entities';
import { TimeModel, TimeDocument } from '../models/Time';
import { BaseRepository } from './base/BaseRepository';
import { Repository, PaginationOptions, PaginatedResult } from './interfaces/Repository';

export interface ITimeRepository extends Repository<Time> {
  findByStopStation(stopStationId: string): Promise<Time[]>;
  findBySyndicate(syndicateId: string): Promise<Time[]>;
  findByTransportType(transportType: TransportType): Promise<Time[]>;
  findByDayOfWeek(dayOfWeek: DayOfWeek): Promise<Time[]>;
  findByRoute(stopStationId: string, syndicateId: string, dayOfWeek: DayOfWeek[]): Promise<Time[]>;
  findWithPagination(filters: any, options: PaginationOptions): Promise<PaginatedResult<Time>>;
}

export class TimeRepository extends BaseRepository<Time, TimeDocument> implements ITimeRepository {
  constructor() {
    super(TimeModel);
  }

  async findByStopStation(stopStationId: string): Promise<Time[]> {
    try {
      const documents = await this.model.find({
        stopStationId,
        isActive: true
      }).sort({ departureTime: 1 }).lean();
      return documents.map(doc => this.transformDocument(doc));
    } catch (error) {
      throw error;
    }
  }

  async findBySyndicate(syndicateId: string): Promise<Time[]> {
    try {
      const documents = await this.model.find({
        syndicateId,
        isActive: true
      }).sort({ departureTime: 1 }).lean();
      return documents.map(doc => this.transformDocument(doc));
    } catch (error) {
      throw error;
    }
  }

  async findByTransportType(transportType: TransportType): Promise<Time[]> {
    try {
      const documents = await this.model.find({
        transportType,
        isActive: true
      }).sort({ departureTime: 1 }).lean();
      return documents.map(doc => this.transformDocument(doc));
    } catch (error) {
      throw error;
    }
  }

  async findByDayOfWeek(dayOfWeek: DayOfWeek): Promise<Time[]> {
    try {
      const documents = await this.model.find({
        dayOfWeek: { $in: [dayOfWeek] },
        isActive: true
      }).sort({ departureTime: 1 }).lean();
      return documents.map(doc => this.transformDocument(doc));
    } catch (error) {
      throw error;
    }
  }

  async findByRoute(stopStationId: string, syndicateId: string, dayOfWeek: DayOfWeek[]): Promise<Time[]> {
    try {
      const documents = await this.model.find({
        stopStationId,
        syndicateId,
        dayOfWeek: { $in: dayOfWeek },
        isActive: true
      }).sort({ departureTime: 1 }).lean();
      return documents.map(doc => this.transformDocument(doc));
    } catch (error) {
      throw error;
    }
  }
}