import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from './contexts/ThemeContext';
import { AuthProvider } from './contexts/AuthContext';
import { NotificationProvider } from './contexts/NotificationContext';
import Layout from './components/Layout';
import LandingPage from './pages/LandingPage';
import Dashboard from './pages/Dashboard';
import Journal from './pages/Journal';
import MoodTracker from './pages/MoodTracker';
import Therapists from './pages/Therapists';
import Chat from './pages/Chat';
import Resources from './pages/Resources';
import Profile from './pages/Profile';
import Admin from './pages/Admin';
import Auth from './pages/Auth';
import BookSession from './pages/BookSession';
import SignUp from './pages/SignUp';

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <NotificationProvider>
        <Router>
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="/auth" element={<Auth />} />
              <Route path="/signup" element={<SignUp />} />
              <Route path="/dashboard" element={
                <Dashboard />
              } />
              <Route path="/journal" element={
                <Journal />
              } />
              <Route path="/mood" element={
                <MoodTracker />
              } />
              <Route path="/therapists" element={
                <Therapists />
              } />
              <Route path="/book/:therapistId" element={
                <BookSession />
              } />
              <Route path="/chat" element={
                <Chat />
              } />
              <Route path="/resources" element={
                <Resources />
              } />
              <Route path="/profile" element={
                <Profile />
              } />
              <Route path="/admin" element={
                <Admin />
              } />
            </Routes>
        </Router>
        </NotificationProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;