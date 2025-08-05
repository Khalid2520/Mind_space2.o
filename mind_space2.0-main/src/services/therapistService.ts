import { connectDB } from '../config/mongodb';
import { User, IUser } from '../models/User';

export interface Therapist {
  id: string;
  name: string;
  title: string;
  specialties: string[];
  location: string;
  rating: number;
  reviews: number;
  rate: string;
  avatar: string;
  bio: string;
  availability: string[];
  sessionTypes: string[];
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface Session {
  id?: string;
  userId: string;
  therapistId: string;
  date: string;
  time: string;
  type: 'video' | 'chat' | 'inperson';
  status: 'scheduled' | 'completed' | 'cancelled';
  notes?: string;
  rating?: number;
  createdAt: Date;
}

export const therapistService = {
  async getTherapists(): Promise<Therapist[]> {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('Authentication required');
      }
      
      const response = await fetch('http://localhost:3001/api/users', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          query: { role: 'therapist' },
          sort: { rating: -1 }
        })
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch therapists');
      }
      
      const therapists = await response.json();
      
      return therapists.map((therapist: any) => ({
        id: therapist._id,
        name: therapist.name,
        title: 'Licensed Therapist', // Default title
        specialties: ['General Therapy'], // Default specialties
        location: 'Online', // Default location
        rating: 4.5, // Default rating
        reviews: 10, // Default reviews
        rate: '$100/hour', // Default rate
        avatar: therapist.avatar,
        bio: 'Experienced therapist dedicated to helping clients achieve mental wellness.',
        availability: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
        sessionTypes: ['video', 'chat'],
        isActive: true,
        createdAt: new Date(therapist.createdAt),
        updatedAt: new Date(therapist.updatedAt)
      }));
    } catch (error) {
      console.error('Error getting therapists:', error);
      throw error;
    }
  },

  async getTherapistById(therapistId: string): Promise<Therapist | null> {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('Authentication required');
      }
      
      const response = await fetch(`http://localhost:3001/api/users/${therapistId}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.status === 404) {
        return null;
      }
      
      if (!response.ok) {
        throw new Error('Failed to fetch therapist');
      }
      
      const therapist = await response.json();
      
      if (!therapist || therapist.role !== 'therapist') return null;
      
      return {
        id: therapist._id,
        name: therapist.name,
        title: 'Licensed Therapist',
        specialties: ['General Therapy'],
        location: 'Online',
        rating: 4.5,
        reviews: 10,
        rate: '$100/hour',
        avatar: therapist.avatar,
        bio: 'Experienced therapist dedicated to helping clients achieve mental wellness.',
        availability: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
        sessionTypes: ['video', 'chat'],
        isActive: true,
        createdAt: new Date(therapist.createdAt),
        updatedAt: new Date(therapist.updatedAt)
      };
    } catch (error) {
      console.error('Error getting therapist:', error);
      throw error;
    }
  },

  async bookSession(
    userId: string,
    therapistId: string,
    date: string,
    time: string,
    type: 'video' | 'chat' | 'inperson',
    notes?: string
  ): Promise<Session> {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('Authentication required');
      }
      
      const sessionData = {
        userId,
        therapistId,
        date,
        time,
        type,
        status: 'scheduled',
        notes,
        createdAt: new Date()
      };
      
      const response = await fetch('http://localhost:3001/api/sessions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ data: sessionData })
      });
      
      if (!response.ok) {
        throw new Error('Failed to book session');
      }
      
      const session = await response.json();
      
      return {
        id: session._id,
        userId: session.userId,
        therapistId: session.therapistId,
        date: session.date,
        time: session.time,
        type: session.type,
        status: session.status,
        notes: session.notes,
        createdAt: new Date(session.createdAt)
      };
    } catch (error) {
      console.error('Error booking session:', error);
      throw error;
    }
  },

  async addTherapist(therapistData: Omit<Therapist, 'id'>): Promise<Therapist> {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('Authentication required');
      }
      
      const userData = {
        name: therapistData.name,
        email: `${therapistData.name.toLowerCase().replace(/\s+/g, '.')}@therapy.com`,
        password: 'defaultpassword', // This should be changed by the therapist
        role: 'therapist',
        avatar: therapistData.avatar
      };
      
      const response = await fetch('http://localhost:3001/api/users', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ data: userData })
      });
      
      if (!response.ok) {
        throw new Error('Failed to add therapist');
      }
      
      const savedTherapist = await response.json();
      
      return {
        id: savedTherapist._id,
        name: savedTherapist.name,
        title: therapistData.title,
        specialties: therapistData.specialties,
        location: therapistData.location,
        rating: therapistData.rating,
        reviews: therapistData.reviews,
        rate: therapistData.rate,
        avatar: savedTherapist.avatar,
        bio: therapistData.bio,
        availability: therapistData.availability,
        sessionTypes: therapistData.sessionTypes,
        isActive: therapistData.isActive,
        createdAt: new Date(savedTherapist.createdAt),
        updatedAt: new Date(savedTherapist.updatedAt)
      };
    } catch (error) {
      console.error('Error adding therapist:', error);
      throw error;
    }
  },

  async updateTherapist(therapistId: string, updates: Partial<Therapist>): Promise<Therapist | null> {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('Authentication required');
      }
      
      const response = await fetch(`http://localhost:3001/api/users/${therapistId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ data: updates })
      });
      
      if (response.status === 404) {
        return null;
      }
      
      if (!response.ok) {
        throw new Error('Failed to update therapist');
      }
      
      const therapist = await response.json();
      
      return {
        id: therapist._id,
        name: therapist.name,
        title: updates.title || therapist.title || '',
        specialties: updates.specialties || therapist.specialties || [],
        location: updates.location || therapist.location || '',
        rating: updates.rating || therapist.rating || 0,
        reviews: updates.reviews || therapist.reviews || 0,
        rate: updates.rate || therapist.rate || '',
        avatar: therapist.avatar,
        bio: updates.bio || therapist.bio || '',
        availability: updates.availability || therapist.availability || [],
        sessionTypes: updates.sessionTypes || therapist.sessionTypes || [],
        isActive: updates.isActive !== undefined ? updates.isActive : (therapist.isActive || true),
        createdAt: new Date(therapist.createdAt),
        updatedAt: new Date(therapist.updatedAt)
      };
    } catch (error) {
      console.error('Error updating therapist:', error);
      throw error;
    }
  },

  async deleteTherapist(therapistId: string): Promise<boolean> {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('Authentication required');
      }
      
      const response = await fetch(`http://localhost:3001/api/users/${therapistId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.status === 404) {
        return false;
      }
      
      if (!response.ok) {
        throw new Error('Failed to delete therapist');
      }
      
      return true;
    } catch (error) {
      console.error('Error deleting therapist:', error);
      throw error;
    }
  },

  async getUserSessions(userId: string): Promise<Session[]> {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('Authentication required');
      }
      
      const response = await fetch(`http://localhost:3001/api/sessions/user/${userId}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (!response.ok) {
        throw new Error('Failed to get user sessions');
      }
      
      const sessions = await response.json();
      
      return sessions.map((session: any) => ({
        id: session._id,
        userId: session.userId,
        therapistId: session.therapistId,
        date: session.date,
        time: session.time,
        type: session.type,
        status: session.status,
        notes: session.notes,
        createdAt: new Date(session.createdAt)
      }));
    } catch (error) {
      console.error('Error getting user sessions:', error);
      throw error;
    }
  }
};