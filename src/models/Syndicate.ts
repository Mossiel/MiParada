import mongoose, { Schema, Document } from 'mongoose';
import { Syndicate as ISyndicate } from '../types/entities';

export interface SyndicateDocument extends Omit<ISyndicate, 'id'>, Document {}

const syndicateSchema = new Schema<SyndicateDocument>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
    contactInfo: {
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

// Indexes for performance
syndicateSchema.index({ name: 1 });
syndicateSchema.index({ isActive: 1 });

export const SyndicateModel = mongoose.model<SyndicateDocument>('Syndicate', syndicateSchema);