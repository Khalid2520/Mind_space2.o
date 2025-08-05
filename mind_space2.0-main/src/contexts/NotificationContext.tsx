import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';
import { chatService } from '../services/chatService';
import { Bell, X } from 'lucide-react';

interface Notification {
  id: string;
  type: 'message' | 'session' | 'general';
  title: string;
  message: string;
  timestamp: Date;
  read: boolean;
  chatId?: string;
  senderId?: string;
  senderName?: string;
}

interface NotificationContextType {
  notifications: Notification[];
  unreadCount: number;
  addNotification: (notification: Omit<Notification, 'id' | 'timestamp' | 'read'>) => void;
  markAsRead: (notificationId: string) => void;
  markAllAsRead: () => void;
  removeNotification: (notificationId: string) => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export const NotificationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [activeChats, setActiveChats] = useState<Set<string>>(new Set());

  // Subscribe to new messages for notification
  useEffect(() => {
    if (!user) return;

    const loadUserChats = async () => {
      try {
        const userChats = await chatService.getUserChats(user.id);
        
        // Subscribe to messages for each chat
        const unsubscribeFunctions: (() => void)[] = [];
        
        userChats.forEach(chat => {
          if (chat.id) {
            const unsubscribe = chatService.subscribeToMessages(chat.id, (messages) => {
              // Check for new messages from others (not from current user)
              const latestMessage = messages[messages.length - 1];
              if (latestMessage && 
                  latestMessage.senderId !== user.id && 
                  !activeChats.has(chat.id!)) {
                
                // Create notification for new message
                const notification: Omit<Notification, 'id' | 'timestamp' | 'read'> = {
                  type: 'message',
                  title: 'New Message',
                  message: `${chat.therapistName}: ${latestMessage.message}`,
                  chatId: chat.id,
                  senderId: latestMessage.senderId,
                  senderName: chat.therapistName
                };
                
                addNotification(notification);
                
                // Show browser notification if permission granted
                if (Notification.permission === 'granted') {
                  new Notification(`New message from ${chat.therapistName}`, {
                    body: latestMessage.message,
                    icon: '/favicon.ico'
                  });
                }
              }
            });
            
            unsubscribeFunctions.push(unsubscribe);
          }
        });
        
        return () => {
          unsubscribeFunctions.forEach(unsubscribe => unsubscribe());
        };
      } catch (error) {
        console.error('Error setting up message notifications:', error);
      }
    };

    loadUserChats();
  }, [user]);

  // Request notification permission on mount
  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, []);

  const addNotification = (notificationData: Omit<Notification, 'id' | 'timestamp' | 'read'>) => {
    const notification: Notification = {
      ...notificationData,
      id: Date.now().toString(),
      timestamp: new Date(),
      read: false
    };
    
    setNotifications(prev => [notification, ...prev]);
  };

  const markAsRead = (notificationId: string) => {
    setNotifications(prev => 
      prev.map(notification => 
        notification.id === notificationId 
          ? { ...notification, read: true }
          : notification
      )
    );
  };

  const markAllAsRead = () => {
    setNotifications(prev => 
      prev.map(notification => ({ ...notification, read: true }))
    );
  };

  const removeNotification = (notificationId: string) => {
    setNotifications(prev => 
      prev.filter(notification => notification.id !== notificationId)
    );
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  // Track active chat to prevent notifications when user is viewing the chat
  const setActiveChat = (chatId: string | null) => {
    setActiveChats(prev => {
      const newSet = new Set(prev);
      if (chatId) {
        newSet.add(chatId);
      } else {
        newSet.clear();
      }
      return newSet;
    });
  };

  return (
    <NotificationContext.Provider value={{
      notifications,
      unreadCount,
      addNotification,
      markAsRead,
      markAllAsRead,
      removeNotification
    }}>
      {children}
      <NotificationToasts />
    </NotificationContext.Provider>
  );
};

// Toast notifications component
const NotificationToasts: React.FC = () => {
  const { notifications, removeNotification } = useNotification();
  const [visibleToasts, setVisibleToasts] = useState<Notification[]>([]);

  useEffect(() => {
    // Show only recent unread message notifications as toasts
    const recentMessageNotifications = notifications
      .filter(n => !n.read && n.type === 'message')
      .slice(0, 3); // Show max 3 toasts

    setVisibleToasts(recentMessageNotifications);

    // Auto-remove toasts after 5 seconds
    const timers = recentMessageNotifications.map(notification => 
      setTimeout(() => {
        removeNotification(notification.id);
      }, 5000)
    );

    return () => {
      timers.forEach(timer => clearTimeout(timer));
    };
  }, [notifications]);

  if (visibleToasts.length === 0) return null;

  return (
    <div className="fixed top-4 right-4 z-50 space-y-2">
      {visibleToasts.map(notification => (
        <div
          key={notification.id}
          className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg p-4 max-w-sm animate-slide-in"
        >
          <div className="flex items-start justify-between">
            <div className="flex items-start space-x-3">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900/20 rounded-full flex items-center justify-center">
                  <Bell className="h-4 w-4 text-blue-600" />
                </div>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 dark:text-white">
                  {notification.title}
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400 truncate">
                  {notification.message}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  {notification.timestamp.toLocaleTimeString([], { 
                    hour: '2-digit', 
                    minute: '2-digit' 
                  })}
                </p>
              </div>
            </div>
            <button
              onClick={() => removeNotification(notification.id)}
              className="flex-shrink-0 ml-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
};

// Export as a named function declaration instead of a function expression
// This helps with React Fast Refresh compatibility
export function useNotification() {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotification must be used within a NotificationProvider');
  }
  return context;
}