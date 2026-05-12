import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, Layers, Users, Bell, Settings, ChevronDown,
  ChevronRight, Plus, Search, Zap, Star, Inbox, BarChart2,
  Calendar, CheckSquare, FolderOpen, PanelLeftClose, PanelLeft
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import './Sidebar.css';

const BOARD_ICONS = ['🚀','📣','🏢','💡','⚡','📊','🎯','🛠️','📦','🌟'];

export default function Sidebar() {
  const { state, dispatch, workspaceBoards, unreadCount } = useApp();
  const [expandedWs, setExpandedWs] = useState(true);
  const [showAddBoard, setShowAddBoard] = useState(false);
  const [newBoardName, setNewBoardName] = useState('');
  const [newBoardIcon, setNewBoardIcon] = useState('📋');
  const navigate = useNavigate();
  const location = useLocation();

  const navItems = [
    { icon: <LayoutDashboard size={17}/>, label: 'Dashboard',     path: '/' },
    { icon: <Inbox size={17}/>,          label: 'My Work',        path: '/my-work' },
    { icon: <Calendar size={17}/>,       label: 'Timeline',       path: '/timeline' },
    { icon: <BarChart2 size={17}/>,      label: 'Analytics',      path: '/analytics' },
    { icon: <Users size={17}/>,          label: 'Team',           path: '/team' },
  ];

  const handleAddBoard = () => {
    if (!newBoardName.trim()) return;
    dispatch({ type: 'ADD_BOARD', payload: { name: newBoardName.trim(), icon: newBoardIcon } });
    setNewBoardName('');
    setShowAddBoard(false);
    navigate('/board');
  };

  if (!state.sidebarOpen) {
    return (
      <aside className="sidebar sidebar--collapsed">
        <button className="sidebar__toggle" onClick={() => dispatch({ type: 'TOGGLE_SIDEBAR' })}>
          <PanelLeft size={18}/>
        </button>
        {navItems.map(item => (
          <button key={item.path} className={`sidebar__icon-btn ${location.pathname===item.path?'active':''}`}
            onClick={() => navigate(item.path)} title={item.label}>
            {item.icon}
          </button>
        ))}
      </aside>
    );
  }

  return (
    <aside className="sidebar">
      {/* Logo */}
      <div className="sidebar__header">
        <div className="sidebar__logo">
          <div className="sidebar__logo-icon"><Zap size={16} fill="currentColor"/></div>
          <span className="sidebar__logo-text">FocusFlow</span>
        </div>
        <button className="sidebar__toggle-btn" onClick={() => dispatch({ type: 'TOGGLE_SIDEBAR' })}>
          <PanelLeftClose size={16}/>
        </button>
      </div>

      {/* Workspace Switcher */}
      <div className="sidebar__workspace">
        {state.workspaces.map(ws => (
          <button
            key={ws.id}
            className={`sidebar__ws-btn ${state.activeWorkspace===ws.id?'active':''}`}
            onClick={() => dispatch({ type: 'SET_ACTIVE_WORKSPACE', payload: ws.id })}
          >
            <span className="sidebar__ws-dot" style={{ background: ws.color }}/>
            <span className="sidebar__ws-name">{ws.name}</span>
          </button>
        ))}
      </div>

      {/* Nav */}
      <nav className="sidebar__nav">
        {navItems.map(item => (
          <button
            key={item.path}
            className={`sidebar__nav-item ${location.pathname===item.path?'active':''}`}
            onClick={() => navigate(item.path)}
          >
            {item.icon}
            <span>{item.label}</span>
            {item.path==='/notifications' && unreadCount > 0 && (
              <span className="sidebar__badge">{unreadCount}</span>
            )}
          </button>
        ))}
      </nav>

      <div className="sidebar__divider"/>

      {/* Boards */}
      <div className="sidebar__section">
        <button className="sidebar__section-header" onClick={() => setExpandedWs(!expandedWs)}>
          <div className="sidebar__section-left">
            {expandedWs ? <ChevronDown size={14}/> : <ChevronRight size={14}/>}
            <span>Boards</span>
          </div>
          <button className="sidebar__add-btn" onClick={e => { e.stopPropagation(); setShowAddBoard(true); }}>
            <Plus size={14}/>
          </button>
        </button>

        {expandedWs && (
          <div className="sidebar__boards">
            {workspaceBoards.map(board => (
              <button
                key={board.id}
                className={`sidebar__board-item ${state.activeBoard===board.id?'active':''}`}
                onClick={() => { dispatch({ type: 'SET_ACTIVE_BOARD', payload: board.id }); navigate('/board'); }}
              >
                <span className="sidebar__board-icon">{board.icon}</span>
                <span className="sidebar__board-name">{board.name}</span>
                <span className="sidebar__board-dot" style={{ background: board.color }}/>
              </button>
            ))}

            {showAddBoard && (
              <div className="sidebar__add-board">
                <div className="sidebar__add-board-icons">
                  {BOARD_ICONS.map(ic => (
                    <button key={ic} className={`icon-btn ${newBoardIcon===ic?'selected':''}`}
                      onClick={() => setNewBoardIcon(ic)}>{ic}</button>
                  ))}
                </div>
                <input
                  autoFocus
                  className="sidebar__input"
                  placeholder="Board name…"
                  value={newBoardName}
                  onChange={e => setNewBoardName(e.target.value)}
                  onKeyDown={e => { if(e.key==='Enter') handleAddBoard(); if(e.key==='Escape') setShowAddBoard(false); }}
                />
                <div className="sidebar__add-board-actions">
                  <button className="btn-ghost-sm" onClick={() => setShowAddBoard(false)}>Cancel</button>
                  <button className="btn-primary-sm" onClick={handleAddBoard}>Create</button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Bottom */}
      <div className="sidebar__bottom">
        <button className="sidebar__nav-item" onClick={() => navigate('/settings')}>
          <Settings size={17}/><span>Settings</span>
        </button>
        <div className="sidebar__user">
          <div className="sidebar__user-avatar" style={{ background: '#6c63ff' }}>
            {state.user.name.split(' ').map(n=>n[0]).join('')}
          </div>
          <div className="sidebar__user-info">
            <span className="sidebar__user-name">{state.user.name}</span>
            <span className="sidebar__user-role">{state.user.role}</span>
          </div>
        </div>
      </div>
    </aside>
  );
}
