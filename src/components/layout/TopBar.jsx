import React, { useState, useRef, useEffect } from 'react';
import { Bell, Search, Plus, ChevronDown, Grid3X3, List, BarChart2, Calendar, X, Check } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import './TopBar.css';

export default function TopBar({ title, actions }) {
  const { state, dispatch, unreadCount } = useApp();
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [notifOpen, setNotifOpen] = useState(false);
  const searchRef = useRef(null);
  const notifRef = useRef(null);

  const { allTasks } = useApp();
  const filtered = searchQuery.trim()
    ? allTasks.filter(t => t.title.toLowerCase().includes(searchQuery.toLowerCase()))
    : [];

  useEffect(() => {
    if (searchOpen) searchRef.current?.focus();
  }, [searchOpen]);

  useEffect(() => {
    const handler = e => {
      if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const viewOptions = [
    { id: 'board',     icon: <Grid3X3 size={15}/>,   label: 'Board' },
    { id: 'list',      icon: <List size={15}/>,       label: 'List' },
    { id: 'timeline',  icon: <Calendar size={15}/>,   label: 'Timeline' },
    { id: 'dashboard', icon: <BarChart2 size={15}/>,  label: 'Dashboard' },
  ];

  return (
    <header className="topbar">
      <div className="topbar__left">
        <h1 className="topbar__title">{title}</h1>
        {state.activeView && actions !== false && (
          <div className="topbar__views">
            {viewOptions.map(v => (
              <button
                key={v.id}
                className={`topbar__view-btn ${state.activeView===v.id?'active':''}`}
                onClick={() => dispatch({ type: 'SET_ACTIVE_VIEW', payload: v.id })}
              >
                {v.icon}
                <span>{v.label}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="topbar__right">
        {/* Search */}
        <div className={`topbar__search ${searchOpen?'open':''}`}>
          {searchOpen ? (
            <>
              <Search size={15} className="topbar__search-icon"/>
              <input
                ref={searchRef}
                className="topbar__search-input"
                placeholder="Search tasks, boards…"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
              />
              {searchQuery && (
                <button onClick={() => setSearchQuery('')} className="topbar__search-clear">
                  <X size={13}/>
                </button>
              )}
              <button onClick={() => { setSearchOpen(false); setSearchQuery(''); }} className="topbar__search-close">
                <X size={15}/>
              </button>
              {filtered.length > 0 && (
                <div className="topbar__search-results">
                  {filtered.slice(0,6).map(t => (
                    <div key={t.id} className="topbar__search-item">
                      <span className="topbar__search-item-board">{t.boardName}</span>
                      <span className="topbar__search-item-title">{t.title}</span>
                    </div>
                  ))}
                </div>
              )}
            </>
          ) : (
            <button className="topbar__icon-btn" onClick={() => setSearchOpen(true)}>
              <Search size={17}/>
            </button>
          )}
        </div>

        {/* Notifications */}
        <div className="topbar__notif-wrap" ref={notifRef}>
          <button className="topbar__icon-btn topbar__notif-btn" onClick={() => setNotifOpen(!notifOpen)}>
            <Bell size={17}/>
            {unreadCount > 0 && <span className="topbar__badge">{unreadCount}</span>}
          </button>
          {notifOpen && (
            <div className="topbar__notif-panel">
              <div className="topbar__notif-header">
                <span>Notifications</span>
                <button className="topbar__notif-mark-all"
                  onClick={() => dispatch({ type: 'MARK_ALL_NOTIFICATIONS_READ' })}>
                  <Check size={12}/> Mark all read
                </button>
              </div>
              <div className="topbar__notif-list">
                {state.notifications.map(n => (
                  <div
                    key={n.id}
                    className={`topbar__notif-item ${!n.read?'unread':''}`}
                    onClick={() => dispatch({ type: 'MARK_NOTIFICATION_READ', payload: n.id })}
                  >
                    <div className="topbar__notif-dot"/>
                    <div className="topbar__notif-body">
                      <span className="topbar__notif-text">{n.text}</span>
                      <span className="topbar__notif-time">{n.time}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* New Task */}
        {actions !== false && (
          <button className="topbar__new-btn">
            <Plus size={16}/>
            <span>New</span>
          </button>
        )}
      </div>
    </header>
  );
}
