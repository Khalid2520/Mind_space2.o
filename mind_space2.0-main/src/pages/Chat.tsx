import React, { useState, useRef, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useNotification } from '../contexts/NotificationContext';
import { chatService } from '../services/chatService';
import { therapistService } from '../services/therapistService';
import { Send, Search, Phone, Video, Info, Smile, Paperclip, MoreHorizontal } from 'lucide-react';

import Layout from '../components/Layout';

const Chat = () => {
  const { user } = useAuth();
  const { markAllAsRead } = useNotification();
  const location = useLocation();
  const [selectedChat, setSelectedChat] = useState<string | null>(null);
  const [messageText, setMessageText] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [chats, setChats] = useState<any[]>([]);
  const [messages, setMessages] = useState<Record<string, any[]>>({});
  const [therapists, setTherapists] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Load therapists and chats
  useEffect(() => {
    loadTherapists();
    if (user) {
      loadUserChats();
    }
  }, [user]);

  // Handle navigation from therapist page
  useEffect(() => {
    if (location.state?.selectedChatId) {
      setSelectedChat(location.state.selectedChatId);
    }
  }, [location.state]);

  // Mark notifications as read when viewing chat
  useEffect(() => {
    if (selectedChat) {
      // Mark all message notifications as read when viewing chat
      markAllAsRead();
    }
  }, [selectedChat, markAllAsRead]);
  const loadTherapists = async () => {
    try {
      const therapistData = await therapistService.getTherapists();
      setTherapists(therapistData);
    } catch (error) {
      console.error('Error loading therapists:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const loadUserChats = async () => {
    if (!user) return;
    
    try {
      const userChats = await chatService.getUserChats(user.id);
      setChats(userChats);
      
      // Load messages for each chat
      for (const chat of userChats) {
        if (chat.id) {
          const chatMessages = await chatService.getMessages(chat.id);
          setMessages(prev => ({
            ...prev,
            [chat.id!]: chatMessages
          }));
        }
      }
    } catch (error) {
      console.error('Error loading user chats:', error);
    }
  };

  const filteredTherapists = therapists.filter(therapist => 
    therapist.name.toLowerCase().includes(searchTerm.toLowerCase()) &&
    !chats.some(chat => chat.therapistId === therapist.id)
  );

  const filteredChats = chats.filter(chat =>
    chat.therapistName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, selectedChat]);

  const startNewChat = async (therapistId: string) => {
    if (!user) {
      alert('Please login to start a chat');
      return;
    }
    
    const therapist = therapists.find(t => t.id === therapistId);
    if (!therapist) return;

    try {
      const chat = await chatService.getOrCreateChat(
        user.id,
        therapistId,
        user.name,
        therapist.name
      );
      
      // Add to local chats if not already there
      if (!chats.some(c => c.id === chat.id)) {
        setChats(prev => [chat, ...prev]);
      }
      
      setSelectedChat(chat.id!);
    } catch (error) {
      console.error('Error starting chat:', error);
      alert('Error starting chat. Please try again.');
    }
  };

  const sendMessage = async () => {
    if (!messageText.trim() || !selectedChat || !user) return;

    try {
      const newMessage = await chatService.sendMessage(
        selectedChat,
        user.id,
        'user',
        messageText
      );

      // Update local messages
      setMessages(prev => ({
        ...prev,
        [selectedChat]: [...(prev[selectedChat] || []), newMessage]
      }));

      // Update chat last message
      await chatService.updateChatLastMessage(selectedChat, messageText, user.id);
      
      // Update local chat list
      setChats(prev => prev.map(chat => 
        chat.id === selectedChat 
          ? { ...chat, lastMessage: messageText, lastMessageTime: new Date() }
          : chat
      ));

      setMessageText('');
    } catch (error) {
      console.error('Error sending message:', error);
      alert('Error sending message. Please try again.');
    }
  };

  // Real-time message subscription
  useEffect(() => {
    if (!selectedChat) return;
    
    const unsubscribe = chatService.subscribeToMessages(selectedChat, (newMessages) => {
      setMessages(prev => ({
        ...prev,
        [selectedChat]: newMessages
      }));
    });

    return unsubscribe;
  }, [selectedChat]);

  const getCurrentTherapist = () => {
    const currentChat = chats.find(chat => chat.id === selectedChat);
    if (!currentChat) return null;
    
    return therapists.find(t => t.id === currentChat.therapistId) || {
      id: currentChat.therapistId,
      name: currentChat.therapistName,
      avatar: 'https://images.pexels.com/photos/5327656/pexels-photo-5327656.jpeg?auto=compress&cs=tinysrgb&w=100',
      title: 'Therapist',
      online: false
    };
  };

  if (!user) {
    return (
      <Layout>
        <div className="h-[calc(100vh-120px)] bg-white dark:bg-gray-900 rounded-xl shadow-sm overflow-hidden flex items-center justify-center">
          <div className="text-center">
            <div className="w-20 h-20 bg-blue-100 dark:bg-blue-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <Send className="h-10 w-10 text-blue-600" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
              Login Required
            </h3>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              Please login to chat with therapists.
            </p>
          </div>
        </div>
      </Layout>
    );
  }

  if (isLoading) {
    return (
      <Layout>
        <div className="h-[calc(100vh-120px)] bg-white dark:bg-gray-900 rounded-xl shadow-sm overflow-hidden flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600 dark:text-gray-400">Loading chats...</p>
          </div>
        </div>
      </Layout>
    );
  }

  const currentTherapist = getCurrentTherapist();
  const currentMessages = selectedChat ? messages[selectedChat] || [] : [];

  const formatTime = (date: Date) => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return 'now';
    if (minutes < 60) return `${minutes}m`;
    if (hours < 24) return `${hours}h`;
    return `${days}d`;
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <Layout>
    <div className="h-[calc(100vh-120px)] bg-white dark:bg-gray-900 rounded-xl shadow-sm overflow-hidden flex">
      {/* Sidebar */}
      <div className="w-80 border-r border-gray-200 dark:border-gray-700 flex flex-col">
        {/* Header */}
        <div className="p-4 border-b border-gray-200 dark:border-gray-700">
          <h1 className="text-xl font-bold text-gray-900 dark:text-white mb-3">Chats</h1>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search conversations"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-gray-100 dark:bg-gray-800 border-0 rounded-full text-sm focus:ring-2 focus:ring-blue-500 focus:bg-white dark:focus:bg-gray-700"
            />
          </div>
        </div>

        {/* Chat List */}
        <div className="flex-1 overflow-y-auto">
          {/* Active Chats */}
          {filteredChats.map(chat => (
            <div
              key={chat.id}
              onClick={() => setSelectedChat(chat.id)}
              className={`flex items-center p-3 hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer transition-colors ${
                selectedChat === chat.id ? 'bg-blue-50 dark:bg-blue-900/20' : ''
              }`}
            >
              <div className="relative mr-3">
                <img
                  src={chat.therapistAvatar || 'https://images.pexels.com/photos/5327656/pexels-photo-5327656.jpeg?auto=compress&cs=tinysrgb&w=100'}
                  alt={chat.therapistName}
                  className="w-12 h-12 rounded-full object-cover"
                />
                <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white dark:border-gray-900"></div>
              </div>
              
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1">
                  <h3 className="font-semibold text-gray-900 dark:text-white truncate text-sm">
                    {chat.therapistName}
                  </h3>
                  <span className="text-xs text-gray-500 dark:text-gray-400">
                    {chat.lastMessageTime ? formatTime(new Date(chat.lastMessageTime)) : ''}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <p className="text-sm truncate text-gray-600 dark:text-gray-400">
                    {chat.lastMessage || 'Start a conversation'}
                  </p>
                </div>
              </div>
            </div>
          ))}

          {/* Available Therapists to Chat */}
          {searchTerm && filteredTherapists.length > 0 && (
            <div className="border-t border-gray-200 dark:border-gray-700 mt-2 pt-2">
              <div className="px-3 py-2">
                <h4 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                  Start New Chat
                </h4>
              </div>
              {filteredTherapists.map(therapist => (
                <div
                  key={therapist.id}
                  onClick={() => startNewChat(therapist.id)}
                  className="flex items-center p-3 hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer transition-colors"
                >
                  <div className="relative mr-3">
                    <img
                      src={therapist.avatar || 'https://images.pexels.com/photos/5327656/pexels-photo-5327656.jpeg?auto=compress&cs=tinysrgb&w=100'}
                      alt={therapist.name}
                      className="w-10 h-10 rounded-full object-cover"
                    />
                    <div className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 rounded-full border-2 border-white dark:border-gray-900"></div>
                  </div>
                  <div className="flex-1">
                    <h3 className="font-medium text-gray-900 dark:text-white text-sm">
                      {therapist.name}
                    </h3>
                    <p className="text-xs text-gray-600 dark:text-gray-400">
                      {therapist.title || 'Therapist'}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 flex flex-col">
        {currentTherapist ? (
          <>
            {/* Chat Header */}
            <div className="p-4 border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <div className="relative mr-3">
                    <img
                      src={currentTherapist.avatar}
                      alt={currentTherapist.name}
                      className="w-10 h-10 rounded-full object-cover"
                    />
                    {currentTherapist.online && (
                      <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white dark:border-gray-800"></div>
                    )}
                  </div>
                  <div>
                    <h2 className="font-semibold text-gray-900 dark:text-white">
                      {currentTherapist.name}
                    </h2>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {currentTherapist.online ? 'Active now' : currentTherapist.title}
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center space-x-2">
                  <button className="p-2 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-full transition-colors">
                    <Phone className="h-5 w-5" />
                  </button>
                  <button className="p-2 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-full transition-colors">
                    <Video className="h-5 w-5" />
                  </button>
                  <button className="p-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition-colors">
                    <Info className="h-5 w-5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 bg-gray-50 dark:bg-gray-900">
              <div className="space-y-4">
                {currentMessages.map(message => (
                  <div
                    key={message.id}
                    className={`flex ${message.senderType === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div className={`max-w-xs lg:max-w-md ${
                      message.senderType === 'user'
                        ? 'bg-blue-600 text-white'
                        : 'bg-white dark:bg-gray-800 text-gray-900 dark:text-white'
                    } rounded-2xl px-4 py-2 shadow-sm`}>
                      <p className="text-sm">{message.message}</p>
                      <p className={`text-xs mt-1 ${
                        message.senderType === 'user'
                          ? 'text-blue-100'
                          : 'text-gray-500 dark:text-gray-400'
                      }`}>
                        {new Date(message.timestamp).toLocaleTimeString([], { 
                          hour: '2-digit', 
                          minute: '2-digit' 
                        })}
                      </p>
                    </div>
                  </div>
                ))}
                
                <div ref={messagesEndRef} />
              </div>
            </div>

            {/* Message Input */}
            <div className="p-4 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700">
              <div className="flex items-center space-x-3">
                <button className="p-2 text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                  <Paperclip className="h-5 w-5" />
                </button>
                
                <div className="flex-1 relative">
                  <input
                    type="text"
                    value={messageText}
                    onChange={(e) => setMessageText(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder="Type a message..."
                    className="w-full px-4 py-2 bg-gray-100 dark:bg-gray-700 border-0 rounded-full focus:ring-2 focus:ring-blue-500 focus:bg-white dark:focus:bg-gray-600 text-gray-900 dark:text-white"
                  />
                </div>
                
                <button className="p-2 text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                  <Smile className="h-5 w-5" />
                </button>
                
                <button
                  onClick={sendMessage}
                  disabled={!messageText.trim()}
                  className="p-2 bg-blue-600 text-white rounded-full hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Send className="h-4 w-4" />
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center bg-gray-50 dark:bg-gray-900">
            <div className="text-center">
              <div className="w-20 h-20 bg-blue-100 dark:bg-blue-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <Send className="h-10 w-10 text-blue-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                Your Messages
              </h3>
              <p className="text-gray-600 dark:text-gray-400 mb-4">
                Send private messages to therapists and community members.
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Select a conversation from the sidebar or search for someone to start chatting.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
    </Layout>
  );
};

export default Chat;