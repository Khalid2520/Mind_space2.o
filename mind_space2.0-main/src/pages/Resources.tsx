import React, { useState } from 'react';
import { resourceService, Resource } from '../services/resourceService';
import { Search, BookOpen, Video, Headphones, FileText, ExternalLink, Clock, User, Plus, X, Upload, File } from 'lucide-react';

import Layout from '../components/Layout';

const Resources = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [resources, setResources] = useState<Resource[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<{[key: string]: File}>({});
  const [uploadProgress, setUploadProgress] = useState<{[key: string]: number}>({});
  const [newResource, setNewResource] = useState({
    title: '',
    description: '',
    type: 'article' as 'article' | 'video' | 'exercise' | 'meditation',
    author: '',
    url: '',
    content: '',
    tags: '',
    publishedAt: new Date(),
    isPublished: true
  });

  const categories = [
    { id: 'all', name: 'All Resources', count: 24 },
    { id: 'article', name: 'Articles', count: 12 },
    { id: 'video', name: 'Videos', count: 6 },
    { id: 'exercise', name: 'Exercises', count: 4 },
    { id: 'meditation', name: 'Meditations', count: 2 }
  ];

  const loadResources = async () => {
    try {
      const resourceData = await resourceService.getResources();
      setResources(resourceData);
    } catch (error) {
      console.error('Error loading resources:', error);
    } finally {
      setIsLoading(false);
    }
  };

  React.useEffect(() => {
    loadResources();
  }, []);

  const filteredResources = resources.filter(resource => {
    const matchesSearch = resource.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         resource.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         resource.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesCategory = selectedCategory === 'all' || resource.type === selectedCategory;
    
    return matchesSearch && matchesCategory;
  });

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'article': return <BookOpen className="h-4 w-4" />;
      case 'video': return <Video className="h-4 w-4" />;
      case 'exercise': return <FileText className="h-4 w-4" />;
      case 'meditation': return <Headphones className="h-4 w-4" />;
      default: return <BookOpen className="h-4 w-4" />;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'article': return 'text-blue-600 bg-blue-100';
      case 'video': return 'text-red-600 bg-red-100';
      case 'exercise': return 'text-purple-600 bg-purple-100';
      case 'meditation': return 'text-green-600 bg-green-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const handleAddResource = async (e: React.FormEvent) => {
    e.preventDefault();
    
    setIsSubmitting(true);
    
    try {
      let resourceUrl = newResource.url || 'https://example.com/resource';
      let resourceContent = newResource.content || '';
      
      // Upload resource file if provided
      if (uploadedFiles.resource) {
        // Convert file to base64 for storage
        const reader = new FileReader();
        resourceUrl = await new Promise<string>((resolve) => {
          reader.onload = () => {
            resolve(reader.result as string);
          };
          reader.readAsDataURL(uploadedFiles.resource);
        });
      }
      
      // Auto-detect file type based on extension
      const fileExtension = uploadedFiles.resource?.name.split('.').pop()?.toLowerCase();
      let detectedType = 'article';
      if (['mp4', 'avi', 'mov'].includes(fileExtension || '')) detectedType = 'video';
      if (['mp3', 'wav', 'ogg'].includes(fileExtension || '')) detectedType = 'meditation';
      if (['pdf', 'doc', 'docx'].includes(fileExtension || '')) detectedType = 'exercise';
      
      // Parse tags string into array
      const tagsArray = newResource.tags ? 
        newResource.tags.split(',').map(tag => tag.trim()) : [];
      
      const resourceData = {
        title: newResource.title || uploadedFiles.resource?.name || 'New Resource',
        description: newResource.description || 'User uploaded resource',
        type: (newResource.type || detectedType) as 'article' | 'video' | 'exercise' | 'meditation',
        author: newResource.author || 'User Upload',
        url: resourceUrl,
        content: resourceContent,
        tags: tagsArray,
        publishedAt: new Date(),
        isPublished: true
      };
      
      await resourceService.addResource(resourceData);
      await loadResources();
      setShowAddForm(false);
      setUploadedFiles({});
      setUploadProgress({});
      setNewResource({
        title: '',
        description: '',
        type: 'article',
        author: '',
        url: '',
        content: '',
        tags: '',
        publishedAt: new Date(),
        isPublished: true
      });
      alert('Resource added successfully!');
    } catch (error) {
      console.error('Error adding resource:', error);
      alert('Error adding resource. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFileUpload = (type: 'image' | 'resource', file: File) => {
    setUploadedFiles(prev => ({ ...prev, [type]: file }));
    
    // Auto-fill URL field for resource files
    if (type === 'resource') {
      setNewResource(prev => ({ ...prev, url: `Uploaded: ${file.name}` }));
    }
    
    // Auto-fill image field for image files
    if (type === 'image') {
      setNewResource(prev => ({ ...prev, image: `Uploaded: ${file.name}` }));
    }
  };

  const removeUploadedFile = (type: 'image' | 'resource') => {
    setUploadedFiles(prev => {
      const newFiles = { ...prev };
      delete newFiles[type];
      return newFiles;
    });
    
    if (type === 'resource') {
      setNewResource(prev => ({ ...prev, url: '' }));
    }
    
    if (type === 'image') {
      setNewResource(prev => ({ ...prev, image: '' }));
    }
  };

  const handleResourceAccess = (resource: Resource) => {
    if (resource.url && resource.url.startsWith('data:')) {
      // For base64 files, create a blob and open it
      try {
        const byteCharacters = atob(resource.url.split(',')[1]);
        const byteNumbers = new Array(byteCharacters.length);
        for (let i = 0; i < byteCharacters.length; i++) {
          byteNumbers[i] = byteCharacters.charCodeAt(i);
        }
        const byteArray = new Uint8Array(byteNumbers);
        
        // Determine MIME type from data URL
        const mimeType = resource.url.split(',')[0].split(':')[1].split(';')[0];
        const blob = new Blob([byteArray], { type: mimeType });
        const blobUrl = URL.createObjectURL(blob);
        
        // Open in new window
        const newWindow = window.open(blobUrl, '_blank');
        if (!newWindow) {
          // Fallback: trigger download if popup blocked
          const link = document.createElement('a');
          link.href = blobUrl;
          link.download = resource.title;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
        }
        
        // Clean up the blob URL after a delay
        setTimeout(() => URL.revokeObjectURL(blobUrl), 10000);
      } catch (error) {
        console.error('Error opening file:', error);
        alert('Unable to open file. The file may be corrupted.');
      }
    } else if (resource.url) {
      // For external URLs, open directly
      window.open(resource.url, '_blank');
    } else {
      // Handle case where no URL is available
      alert('No URL available for this resource.');
    }
  };

  return (
    <Layout>
    <div className="space-y-8 pt-4">
      {/* Header Section with proper spacing */}
      <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Mental Health Resources</h1>
            <p className="text-gray-600 dark:text-gray-400 mt-2">
              Access curated articles, videos, and tools to support your mental health journey.
            </p>
          </div>
          <button
            onClick={() => setShowAddForm(true)}
            className="flex items-center justify-center space-x-2 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap"
          >
            <Plus className="h-4 w-4" />
            <span>Add Resource</span>
          </button>
        </div>
      </div>

      {/* Add Resource Form */}
      {showAddForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                  Upload Resource
                </h2>
                <button
                  onClick={() => setShowAddForm(false)}
                  className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>
              
              <form onSubmit={handleAddResource} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Title
                  </label>
                  <input
                    type="text"
                    value={newResource.title}
                    onChange={(e) => setNewResource(prev => ({ ...prev, title: e.target.value }))}
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Description
                  </label>
                  <textarea
                    value={newResource.description}
                    onChange={(e) => setNewResource(prev => ({ ...prev, description: e.target.value }))}
                    rows={3}
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                  />
                </div>
                
                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Content (Optional)
                    </label>
                    <textarea
                      value={newResource.content}
                      onChange={(e) => setNewResource(prev => ({ ...prev, content: e.target.value }))}
                      placeholder="Enter content for the resource"
                      rows={3}
                      className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Tags (comma separated)
                    </label>
                    <input
                      type="text"
                      value={newResource.tags}
                      onChange={(e) => setNewResource(prev => ({ ...prev, tags: e.target.value }))}
                      placeholder="e.g., anxiety, depression, mindfulness"
                      className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Resource Type
                  </label>
                  <select
                    value={newResource.type}
                    onChange={(e) => setNewResource(prev => ({ ...prev, type: e.target.value as 'article' | 'video' | 'exercise' | 'meditation' }))}
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="article">Article</option>
                    <option value="video">Video</option>
                    <option value="exercise">Exercise</option>
                    <option value="meditation">Meditation</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Author
                  </label>
                  <input
                    type="text"
                    value={newResource.author}
                    onChange={(e) => setNewResource(prev => ({ ...prev, author: e.target.value }))}
                    placeholder="Enter author name"
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Upload File (Optional)
                  </label>
                    {!uploadedFiles.resource ? (
                      <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-8">
                        <input
                          type="file"
                          id="resource-file"
                          accept="*"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) handleFileUpload('resource', file);
                          }}
                          className="hidden"
                        />
                        <label
                          htmlFor="resource-file"
                          className="flex flex-col items-center cursor-pointer"
                        >
                          <Upload className="h-8 w-8 text-gray-400 mb-2" />
                          <span className="text-sm text-gray-600 dark:text-gray-400">
                            Click to upload a file (optional)
                          </span>
                        </label>
                      </div>
                    ) : (
                      <div className="flex items-center justify-between p-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
                        <div className="flex items-center space-x-2">
                          <File className="h-4 w-4 text-green-600" />
                          <span className="text-sm text-green-700 dark:text-green-300">
                            {uploadedFiles.resource.name}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeUploadedFile('resource')}
                          className="text-red-600 hover:text-red-700"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    )}
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Resource URL (if not uploading file)
                  </label>
                  <input
                    type="url"
                    value={newResource.url}
                    onChange={(e) => setNewResource(prev => ({ ...prev, url: e.target.value }))}
                    placeholder="https://example.com/resource"
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                
                <div className="flex space-x-3 pt-4">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="flex-1 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-medium"
                  >
                    {isSubmitting ? 'Adding...' : 'Add Resource'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Search and Filters */}
      <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm">
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search resources..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-2 mt-4">
          {categories.map(category => (
            <button
              key={category.id}
              onClick={() => setSelectedCategory(category.id)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                selectedCategory === category.id
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600'
              }`}
            >
              {category.name} ({category.count})
            </button>
          ))}
        </div>
      </div>

      {/* Results */}
      <div className="text-sm text-gray-600 dark:text-gray-400">
        Showing {filteredResources.length} of {resources.length} resources
      </div>

      {/* Resource Grid */}
      {isLoading ? (
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading resources...</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredResources.map(resource => (
            <div key={resource.id} className="bg-white dark:bg-gray-800 rounded-xl shadow-sm hover:shadow-md transition-shadow overflow-hidden">
              <div className="relative">
                <img
                  src="https://images.pexels.com/photos/5327656/pexels-photo-5327656.jpeg?auto=compress&cs=tinysrgb&w=400"
                  alt={resource.title}
                  className="w-full h-48 object-cover"
                />
                <div className={`absolute top-4 left-4 px-2 py-1 rounded-full text-xs font-medium flex items-center space-x-1 ${getTypeColor(resource.type)}`}>
                  {getTypeIcon(resource.type)}
                  <span className="capitalize">{resource.type}</span>
                </div>
              </div>
              
              <div className="p-6">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                  {resource.title}
                </h3>
                <p className="text-gray-600 dark:text-gray-400 text-sm mb-4 line-clamp-2">
                  {resource.description}
                </p>
                
                <div className="flex items-center justify-between text-sm text-gray-500 dark:text-gray-400 mb-4">
                  <div className="flex items-center space-x-1">
                    <User className="h-4 w-4" />
                    <span>{resource.author}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Clock className="h-4 w-4" />
                    <span>5 min read</span>
                  </div>
                </div>
                
                <div className="flex flex-wrap gap-1 mb-4">
                  {resource.tags.map(tag => (
                    <span
                      key={tag}
                      className="px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 text-xs rounded-full"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
                
                <button 
                  onClick={() => handleResourceAccess(resource)}
                  className="w-full flex items-center justify-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                >
                  <span>
                    {resource.url && resource.url.startsWith('data:') ? 'Open File' : 'Open Resource'}
                  </span>
                  <ExternalLink className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {filteredResources.length === 0 && (
        <div className="text-center py-12">
          <div className="text-gray-400 mb-4">
            <BookOpen className="h-12 w-12 mx-auto" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
            No resources found
          </h3>
          <p className="text-gray-600 dark:text-gray-400">
            Try adjusting your search terms or category filters.
          </p>
        </div>
      )}

      {/* Featured Section */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl p-8 text-white">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">Crisis Support</h2>
          <p className="mb-6 opacity-90">
            If you're experiencing a mental health crisis, help is available 24/7.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a
              href="tel:988"
              className="bg-white text-blue-600 px-6 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors"
            >
              Call 988 - Suicide & Crisis Lifeline
            </a>
            <a
              href="sms:741741"
              className="border border-white text-white px-6 py-3 rounded-lg font-semibold hover:bg-white hover:text-blue-600 transition-colors"
            >
              Text HOME to 741741
            </a>
          </div>
        </div>
      </div>
    </div>
    </Layout>
  );
};

export default Resources;