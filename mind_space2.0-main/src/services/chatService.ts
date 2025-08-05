import { connectDB } from '../config/mongodb';
import { Chat, IChat } from '../models/Chat';
import { Message, IMessage } from '../models/Message';

export interface ChatMessage {
  id?: string;
  chatId: string;
  senderId: string;
  senderType: 'user' | 'therapist';
  message: string;
  timestamp: Date;
  read: boolean;
}

export interface Chat {
  id?: string;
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

export const chatService = {
  async sendMessage(
    chatId: string,
    senderId: string,
    senderType: 'user' | 'therapist',
    content: string
  ): Promise<ChatMessage> {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('Authentication required');
      }
      
      const messageData = {
        chatId,
        senderId,
        senderType,
        message: content,
        timestamp: new Date(),
        read: false
      };
      
      // Create message
      const messageResponse = await fetch('http://localhost:3001/api/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ data: messageData })
      });
      
      if (!messageResponse.ok) {
        throw new Error('Failed to send message');
      }
      
      const savedMessage = await messageResponse.json();
      
      // Update chat's last message
      await fetch(`http://localhost:3001/api/chats/${chatId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          data: {
            lastMessage: content,
            lastMessageTime: new Date(),
            $inc: { unreadCount: 1 }
          }
        })
      });
      
      return {
        id: savedMessage._id,
        chatId: savedMessage.chatId,
        senderId: savedMessage.senderId,
        senderType: savedMessage.senderType,
        message: savedMessage.message,
        timestamp: new Date(savedMessage.timestamp),
        read: savedMessage.read
      };
    } catch (error) {
      console.error('Error sending message:', error);
      throw error;
    }
  },

  async getMessages(chatId: string): Promise<ChatMessage[]> {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('Authentication required');
      }
      
      const response = await fetch(`http://localhost:3001/api/messages`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          query: { chatId },
          sort: { timestamp: 1 }
        })
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch messages');
      }
      
      const messages = await response.json();
      
      return messages.map(msg => ({
        id: msg._id,
        chatId: msg.chatId,
        senderId: msg.senderId,
        senderType: msg.senderType,
        message: msg.message,
        timestamp: new Date(msg.timestamp),
        read: msg.read
      }));
    } catch (error) {
      console.error('Error getting messages:', error);
      throw error;
    }
  },

  subscribeToMessages(chatId: string, callback: (messages: ChatMessage[]) => void) {
    // For real-time updates, you would need to implement WebSocket or Server-Sent Events
    // For now, we'll use polling
    const pollMessages = async () => {
      try {
        const messages = await this.getMessages(chatId);
        callback(messages);
      } catch (error) {
        console.error('Error polling messages:', error);
      }
    };

    // Initial call
    pollMessages();
    
    // Poll every 3 seconds
    const interval = setInterval(pollMessages, 3000);
    
    // Return cleanup function
    return () => clearInterval(interval);
  },

  async getUserChats(userId: string): Promise<Chat[]> {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('Authentication required');
      }
      
      const response = await fetch(`http://localhost:3001/api/chats`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          query: {
            $or: [{ userId }, { therapistId: userId }]
          },
          sort: { updatedAt: -1 }
        })
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch user chats');
      }
      
      const chats = await response.json();
      
      return chats.map(chat => ({
        id: chat._id,
        userId: chat.userId,
        userName: chat.userName,
        therapistId: chat.therapistId,
        therapistName: chat.therapistName,
        lastMessage: chat.lastMessage,
        lastMessageTime: chat.lastMessageTime ? new Date(chat.lastMessageTime) : undefined,
        unreadCount: chat.unreadCount,
        createdAt: new Date(chat.createdAt),
        updatedAt: new Date(chat.updatedAt)
      }));
    } catch (error) {
      console.error('Error getting user chats:', error);
      throw error;
    }
  },

  async createChat(userId: string, therapistId: string, userName: string, therapistName: string): Promise<Chat> {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('Authentication required');
      }
      
      const chatData = {
        userId,
        userName,
        therapistId,
        therapistName,
        unreadCount: 0
      };
      
      const response = await fetch('http://localhost:3001/api/chats', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ data: chatData })
      });
      
      if (!response.ok) {
        throw new Error('Failed to create chat');
      }
      
      const savedChat = await response.json();
      
      return {
        id: savedChat._id,
        userId: savedChat.userId,
        userName: savedChat.userName,
        therapistId: savedChat.therapistId,
        therapistName: savedChat.therapistName,
        lastMessage: savedChat.lastMessage,
        lastMessageTime: savedChat.lastMessageTime ? new Date(savedChat.lastMessageTime) : undefined,
        unreadCount: savedChat.unreadCount,
        createdAt: new Date(savedChat.createdAt),
        updatedAt: new Date(savedChat.updatedAt)
      };
    } catch (error) {
      console.error('Error creating chat:', error);
      throw error;
    }
  },

  async updateChatLastMessage(chatId: string, message: string, senderId: string): Promise<void> {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('Authentication required');
      }
      
      const response = await fetch(`http://localhost:3001/api/chats/${chatId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          data: {
            lastMessage: message,
            lastMessageTime: new Date(),
            $inc: { unreadCount: 1 }
          }
        })
      });
      
      if (!response.ok) {
        throw new Error('Failed to update chat last message');
      }
    } catch (error) {
      console.error('Error updating chat last message:', error);
      throw error;
    }
  },

  async getOrCreateChat(userId: string, therapistId: string, userName: string, therapistName: string): Promise<Chat> {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('Authentication required');
      }
      
      // Try to find existing chat
      const response = await fetch('http://localhost:3001/api/chats', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          query: {
            $or: [
              { userId, therapistId },
              { userId: therapistId, therapistId: userId }
            ]
          },
          limit: 1
        })
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch chat');
      }
      
      const chats = await response.json();
      
      if (chats && chats.length > 0) {
        const chat = chats[0];
        return {
          id: chat._id,
          userId: chat.userId,
          userName: chat.userName,
          therapistId: chat.therapistId,
          therapistName: chat.therapistName,
          lastMessage: chat.lastMessage,
          lastMessageTime: chat.lastMessageTime ? new Date(chat.lastMessageTime) : undefined,
          unreadCount: chat.unreadCount,
          createdAt: new Date(chat.createdAt),
          updatedAt: new Date(chat.updatedAt)
        };
      }
      
      // Create new chat if not found
      return await this.createChat(userId, therapistId, userName, therapistName);
    } catch (error) {
      console.error('Error getting or creating chat:', error);
      throw error;
    }
  },

  async markMessagesAsRead(chatId: string, userId: string): Promise<void> {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('Authentication required');
      }
      
      // Mark messages as read
      const messagesResponse = await fetch(`http://localhost:3001/api/messages/mark-read`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          chatId,
          userId
        })
      });
      
      if (!messagesResponse.ok) {
        throw new Error('Failed to mark messages as read');
      }
      
      // Reset unread count
      const chatResponse = await fetch(`http://localhost:3001/api/chats/${chatId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          data: { unreadCount: 0 }
        })
      });
      
      if (!chatResponse.ok) {
        throw new Error('Failed to reset unread count');
      }
    } catch (error) {
      console.error('Error marking messages as read:', error);
      throw error;
    }
  }
};