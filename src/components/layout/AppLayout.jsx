import React from 'react';
import Sidebar from './Sidebar';
import './AppLayout.css';

export default function AppLayout({ children }) {
  return (
    <div className="app-layout">
      <Sidebar />
      <div className="app-layout__main">
        {children}
      </div>
    </div>
  );
}
