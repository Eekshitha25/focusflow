import React from 'react';
import AppLayout from '../components/layout/AppLayout';
import TopBar from '../components/layout/TopBar';
import BoardView from '../components/boards/BoardView';
import ListView from '../components/boards/ListView';
import Dashboard from '../components/dashboard/Dashboard';
import { useApp } from '../context/AppContext';
import './Pages.css';

function TimelinePlaceholder() {
  const { activeBoard } = useApp();
  const allTasks = activeBoard?.groups.flatMap(g =>
    g.tasks.filter(t => t.dueDate).map(t => ({ ...t, group: g.name }))
  ) || [];
  const sorted = [...allTasks].sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));
  const minDate = sorted[0] ? new Date(sorted[0].dueDate) : new Date();
  const maxDate = sorted[sorted.length - 1] ? new Date(sorted[sorted.length - 1].dueDate) : new Date();
  const totalDays = Math.max((maxDate - minDate) / 86400000, 1);
  const COLORS = { critical: '#ff4d6d', high: '#ff8c42', medium: '#ffc857', low: '#43e6b5' };
  return (
    <div className="timeline-view">
      <div className="timeline-header">
        <span>{minDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
        <span>Timeline</span>
        <span>{maxDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
      </div>
      <div className="timeline-tasks">
        {sorted.map(task => {
          const offset = ((new Date(task.dueDate) - minDate) / 86400000 / totalDays) * 100;
          return (
            <div key={task.id} className="timeline-row">
              <div className="timeline-row__label">{task.title}</div>
              <div className="timeline-row__bar-track">
                <div className="timeline-row__bar"
                  style={{ marginLeft: `${Math.max(0, offset - 5)}%`, background: COLORS[task.priority] || '#6c63ff' }}>
                  {new Date(task.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                </div>
              </div>
            </div>
          );
        })}
        {sorted.length === 0 && <div className="page-empty">No tasks with due dates yet.</div>}
      </div>
    </div>
  );
}

export function BoardPage() {
  const { activeBoard, state } = useApp();
  if (!activeBoard) return null;
  return (
    <AppLayout>
      <TopBar title={`${activeBoard.icon} ${activeBoard.name}`} />
      <div className="page-content">
        {state.activeView === 'board'     && <BoardView />}
        {state.activeView === 'list'      && <ListView />}
        {state.activeView === 'timeline'  && <TimelinePlaceholder />}
        {state.activeView === 'dashboard' && <Dashboard />}
      </div>
    </AppLayout>
  );
}

export function HomePage() {
  return (
    <AppLayout>
      <TopBar title="Dashboard" actions={false} />
      <div className="page-content">
        <Dashboard />
      </div>
    </AppLayout>
  );
}

export function MyWorkPage() {
  const { allTasks, state } = useApp();
  const myTasks = allTasks.filter(t => t.assignees?.includes(state.user.id));
  const PRIORITY_COLORS = { critical: '#ff4d6d', high: '#ff8c42', medium: '#ffc857', low: '#43e6b5' };
  return (
    <AppLayout>
      <TopBar title="My Work" actions={false} />
      <div className="page-content page-content--padded">
        <div className="my-work">
          {[
            { label: 'To Do', tasks: myTasks.filter(t => t.status === 'todo'), color: '#ffc857' },
            { label: 'In Progress', tasks: myTasks.filter(t => t.status === 'in_progress'), color: '#6c63ff' },
            { label: 'Completed', tasks: myTasks.filter(t => t.status === 'done'), color: '#43e6b5' },
          ].map(group => (
            <div key={group.label} className="my-work__group">
              <div className="my-work__group-header">
                <span className="my-work__group-dot" style={{ background: group.color }} />
                <span className="my-work__group-name">{group.label}</span>
                <span className="my-work__group-count">{group.tasks.length}</span>
              </div>
              {group.tasks.length === 0 && <div className="my-work__empty">No tasks here</div>}
              {group.tasks.map(task => (
                <div key={task.id} className="my-work__task">
                  <div className="my-work__task-bar" style={{ background: PRIORITY_COLORS[task.priority] || '#9a99c2' }} />
                  <div className="my-work__task-info">
                    <span className="my-work__task-title">{task.title}</span>
                    <span className="my-work__task-meta">{task.boardName} · {task.groupName}</span>
                  </div>
                  {task.dueDate && (
                    <span className={`my-work__task-due ${new Date(task.dueDate) < new Date() && task.status !== 'done' ? 'overdue' : ''}`}>
                      {new Date(task.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    </span>
                  )}
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </AppLayout>
  );
}

export function TeamPage() {
  const { state, allTasks } = useApp();
  return (
    <AppLayout>
      <TopBar title="Team" actions={false} />
      <div className="page-content page-content--padded">
        <div className="team-grid">
          {state.members.map(m => {
            const mt = allTasks.filter(t => t.assignees?.includes(m.id));
            const doneCnt = mt.filter(t => t.status === 'done').length;
            const pct = mt.length > 0 ? Math.round((doneCnt / mt.length) * 100) : 0;
            return (
              <div key={m.id} className="member-card">
                <div className="member-card__avatar" style={{ background: m.color }}>{m.initials}</div>
                <div className="member-card__info">
                  <div className="member-card__name">{m.name}</div>
                  <div className="member-card__email">{m.email}</div>
                </div>
                <div className="member-card__stats">
                  <div className="member-card__stat"><span className="member-card__stat-value">{mt.length}</span><span className="member-card__stat-label">Tasks</span></div>
                  <div className="member-card__stat"><span className="member-card__stat-value">{doneCnt}</span><span className="member-card__stat-label">Done</span></div>
                  <div className="member-card__stat"><span className="member-card__stat-value">{pct}%</span><span className="member-card__stat-label">Rate</span></div>
                </div>
                <div className="member-card__progress">
                  <div className="member-card__progress-fill" style={{ width: `${pct}%`, background: m.color }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </AppLayout>
  );
}

export function AnalyticsPage() {
  return (
    <AppLayout>
      <TopBar title="Analytics" actions={false} />
      <div className="page-content page-content--padded"><Dashboard /></div>
    </AppLayout>
  );
}

export function SettingsPage() {
  const { state } = useApp();
  return (
    <AppLayout>
      <TopBar title="Settings" actions={false} />
      <div className="page-content page-content--padded">
        <div className="settings">
          <div className="settings__section">
            <h2 className="settings__section-title">Profile</h2>
            <div className="settings__card">
              <div className="settings__avatar" style={{ background: '#6c63ff' }}>
                {state.user.name.split(' ').map(n => n[0]).join('')}
              </div>
              <div className="settings__field-group">
                <div className="settings__field"><label>Full Name</label><input className="settings__input" defaultValue={state.user.name} /></div>
                <div className="settings__field"><label>Email</label><input className="settings__input" defaultValue={state.user.email} /></div>
                <div className="settings__field"><label>Role</label><input className="settings__input" defaultValue={state.user.role} /></div>
              </div>
            </div>
          </div>
          <div className="settings__section">
            <h2 className="settings__section-title">Workspace</h2>
            <div className="settings__workspaces">
              {state.workspaces.map(ws => (
                <div key={ws.id} className="settings__ws-row">
                  <span className="settings__ws-dot" style={{ background: ws.color }} />
                  <span className="settings__ws-name">{ws.name}</span>
                  <button className="btn-ghost-sm">Manage</button>
                </div>
              ))}
            </div>
          </div>
          <div className="settings__section">
            <h2 className="settings__section-title">Appearance</h2>
            <div className="settings__card">
              <div className="settings__row"><span>Theme</span><span className="settings__badge">Dark Mode Active</span></div>
              <div className="settings__row">
                <span>Accent Color</span>
                <div className="settings__colors">
                  {['#6c63ff', '#ff6584', '#43e6b5', '#ffc857', '#ff4d6d'].map(c => (
                    <div key={c} className="settings__color-dot" style={{ background: c }} />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
