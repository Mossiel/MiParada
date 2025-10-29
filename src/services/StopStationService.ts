import { StopStation, CreateStopStationRequest, UpdateStopStationRequest } from '../types/entities';
import { StopStationRepository, IStopStationRepository } from '../repositories/StopStationRepository';
import { AppError } from '../middleware/errorHandler';
import logger from '@config/logger';

export interface IStopStationService {
  createStopStation(stationData: CreateStopStationRequest): Promise<StopStation>;
  getStopStationById(id: string): Promise<StopStation>;
  getAllStopStations(page?: number, limit?: number, filters?: { isActive?: boolean }): Promise<{ stations: StopStation[]; total: number }>;
  updateStopStation(id: string, stationData: UpdateStopStationRequest): Promise<StopStation>;
  deleteStopStation(id: string): Promise<boolean>;
  searchByName(name: string): Promise<StopStation[]>;
  findNearbyStops(latitude: number, longitude: number, radiusKm?: number): Promise<StopStation[]>;
  toggleActiveStatus(id: string): Promise<StopStation>;
}

export class StopStationService implements IStopStationService {
  private stopStationRepository: IStopStationRepository;

  constructor() {
    this.stopStationRepository = new StopStationRepository();
  }

  async createStopStation(stationData: CreateStopStationRequest): Promise<StopStation> {
    try {
      // Validate coordinates
      if (stationData.latitude < -90 || stationData.latitude > 90) {
        throw new AppError('Latitude must be between -90 and 90', 400);
      }
      if (stationData.longitude < -180 || stationData.longitude > 180) {
        throw new AppError('Longitude must be between -180 and 180', 400);
      }

      const newStationData = {
        ...stationData,
        isActive: true,
      };

      const station = await this.stopStationRepository.create(newStationData);
      logger.info(`Stop station created successfully: ${station.name}`);
      
      return station;
    } catch (error) {
      logger.error('Error creating stop station:', error);
      throw error;
    }
  }

  async getStopStationById(id: string): Promise<StopStation> {
    try {
      const station = await this.stopStationRepository.findById(id);
      if (!station) {
        throw new AppError('Stop station not found', 404);
      }
      return station;
    } catch (error) {
      logger.error(`Error getting stop station by ID ${id}:`, error);
      throw error;
    }
  }

  async getAllStopStations(page: number = 1, limit: number = 10, filters?: { isActive?: boolean }): Promise<{ stations: StopStation[]; total: number }> {
    try {
      const queryFilter: any = {};
      
      // Apply isActive filter if provided, otherwise show only active by default
      if (filters?.isActive !== undefined) {
        queryFilter.isActive = filters.isActive;
      } else {
        queryFilter.isActive = true;
      }

      const result = await this.stopStationRepository.findWithPagination(
        queryFilter,
        { page, limit, sortBy: 'name', sortOrder: 'asc' }
      );
      
      return {
        stations: result.data,
        total: result.total,
      };
    } catch (error) {
      logger.error('Error getting all stop stations:', error);
      throw error;
    }
  }

  async updateStopStation(id: string, stationData: UpdateStopStationRequest): Promise<StopStation> {
    try {
      // Validate coordinates if provided
      if (stationData.latitude !== undefined && (stationData.latitude < -90 || stationData.latitude > 90)) {
        throw new AppError('Latitude must be between -90 and 90', 400);
      }
      if (stationData.longitude !== undefined && (stationData.longitude < -180 || stationData.longitude > 180)) {
        throw new AppError('Longitude must be between -180 and 180', 400);
      }

      const updatedStation = await this.stopStationRepository.update(id, stationData);
      if (!updatedStation) {
        throw new AppError('Stop station not found', 404);
      }
      
      logger.info(`Stop station updated successfully: ${id}`);
      return updatedStation;
    } catch (error) {
      logger.error(`Error updating stop station ${id}:`, error);
      throw error;
    }
  }

  async deleteStopStation(id: string): Promise<boolean> {
    try {
      // Soft delete by setting isActive to false
      const updatedStation = await this.stopStationRepository.update(id, { isActive: false });
      if (!updatedStation) {
        throw new AppError('Stop station not found', 404);
      }
      
      logger.info(`Stop station deleted successfully: ${id}`);
      return true;
    } catch (error) {
      logger.error(`Error deleting stop station ${id}:`, error);
      throw error;
    }
  }

  async searchStationsByName(name: string): Promise<StopStation[]> {
    try {
      if (!name || name.trim().length < 2) {
        throw new AppError('Search query must be at least 2 characters long', 400);
      }

      const stations = await this.stopStationRepository.findByName(name.trim());
      return stations;
    } catch (error) {
      logger.error(`Error searching stations by name ${name}:`, error);
      throw error;
    }
  }

  async getNearbyStations(latitude: number, longitude: number, maxDistance?: number): Promise<StopStation[]> {
    try {
      // Validate coordinates
      if (latitude < -90 || latitude > 90) {
        throw new AppError('Latitude must be between -90 and 90', 400);
      }
      if (longitude < -180 || longitude > 180) {
        throw new AppError('Longitude must be between -180 and 180', 400);
      }

      const stations = await this.stopStationRepository.findNearby(latitude, longitude, maxDistance);
      return stations;
    } catch (error) {
      logger.error(`Error getting nearby stations for coordinates (${latitude}, ${longitude}):`, error);
      throw error;
    }
  }

  // Alias methods for controller compatibility
  async searchByName(name: string): Promise<StopStation[]> {
    return this.searchStationsByName(name);
  }

  async findNearbyStops(latitude: number, longitude: number, radiusKm?: number): Promise<StopStation[]> {
    return this.getNearbyStations(latitude, longitude, radiusKm);
  }

  async toggleActiveStatus(id: string): Promise<StopStation> {
    try {
      const station = await this.getStopStationById(id);
      const updatedStation = await this.updateStopStation(id, { isActive: !station.isActive });
      
      logger.info(`Stop station ${id} ${updatedStation.isActive ? 'activated' : 'deactivated'}`);
      return updatedStation;
    } catch (error) {
      logger.error(`Error toggling status for station ${id}:`, error);
      throw error;
    }
  }
}