import { connectDB } from '../config/mongodb';
import { Journal, IJournal } from '../models/Journal';

export interface JournalEntry {
  id?: string;
  userId: string;
  title: string;
  content: string;
  mood: number;
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
}

export const journalService = {
  async addJournalEntry(
    userId: string, 
    title: string, 
    content: string, 
    mood: number = 5,
    tags: string[] = []
  ): Promise<JournalEntry> {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('Authentication required');
      }
      
      const journalData = {
        userId,
        title,
        content,
        mood,
        tags
      };
      
      const response = await fetch('http://localhost:3001/api/journals', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ data: journalData })
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to add journal entry');
      }
      
      const savedEntry = await response.json();
      
      return {
        id: savedEntry._id,
        userId: savedEntry.userId,
        title: savedEntry.title,
        content: savedEntry.content,
        mood: savedEntry.mood,
        tags: savedEntry.tags || [],
        createdAt: new Date(savedEntry.createdAt),
        updatedAt: new Date(savedEntry.updatedAt)
      };
    } catch (error) {
      console.error('Error adding journal entry:', error);
      throw error;
    }
  },

  async getJournalEntries(userId: string): Promise<JournalEntry[]> {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('Authentication required');
      }
      
      const response = await fetch('http://localhost:3001/api/journals', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ query: { userId } })
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch journal entries');
      }
      
      const journals = await response.json();
      
      return journals.map((journal: any) => ({
        id: journal._id,
        userId: journal.userId,
        title: journal.title,
        content: journal.content,
        mood: journal.mood,
        tags: journal.tags || [],
        createdAt: new Date(journal.createdAt),
        updatedAt: new Date(journal.updatedAt)
      }));
    } catch (error) {
      console.error('Error getting journal entries:', error);
      throw error;
    }
  },

  async updateJournalEntry(
    entryId: string, 
    updates: Partial<Pick<JournalEntry, 'title' | 'content' | 'mood' | 'tags'>>
  ): Promise<void> {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('Authentication required');
      }
      
      const response = await fetch(`http://localhost:3001/api/journals/${entryId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ 
          data: {
            ...updates,
            updatedAt: new Date()
          }
        })
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to update journal entry');
      }
    } catch (error) {
      console.error('Error updating journal entry:', error);
      throw error;
    }
  },

  async deleteJournalEntry(entryId: string): Promise<void> {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('Authentication required');
      }
      
      const response = await fetch(`http://localhost:3001/api/journals/${entryId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to delete journal entry');
      }
    } catch (error) {
      console.error('Error deleting journal entry:', error);
      throw error;
    }
  },

  async getJournalEntryById(entryId: string): Promise<JournalEntry | null> {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('Authentication required');
      }
      
      const response = await fetch(`http://localhost:3001/api/journals/${entryId}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (!response.ok) {
        if (response.status === 404) {
          return null;
        }
        throw new Error('Failed to fetch journal entry');
      }
      
      const journal = await response.json();
      
      if (!journal) return null;
      
      return {
        id: journal._id,
        userId: journal.userId,
        title: journal.title,
        content: journal.content,
        mood: journal.mood,
        tags: journal.tags || [],
        createdAt: new Date(journal.createdAt),
        updatedAt: new Date(journal.updatedAt)
      };
    } catch (error) {
      console.error('Error getting journal entry by ID:', error);
      throw error;
    }
  }
};