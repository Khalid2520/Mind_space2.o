import mongoose, { Document, Schema } from 'mongoose';

export interface IResource extends Document {
  title: string;
  description: string;
  type: 'article' | 'video' | 'exercise' | 'meditation';
  url?: string;
  content?: string;
  tags: string[];
  author: string;
  publishedAt: Date;
  isPublished: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const resourceSchema = new Schema<IResource>({
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true,
    trim: true
  },
  type: {
    type: String,
    enum: ['article', 'video', 'exercise', 'meditation'],
    required: true
  },
  url: {
    type: String,
    trim: true
  },
  content: {
    type: String
  },
  tags: [{
    type: String,
    trim: true
  }],
  author: {
    type: String,
    required: true,
    trim: true
  },
  publishedAt: {
    type: Date,
    default: Date.now
  },
  isPublished: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Create indexes
// In browser environment, we don't need to create indexes
// These would be handled by the backend

export const Resource = mongoose.model<IResource>('Resource', resourceSchema);