import mongoose, { Schema, Document } from 'mongoose';
import { StopStation as IStopStation } from '../types/entities';

export interface StopStationDocument extends Omit<IStopStation, 'id'>, Document {}

const stopStationSchema = new Schema<StopStationDocument>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    address: {
      type: String,
      required: true,
      trim: true,
    },
    latitude: {
      type: Number,
      required: true,
      min: -90,
      max: 90,
    },
    longitude: {
      type: Number,
      required: true,
      min: -180,
      max: 180,
    },
    description: {
      type: String,
      trim: true,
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

// Indexes for performance and geospatial queries
stopStationSchema.index({ name: 1 });
stopStationSchema.index({ isActive: 1 });
stopStationSchema.index({ latitude: 1, longitude: 1 });

export const StopStationModel = mongoose.model<StopStationDocument>('StopStation', stopStationSchema);