export enum TransportType {
  Public = 0,
  Private = 1,
}

export interface BaseEntity {
  id: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface User extends BaseEntity {
  email: string;
  name: string;
  password: string;
  role: UserRole;
  isActive: boolean;
}

export enum UserRole {
  ADMIN = 'admin',
  USER = 'user',
  MODERATOR = 'moderator',
}

export interface StopStation extends BaseEntity {
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  description?: string;
  isActive: boolean;
}

export interface Syndicate extends BaseEntity {
  name: string;
  description?: string;
  contactInfo?: string;
  isActive: boolean;
}

export interface Time extends BaseEntity {
  stopStationId: string;
  syndicateId: string;
  transportType: TransportType;
  departureTime: string; // Format: "HH:mm"
  arrivalTime?: string; // Format: "HH:mm"
  dayOfWeek: DayOfWeek[];
  route?: string;
  price?: number;
  isActive: boolean;
}

export enum DayOfWeek {
  MONDAY = 'monday',
  TUESDAY = 'tuesday',
  WEDNESDAY = 'wednesday',
  THURSDAY = 'thursday',
  FRIDAY = 'friday',
  SATURDAY = 'saturday',
  SUNDAY = 'sunday',
}

// DTOs for API requests
export interface CreateUserRequest {
  email: string;
  name: string;
  password: string;
  role?: UserRole;
}

export interface UpdateUserRequest {
  name?: string;
  role?: UserRole;
  isActive?: boolean;
}

export interface CreateStopStationRequest {
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  description?: string;
}

export interface UpdateStopStationRequest {
  name?: string;
  address?: string;
  latitude?: number;
  longitude?: number;
  description?: string;
  isActive?: boolean;
}

export interface CreateSyndicateRequest {
  name: string;
  description?: string;
  contactInfo?: string;
}

export interface UpdateSyndicateRequest {
  name?: string;
  description?: string;
  contactInfo?: string;
  isActive?: boolean;
}

export interface CreateTimeRequest {
  stopStationId: string;
  syndicateId: string;
  transportType: TransportType;
  departureTime: string;
  arrivalTime?: string;
  dayOfWeek: DayOfWeek[];
  route?: string;
  price?: number;
}

export interface UpdateTimeRequest {
  stopStationId?: string;
  syndicateId?: string;
  transportType?: TransportType;
  departureTime?: string;
  arrivalTime?: string;
  dayOfWeek?: DayOfWeek[];
  route?: string;
  price?: number;
  isActive?: boolean;
}