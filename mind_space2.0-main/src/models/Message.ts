import mongoose, { Document, Schema } from 'mongoose';

export interface IMessage extends Document {
  chatId: string;
  senderId: string;
  senderType: 'user' | 'therapist';
  message: string;
  timestamp: Date;
  read: boolean;
}

const messageSchema = new Schema<IMessage>({
  chatId: {
    type: String,
    required: true,
    ref: 'Chat'
  },
  senderId: {
    type: String,
    required: true,
    ref: 'User'
  },
  senderType: {
    type: String,
    enum: ['user', 'therapist'],
    required: true
  },
  message: {
    type: String,
    required: true
  },
  timestamp: {
    type: Date,
    default: Date.now
  },
  read: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

// Create indexes
// In browser environment, we don't need to create indexes
// These would be handled by the backend

export const Message = mongoose.model<IMessage>('Message', messageSchema);