import mongoose, { Document, Schema } from 'mongoose';

export interface IChat extends Document {
  userId: string;
  userName: string;
  therapistId: string;
  therapistName: string;
  lastMessage?: string;
  lastMessageTime?: Date;
  unreadCount: number;
  createdAt: Date;
  updatedAt: Date;
}

const chatSchema = new Schema<IChat>({
  userId: {
    type: String,
    required: true,
    ref: 'User'
  },
  userName: {
    type: String,
    required: true
  },
  therapistId: {
    type: String,
    required: true,
    ref: 'User'
  },
  therapistName: {
    type: String,
    required: true
  },
  lastMessage: {
    type: String
  },
  lastMessageTime: {
    type: Date
  },
  unreadCount: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

// Create indexes
// In browser environment, we don't need to create indexes
// These would be handled by the backend

export const Chat = mongoose.model<IChat>('Chat', chatSchema);