import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { moodService } from '../services/moodService';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { Download, Calendar, TrendingUp } from 'lucide-react';
import jsPDF from 'jspdf';

import Layout from '../components/Layout';

const MoodTracker = () => {
  const { user } = useAuth();
  const [selectedMood, setSelectedMood] = useState<number | null>(null);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [moodHistory, setMoodHistory] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const moods = [
    { value: 1, emoji: '😔', label: 'Very Sad', color: 'bg-red-500' },
    { value: 2, emoji: '😞', label: 'Sad', color: 'bg-orange-500' },
    { value: 3, emoji: '😐', label: 'Neutral', color: 'bg-yellow-500' },
    { value: 4, emoji: '😊', label: 'Happy', color: 'bg-green-500' },
    { value: 5, emoji: '😁', label: 'Very Happy', color: 'bg-blue-500' }
  ];

  const moodDistribution = [
    { mood: 'Very Sad', count: 2, color: '#EF4444' },
    { mood: 'Sad', count: 5, color: '#F97316' },
    { mood: 'Neutral', count: 8, color: '#EAB308' },
    { mood: 'Happy', count: 12, color: '#22C55E' },
    { mood: 'Very Happy', count: 6, color: '#3B82F6' }
  ];

  const handleMoodSubmit = async () => {
    if (selectedMood && user) {
      setIsLoading(true);
      try {
        await moodService.addMoodEntry(
          user.id,
          selectedMood,
          '',
          new Date(selectedDate)
        );
        const moodLabel = moods.find(m => m.value === selectedMood)?.label || 'Unknown';
        alert(`Mood "${moodLabel}" logged for ${selectedDate}`);
        loadMoodHistory();
        setSelectedMood(null);
      } catch (error) {
        console.error('Error saving mood:', error);
        alert('Error saving mood. Please try again.');
      } finally {
        setIsLoading(false);
      }
    }
  };

  const loadMoodHistory = async () => {
    if (!user) return;
    
    try {
      const moodEntries = await moodService.getMoodEntries(user.id, 30);
      const formattedMoods = moodEntries.map(mood => ({
        date: mood.createdAt.toISOString().split('T')[0],
        mood: mood.mood,
        note: mood.note
      }));
      setMoodHistory(formattedMoods);
    } catch (error) {
      console.error('Error loading mood history:', error);
    }
  };

  React.useEffect(() => {
    loadMoodHistory();
  }, [user]);

  const downloadPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(20);
    doc.text('Mood History Report', 20, 30);
    
    doc.setFontSize(12);
    let yPosition = 50;
    
    moodHistory.forEach((entry, index) => {
      const moodLabel = moods.find(m => m.value === entry.mood)?.label || 'Unknown';
      doc.text(`${entry.date}: ${moodLabel} - ${entry.note}`, 20, yPosition);
      yPosition += 10;
      
      if (yPosition > 280) {
        doc.addPage();
        yPosition = 30;
      }
    });
    
    doc.save('mood-history.pdf');
  };

  const averageMood = moodHistory.reduce((sum, entry) => sum + entry.mood, 0) / moodHistory.length;

  return (
    <Layout>
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Mood Tracker</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            Track your daily emotions and visualize patterns over time.
          </p>
        </div>
        <button
          onClick={downloadPDF}
          className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Download className="h-4 w-4" />
          <span>Download Report</span>
        </button>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm">
          <div className="flex items-center space-x-3">
            <TrendingUp className="h-8 w-8 text-green-500" />
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Average Mood</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {averageMood.toFixed(1)}/5
              </p>
            </div>
          </div>
        </div>
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm">
          <div className="flex items-center space-x-3">
            <Calendar className="h-8 w-8 text-blue-500" />
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Days Tracked</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {moodHistory.length}
              </p>
            </div>
          </div>
        </div>
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm">
          <div className="flex items-center space-x-3">
            <div className="text-2xl">😊</div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Most Common</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">Happy</p>
            </div>
          </div>
        </div>
      </div>

      {/* Log Today's Mood */}
      <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
          How are you feeling today?
        </h2>
        <div className="flex items-center space-x-4 mb-4">
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
          />
        </div>
        <div className="grid grid-cols-5 gap-4 mb-6">
          {moods.map((mood) => (
            <button
              key={mood.value}
              onClick={() => setSelectedMood(mood.value)}
              className={`p-4 rounded-xl border-2 transition-all ${
                selectedMood === mood.value
                  ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                  : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
              }`}
            >
              <div className="text-4xl mb-2">{mood.emoji}</div>
              <div className="text-sm font-medium text-gray-900 dark:text-white">
                {mood.label}
              </div>
            </button>
          ))}
        </div>
        {selectedMood && (
          <button
            onClick={handleMoodSubmit}
            disabled={isLoading}
            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? 'Saving...' : 'Log Mood'}
          </button>
        )}
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Mood Trend Chart */}
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
            Mood Trends (Last 10 Days)
          </h2>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={moodHistory}>
              <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
              <XAxis 
                dataKey="date" 
                tickFormatter={(date) => new Date(date).toLocaleDateString()}
                className="text-xs"
              />
              <YAxis domain={[1, 5]} className="text-xs" />
              <Tooltip 
                labelFormatter={(date) => new Date(date).toLocaleDateString()}
                formatter={(value, name) => [
                  `${value} - ${moods.find(m => m.value === value)?.label}`,
                  'Mood'
                ]}
              />
              <Line 
                type="monotone" 
                dataKey="mood" 
                stroke="#3B82F6" 
                strokeWidth={3}
                dot={{ fill: '#3B82F6', strokeWidth: 2, r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Mood Distribution */}
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
            Mood Distribution
          </h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={moodDistribution}>
              <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
              <XAxis dataKey="mood" className="text-xs" />
              <YAxis className="text-xs" />
              <Tooltip />
              <Bar dataKey="count" fill="#3B82F6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recent Entries */}
      <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
          Recent Mood Entries
        </h2>
        <div className="space-y-4">
          {moodHistory.slice(-5).reverse().map((entry, index) => {
            const mood = moods.find(m => m.value === entry.mood);
            return (
              <div key={index} className="flex items-center space-x-4 p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
                <div className="text-2xl">{mood?.emoji}</div>
                <div className="flex-1">
                  <div className="flex items-center space-x-2">
                    <span className="font-medium text-gray-900 dark:text-white">
                      {mood?.label}
                    </span>
                    <span className="text-sm text-gray-600 dark:text-gray-400">
                      {new Date(entry.date).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                    {entry.note}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
    </Layout>
  );
};

export default MoodTracker;