import { StopStation } from '../types/entities';
import { StopStationModel, StopStationDocument } from '../models/StopStation';
import { BaseRepository } from './base/BaseRepository';
import { Repository, PaginationOptions, PaginatedResult } from './interfaces/Repository';

export interface IStopStationRepository extends Repository<StopStation> {
  findByName(name: string): Promise<StopStation[]>;
  findNearby(latitude: number, longitude: number, maxDistance?: number): Promise<StopStation[]>;
  findWithPagination(filters: any, options: PaginationOptions): Promise<PaginatedResult<StopStation>>;
}

export class StopStationRepository extends BaseRepository<StopStation, StopStationDocument> implements IStopStationRepository {
  constructor() {
    super(StopStationModel);
  }

  async findByName(name: string): Promise<StopStation[]> {
    try {
      const documents = await this.model.find({
        name: { $regex: name, $options: 'i' },
        isActive: true
      }).lean();
      return documents.map(doc => this.transformDocument(doc));
    } catch (error) {
      throw error;
    }
  }

  async findNearby(latitude: number, longitude: number, maxDistance: number = 5000): Promise<StopStation[]> {
    try {
      // Simple distance-based query (for more complex geospatial queries, consider using MongoDB's geospatial operators)
      const documents = await this.model.find({
        isActive: true,
        latitude: { $gte: latitude - 0.045, $lte: latitude + 0.045 }, // Rough 5km radius
        longitude: { $gte: longitude - 0.045, $lte: longitude + 0.045 }
      }).lean();
      return documents.map(doc => this.transformDocument(doc));
    } catch (error) {
      throw error;
    }
  }
}