import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { journalService, JournalEntry } from '../services/journalService';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import { Plus, Search, Tag, Lock, Calendar, BookOpen } from 'lucide-react';
import { format } from 'date-fns';

import Layout from '../components/Layout';

const Journal = () => {
  const { user } = useAuth();
  const [entries, setEntries] = useState<JournalEntry[]>([]);

  const [isWriting, setIsWriting] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [currentEntry, setCurrentEntry] = useState({
    title: '',
    content: '',
    tags: [] as string[]
  });
  const [searchTerm, setSearchTerm] = useState('');

  const emotionTags = [
    'happy', 'sad', 'anxious', 'calm', 'angry', 'grateful', 'hopeful', 
    'frustrated', 'excited', 'peaceful', 'overwhelmed', 'confident',
    'lonely', 'loved', 'scared', 'determined', 'confused', 'inspired'
  ];

  const handleSaveEntry = async () => {
    if (currentEntry.title && currentEntry.content) {
      setIsLoading(true);
      try {
        // Convert tags array to a mood number (5 is neutral) and pass tags
        const moodValue = 5; // Default neutral mood
        const newEntry = await journalService.addJournalEntry(
          user?.id || 'anonymous-user',
          currentEntry.title,
          currentEntry.content,
          moodValue,
          currentEntry.tags // Pass tags
        );
        setEntries([newEntry, ...entries]);
        setCurrentEntry({ title: '', content: '', tags: [] });
        setIsWriting(false);
      } catch (error) {
        console.error('Error saving journal entry:', error);
        alert('Error saving journal entry. Please try again.');
      } finally {
        setIsLoading(false);
      }
    }
  };

  const loadJournalEntries = async () => {
    // Load all journal entries for everyone to see
    
    try {
      const journalEntries = await journalService.getJournalEntries('all-users');
      setEntries(journalEntries);
    } catch (error) {
      console.error('Error loading journal entries:', error);
    }
  };

  React.useEffect(() => {
    loadJournalEntries();
  }, []);

  const filteredEntries = entries.filter(entry => 
    entry.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    entry.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (entry.tags && entry.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase())))
  );

  const toggleEmotion = (emotion: string) => {
    setCurrentEntry(prev => ({
      ...prev,
      tags: prev.tags.includes(emotion)
        ? prev.tags.filter(e => e !== emotion)
        : [...prev.tags, emotion]
    }));
  };

  const modules = {
    toolbar: [
      [{ 'header': [1, 2, 3, false] }],
      ['bold', 'italic', 'underline', 'strike'],
      [{ 'list': 'ordered'}, { 'list': 'bullet' }],
      ['blockquote', 'code-block'],
      ['link'],
      ['clean']
    ],
  };

  return (
    <Layout>
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Journal</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            Capture your thoughts and emotions in a safe, encrypted space.
          </p>
        </div>
        <button
          onClick={() => setIsWriting(true)}
          className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Plus className="h-4 w-4" />
          <span>New Entry</span>
        </button>
      </div>

      {/* Writing Interface */}
      {isWriting && (
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
              New Journal Entry
            </h2>
            <div className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400">
              <Lock className="h-4 w-4" />
              <span>Encrypted</span>
            </div>
          </div>

          <div className="space-y-4">
            <input
              type="text"
              placeholder="Entry title..."
              value={currentEntry.title}
              onChange={(e) => setCurrentEntry(prev => ({ ...prev, title: e.target.value }))}
              className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-lg font-medium focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />

            <div className="h-64">
              <ReactQuill
                theme="snow"
                value={currentEntry.content}
                onChange={(content) => setCurrentEntry(prev => ({ ...prev, content }))}
                modules={modules}
                placeholder="Write your thoughts here..."
                className="h-full"
              />
            </div>

            <div className="pt-4">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Tag your emotions:
              </label>
              <div className="flex flex-wrap gap-2">
                {emotionTags.map(emotion => (
                  <button
                    key={emotion}
                    onClick={() => toggleEmotion(emotion)}
                    className={`px-3 py-1 rounded-full text-sm transition-colors ${
                      currentEntry.tags.includes(emotion)
                        ? 'bg-blue-100 text-blue-700 border border-blue-300'
                        : 'bg-gray-100 text-gray-700 border border-gray-300 hover:bg-gray-200'
                    } dark:bg-gray-700 dark:text-gray-300 dark:border-gray-600`}
                  >
                    {emotion}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex space-x-3 pt-4">
              <button
                onClick={handleSaveEntry}
                disabled={isLoading}
                className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? 'Saving...' : 'Save Entry'}
              </button>
              <button
                onClick={() => {
                  setIsWriting(false);
                  setCurrentEntry({ title: '', content: '', tags: [] });
                }}
                className="border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 px-6 py-2 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Search */}
      <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search entries..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
      </div>

      {/* Journal Entries */}
      <div className="space-y-6">
        {filteredEntries.length === 0 ? (
          <div className="text-center py-12">
            <BookOpen className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
              No entries found
            </h3>
            <p className="text-gray-600 dark:text-gray-400">
              {searchTerm ? 'Try adjusting your search terms.' : 'Start writing your first journal entry!'}
            </p>
          </div>
        ) : (
          filteredEntries.map(entry => (
            <div key={entry.id} className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                    {entry.title}
                  </h3>
                  <div className="flex items-center space-x-4 text-sm text-gray-600 dark:text-gray-400">
                    <div className="flex items-center space-x-1">
                      <Calendar className="h-4 w-4" />
                      <span>{format(new Date(entry.createdAt), 'MMM d, yyyy')}</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Lock className="h-4 w-4" />
                      <span>Encrypted</span>
                    </div>
                  </div>
                </div>
              </div>
              
              <div 
                className="prose dark:prose-invert max-w-none mb-4"
                dangerouslySetInnerHTML={{ __html: entry.content }}
              />
              
              {entry.tags && entry.tags.length > 0 && (
                <div className="flex items-center space-x-2">
                  <Tag className="h-4 w-4 text-gray-400" />
                  <div className="flex flex-wrap gap-1">
                    {entry.tags.map(tag => (
                      <span
                        key={tag}
                        className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded-full"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
    </Layout>
  );
};

export default Journal;