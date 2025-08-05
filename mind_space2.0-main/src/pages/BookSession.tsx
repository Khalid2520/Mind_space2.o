import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { therapistService } from '../services/therapistService';
import { useParams, useNavigate } from 'react-router-dom';
import { Calendar, Clock, Video, MessageCircle, MapPin, ArrowLeft } from 'lucide-react';

import Layout from '../components/Layout';

const BookSession = () => {
  const { user } = useAuth();
  const { therapistId } = useParams();
  const navigate = useNavigate();
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [sessionType, setSessionType] = useState('video');
  const [notes, setNotes] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Mock therapist data - in real app, fetch by ID
  const therapist = {
    id: '1',
    name: 'Dr. Emily Smith',
    title: 'Licensed Clinical Psychologist',
    avatar: 'https://images.pexels.com/photos/5327656/pexels-photo-5327656.jpeg?auto=compress&cs=tinysrgb&w=300',
    rate: '$150/session',
    location: 'New York, NY'
  };

  const availableSlots = {
    '2025-01-20': ['9:00 AM', '10:00 AM', '2:00 PM', '3:00 PM', '4:00 PM'],
    '2025-01-21': ['11:00 AM', '1:00 PM', '2:00 PM', '5:00 PM'],
    '2025-01-22': ['9:00 AM', '10:00 AM', '11:00 AM', '3:00 PM', '4:00 PM'],
    '2025-01-23': ['2:00 PM', '3:00 PM', '4:00 PM', '5:00 PM'],
    '2025-01-24': ['9:00 AM', '10:00 AM', '1:00 PM', '2:00 PM']
  };

  const sessionTypes = [
    {
      id: 'video',
      name: 'Video Call',
      icon: Video,
      description: 'Secure video session',
      price: 150
    },
    {
      id: 'chat',
      name: 'Text Chat',
      icon: MessageCircle,
      description: 'Real-time messaging',
      price: 120
    },
    {
      id: 'inperson',
      name: 'In-Person',
      icon: MapPin,
      description: 'Office visit',
      price: 150
    }
  ];

  const handleBooking = async () => {
    if (selectedDate && selectedTime && sessionType && user && therapistId) {
      setIsLoading(true);
      try {
        await therapistService.bookSession(
          user.id,
          therapistId,
          selectedDate,
          selectedTime,
          sessionType as 'video' | 'chat' | 'inperson',
          notes
        );
        alert(`Session booked with ${therapist.name} on ${selectedDate} at ${selectedTime}`);
        navigate('/dashboard');
      } catch (error) {
        console.error('Error booking session:', error);
        alert('Error booking session. Please try again.');
      } finally {
        setIsLoading(false);
      }
    }
  };

  return (
    <Layout>
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="flex items-center space-x-4">
        <button
          onClick={() => navigate('/therapists')}
          className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
        >
          <ArrowLeft className="h-5 w-5 text-gray-600 dark:text-gray-400" />
        </button>
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Book a Session</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            Schedule your appointment with {therapist.name}
          </p>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Therapist Info */}
        <div className="lg:col-span-1">
          <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm sticky top-8">
            <div className="text-center">
              <img
                src={therapist.avatar}
                alt={therapist.name}
                className="w-24 h-24 rounded-full mx-auto mb-4 object-cover"
              />
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                {therapist.name}
              </h3>
              <p className="text-gray-600 dark:text-gray-400 mb-4">
                {therapist.title}
              </p>
              <div className="flex items-center justify-center space-x-1 text-gray-600 dark:text-gray-400 mb-4">
                <MapPin className="h-4 w-4" />
                <span className="text-sm">{therapist.location}</span>
              </div>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {therapist.rate}
              </p>
            </div>
          </div>
        </div>

        {/* Booking Form */}
        <div className="lg:col-span-2 space-y-6">
          {/* Session Type */}
          <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
              Choose Session Type
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {sessionTypes.map(type => (
                <button
                  key={type.id}
                  onClick={() => setSessionType(type.id)}
                  className={`p-4 border-2 rounded-lg transition-all ${
                    sessionType === type.id
                      ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                      : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                  }`}
                >
                  <type.icon className="h-8 w-8 mx-auto mb-2 text-gray-600 dark:text-gray-400" />
                  <div className="text-center">
                    <p className="font-medium text-gray-900 dark:text-white">
                      {type.name}
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {type.description}
                    </p>
                    <p className="text-sm font-medium text-blue-600 mt-1">
                      ${type.price}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Date Selection */}
          <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
              Select Date
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
              {Object.keys(availableSlots).map(date => (
                <button
                  key={date}
                  onClick={() => {
                    setSelectedDate(date);
                    setSelectedTime(''); // Reset time when date changes
                  }}
                  className={`p-3 text-center border rounded-lg transition-all ${
                    selectedDate === date
                      ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300'
                      : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                  }`}
                >
                  <div className="text-sm font-medium text-gray-900 dark:text-white">
                    {new Date(date).toLocaleDateString('en-US', { 
                      weekday: 'short' 
                    })}
                  </div>
                  <div className="text-xs text-gray-600 dark:text-gray-400">
                    {new Date(date).toLocaleDateString('en-US', { 
                      month: 'short', 
                      day: 'numeric' 
                    })}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Time Selection */}
          {selectedDate && (
            <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
                Select Time
              </h2>
              <div className="grid grid-cols-3 md:grid-cols-5 gap-2">
                {availableSlots[selectedDate].map(time => (
                  <button
                    key={time}
                    onClick={() => setSelectedTime(time)}
                    className={`p-3 text-center border rounded-lg transition-all ${
                      selectedTime === time
                        ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300'
                        : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                    }`}
                  >
                    <div className="text-sm font-medium">
                      {time}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Notes */}
          <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
              Session Notes (Optional)
            </h2>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Share any specific topics or concerns you'd like to discuss..."
              rows={4}
              className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
            />
          </div>

          {/* Booking Summary */}
          {selectedDate && selectedTime && sessionType && (
            <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
                Booking Summary
              </h2>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Therapist:</span>
                  <span className="font-medium text-gray-900 dark:text-white">
                    {therapist.name}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Date:</span>
                  <span className="font-medium text-gray-900 dark:text-white">
                    {new Date(selectedDate).toLocaleDateString('en-US', {
                      weekday: 'long',
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Time:</span>
                  <span className="font-medium text-gray-900 dark:text-white">
                    {selectedTime}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Session Type:</span>
                  <span className="font-medium text-gray-900 dark:text-white">
                    {sessionTypes.find(t => t.id === sessionType)?.name}
                  </span>
                </div>
                <div className="flex justify-between border-t border-gray-200 dark:border-gray-700 pt-3">
                  <span className="text-gray-600 dark:text-gray-400">Total:</span>
                  <span className="text-xl font-bold text-gray-900 dark:text-white">
                    ${sessionTypes.find(t => t.id === sessionType)?.price}
                  </span>
                </div>
              </div>
              
              <button
                onClick={handleBooking}
                disabled={isLoading}
                className="w-full mt-6 bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition-colors font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? 'Booking...' : 'Confirm Booking'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
    </Layout>
  );
};

export default BookSession;