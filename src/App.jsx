import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { BoardPage, HomePage, MyWorkPage, TeamPage, AnalyticsPage, SettingsPage } from './pages/Pages';
import './styles/globals.css';

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/"          element={<HomePage />} />
          <Route path="/board"     element={<BoardPage />} />
          <Route path="/my-work"   element={<MyWorkPage />} />
          <Route path="/timeline"  element={<BoardPage />} />
          <Route path="/analytics" element={<AnalyticsPage />} />
          <Route path="/team"      element={<TeamPage />} />
          <Route path="/settings"  element={<SettingsPage />} />
          <Route path="*"          element={<Navigate to="/" />} />
        </Routes>
      </BrowserRouter>
    </AppProvider>
  );
}
