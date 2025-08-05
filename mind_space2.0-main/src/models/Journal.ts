import mongoose, { Document, Schema } from 'mongoose';

export interface IJournal extends Document {
  userId: string;
  title: string;
  content: string;
  mood: number;
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
}

const journalSchema = new Schema<IJournal>({
  userId: {
    type: String,
    required: true,
    ref: 'User'
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  content: {
    type: String,
    required: true
  },
  mood: {
    type: Number,
    required: true,
    min: 1,
    max: 10
  },
  tags: [{
    type: String,
    trim: true
  }]
}, {
  timestamps: true
});

// Create indexes
// In browser environment, we don't need to create indexes
// These would be handled by the backend

export const Journal = mongoose.model<IJournal>('Journal', journalSchema);