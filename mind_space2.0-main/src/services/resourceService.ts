import { connectDB } from '../config/mongodb';
import { Resource, IResource } from '../models/Resource';

export interface Resource {
  id?: string;
  title: string;
  description: string;
  type: 'article' | 'video' | 'exercise' | 'meditation';
  url?: string;
  content?: string;
  tags: string[];
  author: string;
  publishedAt: Date;
  isPublished: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export const resourceService = {
  async getResources(): Promise<Resource[]> {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('Authentication required');
      }
      
      const response = await fetch('http://localhost:3001/api/resources', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          query: { isPublished: true },
          sort: { publishedAt: -1 }
        })
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch resources');
      }
      
      const resources = await response.json();
      
      return resources.map(resource => ({
        id: resource._id,
        title: resource.title,
        description: resource.description,
        type: resource.type,
        url: resource.url,
        content: resource.content,
        tags: resource.tags,
        author: resource.author,
        publishedAt: new Date(resource.publishedAt),
        isPublished: resource.isPublished,
        createdAt: new Date(resource.createdAt),
        updatedAt: new Date(resource.updatedAt)
      }));
    } catch (error) {
      console.error('Error getting resources:', error);
      throw error;
    }
  },

  async getResourcesByType(type: string): Promise<Resource[]> {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('Authentication required');
      }
      
      const response = await fetch('http://localhost:3001/api/resources', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          query: { 
            type: type as 'article' | 'video' | 'exercise' | 'meditation',
            isPublished: true 
          },
          sort: { publishedAt: -1 }
        })
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch resources by type');
      }
      
      const resources = await response.json();
      
      return resources.map(resource => ({
        id: resource._id,
        title: resource.title,
        description: resource.description,
        type: resource.type,
        url: resource.url,
        content: resource.content,
        tags: resource.tags,
        author: resource.author,
        publishedAt: new Date(resource.publishedAt),
        isPublished: resource.isPublished,
        createdAt: new Date(resource.createdAt),
        updatedAt: new Date(resource.updatedAt)
      }));
    } catch (error) {
      console.error('Error getting resources by type:', error);
      throw error;
    }
  },

  async getResourcesByTag(tag: string): Promise<Resource[]> {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('Authentication required');
      }
      
      const response = await fetch('http://localhost:3001/api/resources', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          query: { 
            tags: { $in: [tag] },
            isPublished: true 
          },
          sort: { publishedAt: -1 }
        })
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch resources by tag');
      }
      
      const resources = await response.json();
      
      return resources.map(resource => ({
        id: resource._id,
        title: resource.title,
        description: resource.description,
        type: resource.type,
        url: resource.url,
        content: resource.content,
        tags: resource.tags,
        author: resource.author,
        publishedAt: new Date(resource.publishedAt),
        isPublished: resource.isPublished,
        createdAt: new Date(resource.createdAt),
        updatedAt: new Date(resource.updatedAt)
      }));
    } catch (error) {
      console.error('Error getting resources by tag:', error);
      throw error;
    }
  },

  async searchResources(query: string): Promise<Resource[]> {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('Authentication required');
      }
      
      const response = await fetch('http://localhost:3001/api/resources', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          query: {
            $text: { $search: query },
            isPublished: true
          },
          sort: { score: { $meta: 'textScore' } }
        })
      });
      
      if (!response.ok) {
        throw new Error('Failed to search resources');
      }
      
      const resources = await response.json();
      
      return resources.map(resource => ({
        id: resource._id,
        title: resource.title,
        description: resource.description,
        type: resource.type,
        url: resource.url,
        content: resource.content,
        tags: resource.tags,
        author: resource.author,
        publishedAt: new Date(resource.publishedAt),
        isPublished: resource.isPublished,
        createdAt: new Date(resource.createdAt),
        updatedAt: new Date(resource.updatedAt)
      }));
    } catch (error) {
      console.error('Error searching resources:', error);
      throw error;
    }
  },

  async addResource(resource: Omit<Resource, 'id' | 'createdAt' | 'updatedAt'>): Promise<Resource> {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('Authentication required');
      }
      
      const resourceData = {
        title: resource.title,
        description: resource.description,
        type: resource.type,
        url: resource.url,
        content: resource.content,
        tags: resource.tags,
        author: resource.author,
        publishedAt: resource.publishedAt,
        isPublished: resource.isPublished
      };
      
      const response = await fetch('http://localhost:3001/api/resources', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ data: resourceData })
      });
      
      if (!response.ok) {
        throw new Error('Failed to add resource');
      }
      
      const savedResource = await response.json();
      
      return {
        id: savedResource._id,
        title: savedResource.title,
        description: savedResource.description,
        type: savedResource.type,
        url: savedResource.url,
        content: savedResource.content,
        tags: savedResource.tags,
        author: savedResource.author,
        publishedAt: new Date(savedResource.publishedAt),
        isPublished: savedResource.isPublished,
        createdAt: new Date(savedResource.createdAt),
        updatedAt: new Date(savedResource.updatedAt)
      };
    } catch (error) {
      console.error('Error adding resource:', error);
      throw error;
    }
  },

  async updateResource(
    resourceId: string, 
    updates: Partial<Omit<Resource, 'id' | 'createdAt' | 'updatedAt'>>
  ): Promise<void> {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('Authentication required');
      }
      
      const response = await fetch(`http://localhost:3001/api/resources/${resourceId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          ...updates,
          updatedAt: new Date()
        })
      });
      
      if (!response.ok) {
        throw new Error('Failed to update resource');
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error updating resource:', error);
      throw error;
    }
  },

  async deleteResource(resourceId: string): Promise<void> {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('Authentication required');
      }
      
      const response = await fetch(`http://localhost:3001/api/resources/${resourceId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (!response.ok) {
        throw new Error('Failed to delete resource');
      }
      
      return await response.json();
    } catch (error) {
      console.error('Error deleting resource:', error);
      throw error;
    }
  },

  async getResourceById(resourceId: string): Promise<Resource | null> {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('Authentication required');
      }
      
      const response = await fetch(`http://localhost:3001/api/resources/${resourceId}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.status === 404) {
        return null;
      }
      
      if (!response.ok) {
        throw new Error('Failed to fetch resource by ID');
      }
      
      const resource = await response.json();
      
      if (!resource) return null;
      
      return {
        id: resource._id,
        title: resource.title,
        description: resource.description,
        type: resource.type,
        url: resource.url,
        content: resource.content,
        tags: resource.tags,
        author: resource.author,
        publishedAt: new Date(resource.publishedAt),
        isPublished: resource.isPublished,
        createdAt: new Date(resource.createdAt),
        updatedAt: new Date(resource.updatedAt)
      };
    } catch (error) {
      console.error('Error getting resource by ID:', error);
      throw error;
    }
  }
};