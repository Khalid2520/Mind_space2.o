import { collection, addDoc } from 'firebase/firestore';
import { db } from '../config/firebase';

// Sample chat data to initialize the collection
const sampleChats = [
  {
    userId: 'demo-user-123',
    therapistId: 'therapist-1',
    therapistName: 'Dr. Emily Smith',
    therapistAvatar: 'https://images.pexels.com/photos/5327656/pexels-photo-5327656.jpeg?auto=compress&cs=tinysrgb&w=100',
    lastMessage: 'Hello! How are you feeling today?',
    lastMessageTime: new Date(),
    unreadCount: 1,
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    userId: 'demo-user-123',
    therapistId: 'therapist-2',
    therapistName: 'Dr. Michael Johnson',
    therapistAvatar: 'https://images.pexels.com/photos/5327921/pexels-photo-5327921.jpeg?auto=compress&cs=tinysrgb&w=100',
    lastMessage: 'Thanks for sharing that with me.',
    lastMessageTime: new Date(Date.now() - 3600000), // 1 hour ago
    unreadCount: 0,
    isActive: true,
    createdAt: new Date(Date.now() - 86400000), // 1 day ago
    updatedAt: new Date(Date.now() - 3600000)
  },
  {
    userId: 'demo-user-123',
    therapistId: 'therapist-3',
    therapistName: 'Dr. Sarah Williams',
    therapistAvatar: 'https://images.pexels.com/photos/5327655/pexels-photo-5327655.jpeg?auto=compress&cs=tinysrgb&w=100',
    lastMessage: 'I understand how you\'re feeling.',
    lastMessageTime: new Date(Date.now() - 7200000), // 2 hours ago
    unreadCount: 2,
    isActive: true,
    createdAt: new Date(Date.now() - 172800000), // 2 days ago
    updatedAt: new Date(Date.now() - 7200000)
  }
];

// Sample messages for the chats
const sampleMessages = [
  {
    chatId: 'chat-1',
    senderId: 'therapist-1',
    senderName: 'Dr. Emily Smith',
    senderType: 'therapist',
    message: 'Hello! How are you feeling today?',
    timestamp: new Date(),
    read: false,
    messageType: 'text'
  },
  {
    chatId: 'chat-1',
    senderId: 'demo-user-123',
    senderName: 'You',
    senderType: 'user',
    message: 'Hi Dr. Smith, I\'ve been feeling a bit anxious lately.',
    timestamp: new Date(Date.now() - 1800000), // 30 minutes ago
    read: true,
    messageType: 'text'
  },
  {
    chatId: 'chat-2',
    senderId: 'therapist-2',
    senderName: 'Dr. Michael Johnson',
    senderType: 'therapist',
    message: 'Thanks for sharing that with me.',
    timestamp: new Date(Date.now() - 3600000),
    read: true,
    messageType: 'text'
  },
  {
    chatId: 'chat-2',
    senderId: 'demo-user-123',
    senderName: 'You',
    senderType: 'user',
    message: 'It really helped to talk about it.',
    timestamp: new Date(Date.now() - 7200000),
    read: true,
    messageType: 'text'
  }
];

export async function createChatCollection() {
  try {
    console.log('Creating chat collection with sample data...');

    // Create chats
    for (const chat of sampleChats) {
      await addDoc(collection(db, 'chats'), chat);
      console.log('Created chat:', chat.therapistName);
    }

    // Create messages
    for (const message of sampleMessages) {
      await addDoc(collection(db, 'messages'), message);
      console.log('Created message from:', message.senderName);
    }

    console.log('Chat collection created successfully!');
    console.log('Collections created:');
    console.log('- chats (with sample conversations)');
    console.log('- messages (with sample messages)');

  } catch (error) {
    console.error('Error creating chat collection:', error);
    throw error;
  }
}

// Execute the function
createChatCollection();