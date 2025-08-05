import { connectDB } from '../config/mongodb';
import { Mood, IMood } from '../models/Mood';

export interface MoodEntry {
  id?: string;
  userId: string;
  mood: number;
  notes?: string;
  activities: string[];
  date: Date;
  createdAt: Date;
}

export const moodService = {
  async addMoodEntry(
    userId: string, 
    mood: number, 
    notes?: string, 
    activities: string[] = [],
    date?: Date
  ) {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('Authentication required');
      }
      
      const moodData = {
        userId,
        mood,
        notes,
        activities,
        date: date || new Date()
      };
      
      const response = await fetch('http://localhost:3001/api/moods', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ data: moodData })
      });
      
      if (!response.ok) {
        throw new Error('Failed to add mood entry');
      }
      
      const savedEntry = await response.json();
      
      return {
        id: savedEntry._id,
        userId: savedEntry.userId,
        mood: savedEntry.mood,
        notes: savedEntry.notes,
        activities: savedEntry.activities,
        date: new Date(savedEntry.date),
        createdAt: new Date(savedEntry.createdAt)
      };
    } catch (error) {
      console.error('Error adding mood entry:', error);
      throw error;
    }
  },

  async getMoodEntries(userId: string, limit?: number): Promise<MoodEntry[]> {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('Authentication required');
      }
      
      const response = await fetch('http://localhost:3001/api/moods', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          query: { userId },
          sort: { date: -1 },
          limit: limit || 0
        })
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch mood entries');
      }
      
      const moods = await response.json();
      
      return moods.map(mood => ({
        id: mood._id,
        userId: mood.userId,
        mood: mood.mood,
        notes: mood.notes,
        activities: mood.activities,
        date: new Date(mood.date),
        createdAt: new Date(mood.createdAt)
      }));
    } catch (error) {
      console.error('Error getting mood entries:', error);
      throw error;
    }
  },

  async getMoodStats(userId: string) {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('Authentication required');
      }
      
      const response = await fetch('http://localhost:3001/api/moods', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          query: { userId }
        })
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch mood entries for stats');
      }
      
      const moods = await response.json();
      
      if (moods.length === 0) {
        return {
          average: 0,
          total: 0,
          distribution: {}
        };
      }
      
      const total = moods.length;
      const sum = moods.reduce((acc, mood) => acc + mood.mood, 0);
      const average = sum / total;
      
      const distribution = moods.reduce((acc, mood) => {
        acc[mood.mood] = (acc[mood.mood] || 0) + 1;
        return acc;
      }, {} as Record<number, number>);
      
      return {
        average: Math.round(average * 10) / 10,
        total,
        distribution
      };
    } catch (error) {
      console.error('Error getting mood stats:', error);
      throw error;
    }
  },

  async updateMoodEntry(entryId: string, updates: Partial<Pick<MoodEntry, 'mood' | 'notes' | 'activities'>>) {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('Authentication required');
      }
      
      const response = await fetch(`http://localhost:3001/api/moods/${entryId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(updates)
      });
      
      if (!response.ok) {
        throw new Error('Failed to update mood entry');
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error updating mood entry:', error);
      throw error;
    }
  },

  async deleteMoodEntry(entryId: string) {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('Authentication required');
      }
      
      const response = await fetch(`http://localhost:3001/api/moods/${entryId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (!response.ok) {
        throw new Error('Failed to delete mood entry');
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error deleting mood entry:', error);
      throw error;
    }
  }
};

export const getMoodHistory = async (userId: string) => {
  try {
    const token = localStorage.getItem('token');
    if (!token) {
      throw new Error('Authentication required');
    }
    
    const response = await fetch('http://localhost:3001/api/moods', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        query: { userId },
        sort: { date: -1 }
      })
    });
    
    if (!response.ok) {
      throw new Error('Failed to fetch mood history');
    }
    
    const moods = await response.json();
    
    return moods.map(mood => ({
      id: mood._id,
      userId: mood.userId,
      mood: mood.mood,
      notes: mood.notes,
      activities: mood.activities,
      date: new Date(mood.date),
      createdAt: new Date(mood.createdAt)
    }));
  } catch (error) {
    console.error('Error fetching mood history:', error);
    throw error;
  }
};