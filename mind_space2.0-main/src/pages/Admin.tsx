import React, { useState } from 'react';
import { therapistService } from '../services/therapistService';
import { Users, MessageSquare, Calendar, TrendingUp, Search, Filter, MoreVertical, Plus, X, Upload, Camera, Image } from 'lucide-react';

import Layout from '../components/Layout';

const Admin = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddTherapistForm, setShowAddTherapistForm] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadedImage, setUploadedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>('');
  const [newTherapist, setNewTherapist] = useState({
    name: '',
    title: '',
    specialties: '',
    location: '',
    rate: '',
    bio: '',
    availability: '',
    sessionTypes: '',
    avatar: ''
  });

  const tabs = [
    { id: 'therapists', name: 'Therapists', icon: Users },
  ];

  const stats = [
    { label: 'Total Users', value: '2,847', change: '+12%', color: 'text-blue-600' },
    { label: 'Active Therapists', value: '156', change: '+8%', color: 'text-green-600' },
    { label: 'Sessions This Month', value: '1,423', change: '+23%', color: 'text-purple-600' },
    { label: 'Average Rating', value: '4.8', change: '+0.2', color: 'text-yellow-600' }
  ];

  const users = [
    {
      id: '1',
      name: 'Sarah Johnson',
      email: 'sarah@example.com',
      role: 'User',
      joinDate: '2025-01-15',
      lastActive: '2 hours ago',
      status: 'Active'
    },
    {
      id: '2',
      name: 'Dr. Emily Smith',
      email: 'emily@example.com',
      role: 'Therapist',
      joinDate: '2024-12-20',
      lastActive: '1 hour ago',
      status: 'Active'
    },
    {
      id: '3',
      name: 'Michael Chen',
      email: 'michael@example.com',
      role: 'User',
      joinDate: '2025-01-10',
      lastActive: '1 day ago',
      status: 'Active'
    },
    {
      id: '4',
      name: 'Dr. Lisa Garcia',
      email: 'lisa@example.com',
      role: 'Therapist',
      joinDate: '2024-11-30',
      lastActive: '3 hours ago',
      status: 'Active'
    }
  ];

  const sessions = [
    {
      id: '1',
      user: 'Sarah Johnson',
      therapist: 'Dr. Emily Smith',
      date: '2025-01-20',
      time: '2:00 PM',
      type: 'Video',
      status: 'Completed',
      rating: 5
    },
    {
      id: '2',
      user: 'Michael Chen',
      therapist: 'Dr. Lisa Garcia',
      date: '2025-01-20',
      time: '3:30 PM',
      type: 'Chat',
      status: 'Scheduled',
      rating: null
    },
    {
      id: '3',
      user: 'Emma Wilson',
      therapist: 'Dr. Emily Smith',
      date: '2025-01-19',
      time: '10:00 AM',
      type: 'Video',
      status: 'Completed',
      rating: 4
    }
  ];

  const feedback = [
    {
      id: '1',
      user: 'Anonymous',
      type: 'Bug Report',
      subject: 'Video call connection issues',
      date: '2025-01-20',
      status: 'In Progress',
      priority: 'High'
    },
    {
      id: '2',
      user: 'Anonymous',
      type: 'Feature Request',
      subject: 'Dark mode for mobile app',
      date: '2025-01-19',
      status: 'Completed',
      priority: 'Medium'
    },
    {
      id: '3',
      user: 'Anonymous',
      type: 'General Feedback',
      subject: 'Great platform, very helpful!',
      date: '2025-01-18',
      status: 'Reviewed',
      priority: 'Low'
    }
  ];

  const handleAddTherapist = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      let avatarUrl = 'https://images.pexels.com/photos/5327656/pexels-photo-5327656.jpeg?auto=compress&cs=tinysrgb&w=300';
      
      // If user uploaded an image, convert to base64 for storage
      if (uploadedImage) {
        const reader = new FileReader();
        avatarUrl = await new Promise<string>((resolve) => {
          reader.onload = () => {
            resolve(reader.result as string);
          };
          reader.readAsDataURL(uploadedImage);
        });
      }
      
      const therapistData = {
        name: newTherapist.name,
        title: newTherapist.title,
        specialties: newTherapist.specialties.split(',').map(s => s.trim()),
        location: newTherapist.location,
        rating: 4.5, // Default rating for new therapists
        reviews: 0,
        rate: newTherapist.rate,
        avatar: avatarUrl,
        bio: newTherapist.bio,
        availability: newTherapist.availability.split(',').map(s => s.trim()),
        sessionTypes: newTherapist.sessionTypes.split(',').map(s => s.trim()),
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      // Add therapist to Firebase database
      await therapistService.addTherapist(therapistData);
      alert('✅ Therapist profile uploaded successfully! Customers can now view and book sessions with this therapist.');
      
      // Reset form
      setNewTherapist({
        name: '',
        title: '',
        specialties: '',
        location: '',
        rate: '',
        bio: '',
        availability: '',
        sessionTypes: '',
        avatar: ''
      });
      setUploadedImage(null);
      setImagePreview('');
      setShowAddTherapistForm(false);
    } catch (error) {
      console.error('Error adding therapist:', error);
      alert('❌ Error uploading therapist profile. Please check all fields and try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Check file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        alert('Image size should be less than 5MB');
        return;
      }
      
      // Check file type
      if (!file.type.startsWith('image/')) {
        alert('Please select an image file');
        return;
      }
      
      setUploadedImage(file);
      
      // Create preview
      const reader = new FileReader();
      reader.onload = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
    setUploadedImage(null);
    setImagePreview('');
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Active': return 'text-green-600 bg-green-100';
      case 'Completed': return 'text-green-600 bg-green-100';
      case 'Scheduled': return 'text-blue-600 bg-blue-100';
      case 'In Progress': return 'text-yellow-600 bg-yellow-100';
      case 'Reviewed': return 'text-gray-600 bg-gray-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'High': return 'text-red-600 bg-red-100';
      case 'Medium': return 'text-yellow-600 bg-yellow-100';
      case 'Low': return 'text-green-600 bg-green-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  return (
    <Layout>
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Upload Therapist</h1>
        <p className="text-gray-600 dark:text-gray-400 mt-2">
          Upload therapist details so customers can find and book sessions with them.
        </p>
      </div>

      {/* Tab Navigation */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm overflow-hidden">
        <div className="border-b border-gray-200 dark:border-gray-700">
          <nav className="flex overflow-x-auto">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-2 px-6 py-4 text-sm font-medium transition-colors whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50 dark:bg-blue-900/20'
                    : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                }`}
              >
                <tab.icon className="h-4 w-4" />
                <span>{tab.name}</span>
              </button>
            ))}
          </nav>
        </div>

        <div className="p-6">
          {/* Add Therapist Form Modal */}
          {showAddTherapistForm && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
              <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                <div className="p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                      Upload Therapist Details
                    </h2>
                    <button
                      onClick={() => setShowAddTherapistForm(false)}
                      className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                    >
                      <X className="h-6 w-6" />
                    </button>
                  </div>
                  
                  <div className="mb-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                    <h3 className="text-sm font-medium text-blue-800 dark:text-blue-200 mb-2">
                      📋 Therapist Information
                    </h3>
                    <p className="text-sm text-blue-700 dark:text-blue-300">
                      Upload complete therapist details. Once added, customers can view their profile, 
                      check availability, and book therapy sessions directly from the therapist directory.
                    </p>
                  </div>
                  
                  <form onSubmit={handleAddTherapist} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                          Full Name *
                        </label>
                        <input
                          type="text"
                          value={newTherapist.name}
                          onChange={(e) => setNewTherapist(prev => ({ ...prev, name: e.target.value }))}
                          className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          required
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                          Professional Title *
                        </label>
                        <input
                          type="text"
                          value={newTherapist.title}
                          onChange={(e) => setNewTherapist(prev => ({ ...prev, title: e.target.value }))}
                          placeholder="e.g., Licensed Clinical Psychologist"
                          className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          required
                        />
                      </div>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Specialties * (comma-separated)
                      </label>
                      <input
                        type="text"
                        value={newTherapist.specialties}
                        onChange={(e) => setNewTherapist(prev => ({ ...prev, specialties: e.target.value }))}
                        placeholder="e.g., Anxiety, Depression, CBT"
                        className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        required
                      />
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                          Location *
                        </label>
                        <input
                          type="text"
                          value={newTherapist.location}
                          onChange={(e) => setNewTherapist(prev => ({ ...prev, location: e.target.value }))}
                          placeholder="e.g., New York, NY"
                          className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          required
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                          Rate *
                        </label>
                        <input
                          type="text"
                          value={newTherapist.rate}
                          onChange={(e) => setNewTherapist(prev => ({ ...prev, rate: e.target.value }))}
                          placeholder="e.g., $150/session"
                          className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          required
                        />
                      </div>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Bio *
                      </label>
                      <textarea
                        value={newTherapist.bio}
                        onChange={(e) => setNewTherapist(prev => ({ ...prev, bio: e.target.value }))}
                        rows={3}
                        placeholder="Brief professional bio and experience..."
                        className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                        required
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Available Time Slots * (comma-separated)
                      </label>
                      <input
                        type="text"
                        value={newTherapist.availability}
                        onChange={(e) => setNewTherapist(prev => ({ ...prev, availability: e.target.value }))}
                        placeholder="e.g., Monday 2:00-6:00 PM, Wednesday 10:00 AM-4:00 PM, Friday 1:00-5:00 PM"
                        className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        required
                      />
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                        These time slots will be available for customer booking
                      </p>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Booking Options * (comma-separated)
                      </label>
                      <input
                        type="text"
                        value={newTherapist.sessionTypes}
                        onChange={(e) => setNewTherapist(prev => ({ ...prev, sessionTypes: e.target.value }))}
                        placeholder="e.g., Video Call, Text Chat, In-Person Meeting"
                        className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        required
                      />
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                        Customers can choose from these session types when booking
                      </p>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Profile Picture
                      </label>
                      
                      {!imagePreview ? (
                        <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-8">
                          <input
                            type="file"
                            id="therapist-image"
                            accept="image/*"
                            onChange={handleImageUpload}
                            className="hidden"
                          />
                          <label
                            htmlFor="therapist-image"
                            className="flex flex-col items-center cursor-pointer"
                          >
                            <Camera className="h-12 w-12 text-gray-400 mb-4" />
                            <span className="text-sm font-medium text-gray-900 dark:text-white mb-2">
                              Upload Profile Picture
                            </span>
                            <span className="text-xs text-gray-500 dark:text-gray-400">
                              Click to select from device (JPG, PNG, max 5MB)
                            </span>
                          </label>
                        </div>
                      ) : (
                        <div className="relative">
                          <img
                            src={imagePreview}
                            alt="Preview"
                            className="w-32 h-32 rounded-full object-cover mx-auto border-4 border-white shadow-lg"
                          />
                          <button
                            type="button"
                            onClick={removeImage}
                            className="absolute top-0 right-1/2 transform translate-x-16 -translate-y-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 transition-colors"
                          >
                            <X className="h-4 w-4" />
                          </button>
                          <div className="text-center mt-3">
                            <p className="text-sm text-gray-600 dark:text-gray-400">
                              {uploadedImage?.name}
                            </p>
                            <button
                              type="button"
                              onClick={() => document.getElementById('therapist-image')?.click()}
                              className="text-blue-600 hover:text-blue-700 text-sm mt-1"
                            >
                              Change Picture
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                    
                    <div className="flex space-x-3 pt-4">
                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="flex-1 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-medium"
                      >
                        {isSubmitting ? 'Uploading...' : 'Upload Therapist Profile'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowAddTherapistForm(false)}
                        className="px-6 py-3 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                      >
                        Cancel
                      </button>
                    </div>
                    
                    <div className="mt-4 p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                      <p className="text-sm text-green-700 dark:text-green-300">
                        ✅ After uploading, this therapist will be visible in the therapist directory 
                        and customers can immediately book sessions with them.
                      </p>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          )}


          {/* Therapists Tab */}
          {(activeTab === 'therapists' || !activeTab) && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Therapist Management
                </h3>
                <button
                  onClick={() => setShowAddTherapistForm(true)}
                  className="flex items-center space-x-2 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors font-semibold shadow-lg"
                >
                  <Plus className="h-4 w-4" />
                  <span>Upload New Therapist</span>
                </button>
              </div>
              
              <div className="flex flex-col lg:flex-row gap-4">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search therapists..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <button className="flex items-center space-x-2 px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                  <Filter className="h-5 w-5" />
                  <span>Filter</span>
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="min-w-full">
                  <thead>
                    <tr className="border-b border-gray-200 dark:border-gray-700">
                      <th className="text-left py-3 px-4 font-medium text-gray-900 dark:text-white">Name</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900 dark:text-white">Title</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900 dark:text-white">Specialties</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900 dark:text-white">Location</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900 dark:text-white">Rating</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900 dark:text-white">Status</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-900 dark:text-white">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-b border-gray-100 dark:border-gray-700">
                      <td className="py-4 px-4 text-gray-900 dark:text-white">Dr. Emily Smith</td>
                      <td className="py-4 px-4 text-gray-600 dark:text-gray-400">Licensed Clinical Psychologist</td>
                      <td className="py-4 px-4">
                        <div className="flex flex-wrap gap-1">
                          <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded-full">Anxiety</span>
                          <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded-full">Depression</span>
                        </div>
                      </td>
                      <td className="py-4 px-4 text-gray-600 dark:text-gray-400">New York, NY</td>
                      <td className="py-4 px-4 text-gray-600 dark:text-gray-400">4.9/5</td>
                      <td className="py-4 px-4">
                        <span className="px-2 py-1 rounded-full text-xs font-medium text-green-600 bg-green-100">
                          Active
                        </span>
                      </td>
                      <td className="py-4 px-4">
                        <button className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">
                          <MoreVertical className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                    <tr className="border-b border-gray-100 dark:border-gray-700">
                      <td className="py-4 px-4 text-gray-900 dark:text-white">Dr. Michael Johnson</td>
                      <td className="py-4 px-4 text-gray-600 dark:text-gray-400">Licensed Marriage & Family Therapist</td>
                      <td className="py-4 px-4">
                        <div className="flex flex-wrap gap-1">
                          <span className="px-2 py-1 bg-purple-100 text-purple-700 text-xs rounded-full">Couples Therapy</span>
                          <span className="px-2 py-1 bg-purple-100 text-purple-700 text-xs rounded-full">Family Therapy</span>
                        </div>
                      </td>
                      <td className="py-4 px-4 text-gray-600 dark:text-gray-400">Los Angeles, CA</td>
                      <td className="py-4 px-4 text-gray-600 dark:text-gray-400">4.8/5</td>
                      <td className="py-4 px-4">
                        <span className="px-2 py-1 rounded-full text-xs font-medium text-green-600 bg-green-100">
                          Active
                        </span>
                      </td>
                      <td className="py-4 px-4">
                        <button className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">
                          <MoreVertical className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
    </Layout>
  );
};

export default Admin;