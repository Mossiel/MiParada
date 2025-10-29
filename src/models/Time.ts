import mongoose, { Schema, Document } from 'mongoose';
import { TransportType, DayOfWeek } from '../types/entities';

export interface TimeDocument extends Document {
  stopStationId: string;
  syndicateId: string;
  transportType: TransportType;
  departureTime: string;
  arrivalTime?: string;
  dayOfWeek: DayOfWeek[];
  route?: string;
  price?: number;
  isActive: boolean;
}

const timeSchema = new Schema<TimeDocument>(
  {
    stopStationId: {
      type: String,
      required: true,
    },
    syndicateId: {
      type: String,
      required: true,
    },
    transportType: {
      type: Number,
      enum: Object.values(TransportType),
      required: true,
    },
    departureTime: {
      type: String,
      required: true,
      match: /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, // HH:mm format
    },
    arrivalTime: {
      type: String,
      match: /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, // HH:mm format
    },
    dayOfWeek: [{
      type: String,
      enum: Object.values(DayOfWeek),
      required: true,
    }],
    route: {
      type: String,
      trim: true,
    },
    price: {
      type: Number,
      min: 0,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (doc, ret: any) => {
        ret.id = ret._id.toString();
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  }
);

// Indexes for performance
timeSchema.index({ stopStationId: 1 });
timeSchema.index({ syndicateId: 1 });
timeSchema.index({ transportType: 1 });
timeSchema.index({ dayOfWeek: 1 });
timeSchema.index({ isActive: 1 });
timeSchema.index({ departureTime: 1 });

export const TimeModel = mongoose.model<TimeDocument>('Time', timeSchema);