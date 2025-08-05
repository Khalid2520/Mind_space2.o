import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { therapistService, Therapist } from '../services/therapistService';
import { Link, useNavigate } from 'react-router-dom';
import { chatService } from '../services/chatService';
import { Star, MapPin, Clock, Filter, Search, Video, MessageCircle, Calendar, Users } from 'lucide-react';

import Layout from '../components/Layout';

const Therapists = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSpecialty, setSelectedSpecialty] = useState('');
  const [selectedLocation, setSelectedLocation] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [therapists, setTherapists] = useState<Therapist[]>([]);
  const [isLoading, setIsLoading] = useState(true);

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

  React.useEffect(() => {
    loadTherapists();
  }, []);
  
  // Reload therapists when component mounts to show newly added ones
  React.useEffect(() => {
    const interval = setInterval(() => {
      loadTherapists();
    }, 30000); // Refresh every 30 seconds
    
    return () => clearInterval(interval);
  }, []);

  const specialties = [...new Set(therapists.flatMap(t => t.specialties))];
  const locations = [...new Set(therapists.map(t => t.location))];

  const filteredTherapists = therapists.filter(therapist => {
    const matchesSearch = therapist.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         therapist.specialties.some(s => s.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesSpecialty = !selectedSpecialty || therapist.specialties.includes(selectedSpecialty);
    const matchesLocation = !selectedLocation || therapist.location === selectedLocation;
    
    return matchesSearch && matchesSpecialty && matchesLocation;
  });

  const getSessionIcon = (type: string) => {
    switch (type) {
      case 'Video': return <Video className="h-4 w-4" />;
      case 'Chat': return <MessageCircle className="h-4 w-4" />;
      default: return <Calendar className="h-4 w-4" />;
    }
  };

  const handleStartChat = async (therapist: Therapist) => {
    if (!user) {
      alert('Please login to start a chat with this therapist');
      navigate('/auth');
      return;
    }

    try {
      // Create or get existing chat with this therapist
      const chat = await chatService.getOrCreateChat(
        user.id,
        therapist.id,
        user.name,
        therapist.name
      );
      
      // Navigate to chat page with the specific chat selected
      navigate('/chat', { state: { selectedChatId: chat.id } });
    } catch (error) {
      console.error('Error starting chat:', error);
      alert('Error starting chat. Please try again.');
    }
  };

  return (
    <Layout>
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Find a Therapist</h1>
        <p className="text-gray-600 dark:text-gray-400 mt-2">
          Connect with licensed mental health professionals who can support your journey.
        </p>
      </div>

      {/* Search and Filters */}
      <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm">
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search by name or specialty..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center space-x-2 px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
          >
            <Filter className="h-5 w-5" />
            <span>Filters</span>
          </button>
        </div>

        {showFilters && (
          <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
            <select
              value={selectedSpecialty}
              onChange={(e) => setSelectedSpecialty(e.target.value)}
              className="px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">All Specialties</option>
              {specialties.map(specialty => (
                <option key={specialty} value={specialty}>{specialty}</option>
              ))}
            </select>
            <select
              value={selectedLocation}
              onChange={(e) => setSelectedLocation(e.target.value)}
              className="px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">All Locations</option>
              {locations.map(location => (
                <option key={location} value={location}>{location}</option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Results */}
      <div className="text-sm text-gray-600 dark:text-gray-400">
        Showing {filteredTherapists.length} of {therapists.length} therapists
      </div>

      {/* Therapist Cards */}
      <div className="grid gap-6">
        {isLoading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600 dark:text-gray-400">Loading therapists...</p>
          </div>
        ) : (
        filteredTherapists.map(therapist => (
          <div key={therapist.id} className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm hover:shadow-md transition-shadow">
            <div className="flex flex-col lg:flex-row gap-6">
              <div className="flex-shrink-0">
                <img
                  src={therapist.avatar}
                  alt={therapist.name}
                  className="w-24 h-24 rounded-full object-cover"
                />
              </div>
              
              <div className="flex-1">
                <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between">
                  <div className="flex-1">
                    <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                      {therapist.name}
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400 mb-2">
                      {therapist.title}
                    </p>
                    
                    <div className="flex items-center space-x-4 mb-3">
                      <div className="flex items-center space-x-1">
                        <Star className="h-4 w-4 text-yellow-400 fill-current" />
                        <span className="text-sm font-medium text-gray-900 dark:text-white">
                          {therapist.rating}
                        </span>
                        <span className="text-sm text-gray-600 dark:text-gray-400">
                          ({therapist.reviews} reviews)
                        </span>
                      </div>
                      
                      <div className="flex items-center space-x-1 text-gray-600 dark:text-gray-400">
                        <MapPin className="h-4 w-4" />
                        <span className="text-sm">{therapist.location}</span>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2 mb-3">
                      {therapist.specialties.map(specialty => (
                        <span
                          key={specialty}
                          className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded-full"
                        >
                          {specialty}
                        </span>
                      ))}
                    </div>

                    <p className="text-gray-600 dark:text-gray-400 text-sm mb-4">
                      {therapist.bio}
                    </p>

                    <div className="flex items-center space-x-6 text-sm">
                      <div className="flex items-center space-x-1 text-gray-600 dark:text-gray-400">
                        <Clock className="h-4 w-4" />
                        <span>Next: {therapist.availability[0]}</span>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        {therapist.sessionTypes.map(type => (
                          <div key={type} className="flex items-center space-x-1 text-gray-600 dark:text-gray-400">
                            {getSessionIcon(type)}
                            <span className="text-xs">{type}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex-shrink-0 lg:ml-6 mt-4 lg:mt-0">
                    <div className="text-right mb-4">
                      <p className="text-2xl font-bold text-gray-900 dark:text-white">
                        {therapist.rate}
                      </p>
                    </div>
                    
                    <div className="space-y-2">
                      <Link
                        to={`/book/${therapist.id}`}
                        className="block w-full bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors text-center"
                      >
                        Book Session
                      </Link>
                      <button
                        onClick={() => handleStartChat(therapist)}
                        className="block w-full border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 px-6 py-2 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors text-center"
                      >
                        Message
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))
        )}
      </div>

      {filteredTherapists.length === 0 && (
        <div className="text-center py-12">
          <div className="text-gray-400 mb-4">
            <Users className="h-12 w-12 mx-auto" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
            No therapists found
          </h3>
          <p className="text-gray-600 dark:text-gray-400">
            Try adjusting your search criteria or filters.
          </p>
        </div>
      )}
    </div>
    </Layout>
  );
};

export default Therapists;