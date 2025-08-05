import mongoose, { Document, Schema } from 'mongoose';

export interface IMood extends Document {
  userId: string;
  mood: number;
  notes?: string;
  activities: string[];
  date: Date;
  createdAt: Date;
  updatedAt: Date;
}

const moodSchema = new Schema<IMood>({
  userId: {
    type: String,
    required: true,
    ref: 'User'
  },
  mood: {
    type: Number,
    required: true,
    min: 1,
    max: 10
  },
  notes: {
    type: String,
    trim: true
  },
  activities: [{
    type: String,
    trim: true
  }],
  date: {
    type: Date,
    required: true,
    default: Date.now
  }
}, {
  timestamps: true
});

// Create indexes
// In browser environment, we don't need to create indexes
// These would be handled by the backend

export const Mood = mongoose.model<IMood>('Mood', moodSchema);