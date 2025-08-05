import React from 'react';
import { Link } from 'react-router-dom';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Heart, BookOpen, Users, MessageCircle, TrendingUp, Calendar } from 'lucide-react';

import Layout from '../components/Layout';

const Dashboard = () => {
  // Mock mood data
  const moodData = [
    { date: '2025-01-01', mood: 4 },
    { date: '2025-01-02', mood: 3 },
    { date: '2025-01-03', mood: 5 },
    { date: '2025-01-04', mood: 4 },
    { date: '2025-01-05', mood: 3 },
    { date: '2025-01-06', mood: 4 },
    { date: '2025-01-07', mood: 5 }
  ];

  const stats = [
    { icon: Heart, label: 'Days Tracked', value: '28', color: 'text-red-500' },
    { icon: BookOpen, label: 'Journal Entries', value: '15', color: 'text-blue-500' },
    { icon: Users, label: 'Sessions Booked', value: '3', color: 'text-green-500' },
    { icon: MessageCircle, label: 'Messages', value: '42', color: 'text-purple-500' }
  ];

  const recentActivities = [
    { type: 'mood', text: 'Logged mood: Happy', time: '2 hours ago' },
    { type: 'journal', text: 'Created new journal entry', time: '5 hours ago' },
    { type: 'session', text: 'Upcoming session with Dr. Smith', time: '1 day' },
    { type: 'chat', text: 'New message from Dr. Smith', time: '2 days ago' }
  ];

  const upcomingSessions = [
    {
      therapist: 'Dr. Emily Smith',
      date: '2025-01-25',
      time: '2:00 PM',
      type: 'Video Call'
    },
    {
      therapist: 'Dr. Michael Johnson',
      date: '2025-01-27',
      time: '10:00 AM',
      type: 'Chat Session'
    }
  ];

  return (
    <Layout>
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Dashboard</h1>
        <p className="text-gray-600 dark:text-gray-400 mt-2">
          Track your mental health journey and stay connected with your care team.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <div key={index} className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                  {stat.label}
                </p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
                  {stat.value}
                </p>
              </div>
              <stat.icon className={`h-8 w-8 ${stat.color}`} />
            </div>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Mood Chart */}
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
              Mood Trends
            </h2>
            <Link
              to="/mood"
              className="text-blue-600 hover:text-blue-700 text-sm font-medium"
            >
              View Details
            </Link>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={moodData}>
              <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
              <XAxis 
                dataKey="date" 
                tickFormatter={(date) => new Date(date).toLocaleDateString()}
                className="text-xs"
              />
              <YAxis domain={[1, 5]} className="text-xs" />
              <Tooltip 
                labelFormatter={(date) => new Date(date).toLocaleDateString()}
                formatter={(value) => [value, 'Mood']}
              />
              <Line 
                type="monotone" 
                dataKey="mood" 
                stroke="#3B82F6" 
                strokeWidth={3}
                dot={{ fill: '#3B82F6', strokeWidth: 2, r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Recent Activity */}
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
            Recent Activity
          </h2>
          <div className="space-y-4">
            {recentActivities.map((activity, index) => (
              <div key={index} className="flex items-start space-x-3">
                <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
                <div className="flex-1">
                  <p className="text-sm text-gray-900 dark:text-white">
                    {activity.text}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {activity.time}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Upcoming Sessions */}
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
              Upcoming Sessions
            </h2>
            <Link
              to="/therapists"
              className="text-blue-600 hover:text-blue-700 text-sm font-medium"
            >
              Book New
            </Link>
          </div>
          <div className="space-y-4">
            {upcomingSessions.map((session, index) => (
              <div key={index} className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-medium text-gray-900 dark:text-white">
                      {session.therapist}
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {session.type}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium text-gray-900 dark:text-white">
                      {new Date(session.date).toLocaleDateString()}
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {session.time}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
            Quick Actions
          </h2>
          <div className="grid grid-cols-2 gap-4">
            <Link
              to="/mood"
              className="flex flex-col items-center p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
            >
              <Heart className="h-8 w-8 text-red-500 mb-2" />
              <span className="text-sm font-medium text-gray-900 dark:text-white">
                Log Mood
              </span>
            </Link>
            <Link
              to="/journal"
              className="flex flex-col items-center p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
            >
              <BookOpen className="h-8 w-8 text-blue-500 mb-2" />
              <span className="text-sm font-medium text-gray-900 dark:text-white">
                Write Journal
              </span>
            </Link>
            <Link
              to="/therapists"
              className="flex flex-col items-center p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
            >
              <Calendar className="h-8 w-8 text-green-500 mb-2" />
              <span className="text-sm font-medium text-gray-900 dark:text-white">
                Book Session
              </span>
            </Link>
            <Link
              to="/chat"
              className="flex flex-col items-center p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
            >
              <MessageCircle className="h-8 w-8 text-purple-500 mb-2" />
              <span className="text-sm font-medium text-gray-900 dark:text-white">
                Send Message
              </span>
            </Link>
          </div>
        </div>
      </div>
    </div>
    </Layout>
  );
};

export default Dashboard;