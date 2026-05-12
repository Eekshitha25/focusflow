import React, { createContext, useContext, useReducer, useEffect } from 'react';

// ── Initial seed data ──────────────────────────────────────────────────────────
const INITIAL_STATE = {
  user: {
    id: 'u1',
    name: 'Alex Rivera',
    email: 'alex@focusflow.io',
    avatar: null,
    role: 'Admin',
  },
  workspaces: [
    { id: 'ws1', name: 'FocusFlow HQ', color: '#6c63ff' },
    { id: 'ws2', name: 'Client Projects', color: '#ff6584' },
  ],
  activeWorkspace: 'ws1',
  boards: [
    {
      id: 'b1', workspaceId: 'ws1', name: 'Product Roadmap', icon: '🚀',
      color: '#6c63ff', createdAt: new Date('2024-01-10').toISOString(),
      groups: [
        {
          id: 'g1', name: 'In Progress', color: '#6c63ff',
          tasks: [
            { id: 't1', title: 'Design new onboarding flow', assignees: ['u1','u2'], status: 'in_progress', priority: 'high', dueDate: '2024-03-15', tags: ['design','ux'], progress: 65, subtasks: [{id:'s1',title:'Wireframes',done:true},{id:'s2',title:'Prototype',done:false}] },
            { id: 't2', title: 'API rate limiting feature', assignees: ['u3'], status: 'in_progress', priority: 'critical', dueDate: '2024-03-10', tags: ['backend'], progress: 40, subtasks: [] },
          ],
        },
        {
          id: 'g2', name: 'To Do', color: '#ffc857',
          tasks: [
            { id: 't3', title: 'Write Q2 release notes', assignees: ['u1'], status: 'todo', priority: 'medium', dueDate: '2024-03-20', tags: ['docs'], progress: 0, subtasks: [] },
            { id: 't4', title: 'Set up analytics dashboard', assignees: ['u2','u4'], status: 'todo', priority: 'low', dueDate: '2024-03-25', tags: ['analytics'], progress: 0, subtasks: [] },
            { id: 't5', title: 'Mobile app performance audit', assignees: ['u3'], status: 'todo', priority: 'high', dueDate: '2024-03-18', tags: ['mobile','perf'], progress: 0, subtasks: [] },
          ],
        },
        {
          id: 'g3', name: 'Done', color: '#43e6b5',
          tasks: [
            { id: 't6', title: 'Launch beta program', assignees: ['u1','u2'], status: 'done', priority: 'high', dueDate: '2024-03-01', tags: ['marketing'], progress: 100, subtasks: [] },
            { id: 't7', title: 'Set up CI/CD pipeline', assignees: ['u3'], status: 'done', priority: 'medium', dueDate: '2024-02-28', tags: ['devops'], progress: 100, subtasks: [] },
          ],
        },
      ],
    },
    {
      id: 'b2', workspaceId: 'ws1', name: 'Marketing Sprint', icon: '📣',
      color: '#ff6584', createdAt: new Date('2024-01-15').toISOString(),
      groups: [
        {
          id: 'g4', name: 'Active', color: '#ff6584',
          tasks: [
            { id: 't8', title: 'Social media campaign Q1', assignees: ['u2'], status: 'in_progress', priority: 'high', dueDate: '2024-03-31', tags: ['social'], progress: 55, subtasks: [] },
            { id: 't9', title: 'Blog post: Future of Work', assignees: ['u1'], status: 'in_progress', priority: 'medium', dueDate: '2024-03-22', tags: ['content'], progress: 80, subtasks: [] },
          ],
        },
        {
          id: 'g5', name: 'Backlog', color: '#9a99c2',
          tasks: [
            { id: 't10', title: 'Influencer outreach program', assignees: [], status: 'todo', priority: 'low', dueDate: '2024-04-10', tags: ['partnerships'], progress: 0, subtasks: [] },
          ],
        },
      ],
    },
    {
      id: 'b3', workspaceId: 'ws2', name: 'Client Alpha', icon: '🏢',
      color: '#43e6b5', createdAt: new Date('2024-02-01').toISOString(),
      groups: [
        {
          id: 'g6', name: 'Deliverables', color: '#43e6b5',
          tasks: [
            { id: 't11', title: 'Stakeholder presentation deck', assignees: ['u1'], status: 'todo', priority: 'critical', dueDate: '2024-03-12', tags: ['presentation'], progress: 20, subtasks: [] },
          ],
        },
      ],
    },
  ],
  members: [
    { id: 'u1', name: 'Alex Rivera',   email: 'alex@focusflow.io',  color: '#6c63ff', initials: 'AR' },
    { id: 'u2', name: 'Sam Chen',      email: 'sam@focusflow.io',   color: '#ff6584', initials: 'SC' },
    { id: 'u3', name: 'Jordan Lee',    email: 'jordan@focusflow.io',color: '#43e6b5', initials: 'JL' },
    { id: 'u4', name: 'Morgan Wells',  email: 'morgan@focusflow.io',color: '#ffc857', initials: 'MW' },
  ],
  notifications: [
    { id: 'n1', type: 'mention',   text: 'Sam Chen mentioned you in "Design new onboarding"', read: false, time: '2m ago' },
    { id: 'n2', type: 'due',       text: '"API rate limiting" is due tomorrow',                read: false, time: '1h ago' },
    { id: 'n3', type: 'update',    text: 'Jordan Lee updated "Set up CI/CD pipeline"',         read: true,  time: '3h ago' },
    { id: 'n4', type: 'assigned',  text: 'You were assigned to "Mobile app performance audit"',read: true,  time: '1d ago' },
  ],
  activeBoard: 'b1',
  activeView: 'board',   // 'board' | 'list' | 'timeline' | 'dashboard'
  sidebarOpen: true,
};

// ── Reducer ────────────────────────────────────────────────────────────────────
function reducer(state, action) {
  switch (action.type) {

    case 'SET_ACTIVE_BOARD':
      return { ...state, activeBoard: action.payload };

    case 'SET_ACTIVE_VIEW':
      return { ...state, activeView: action.payload };

    case 'TOGGLE_SIDEBAR':
      return { ...state, sidebarOpen: !state.sidebarOpen };

    case 'SET_ACTIVE_WORKSPACE':
      return { ...state, activeWorkspace: action.payload };

    case 'ADD_BOARD': {
      const board = {
        id: `b${Date.now()}`, workspaceId: state.activeWorkspace,
        name: action.payload.name, icon: action.payload.icon || '📋',
        color: action.payload.color || '#6c63ff',
        createdAt: new Date().toISOString(),
        groups: [
          { id: `g${Date.now()}a`, name: 'To Do',      color: '#ffc857', tasks: [] },
          { id: `g${Date.now()}b`, name: 'In Progress', color: '#6c63ff', tasks: [] },
          { id: `g${Date.now()}c`, name: 'Done',        color: '#43e6b5', tasks: [] },
        ],
      };
      return { ...state, boards: [...state.boards, board], activeBoard: board.id };
    }

    case 'ADD_TASK': {
      const { boardId, groupId, task } = action.payload;
      return {
        ...state,
        boards: state.boards.map(b =>
          b.id !== boardId ? b : {
            ...b,
            groups: b.groups.map(g =>
              g.id !== groupId ? g : {
                ...g,
                tasks: [...g.tasks, { id: `t${Date.now()}`, progress: 0, subtasks: [], tags: [], assignees: [], ...task }],
              }
            ),
          }
        ),
      };
    }

    case 'UPDATE_TASK': {
      const { boardId, taskId, updates } = action.payload;
      return {
        ...state,
        boards: state.boards.map(b =>
          b.id !== boardId ? b : {
            ...b,
            groups: b.groups.map(g => ({
              ...g,
              tasks: g.tasks.map(t => t.id !== taskId ? t : { ...t, ...updates }),
            })),
          }
        ),
      };
    }

    case 'DELETE_TASK': {
      const { boardId, taskId } = action.payload;
      return {
        ...state,
        boards: state.boards.map(b =>
          b.id !== boardId ? b : {
            ...b,
            groups: b.groups.map(g => ({
              ...g,
              tasks: g.tasks.filter(t => t.id !== taskId),
            })),
          }
        ),
      };
    }

    case 'MOVE_TASK': {
      const { boardId, fromGroupId, toGroupId, taskId } = action.payload;
      let taskToMove;
      const boards = state.boards.map(b => {
        if (b.id !== boardId) return b;
        const groups = b.groups.map(g => {
          if (g.id === fromGroupId) {
            taskToMove = g.tasks.find(t => t.id === taskId);
            return { ...g, tasks: g.tasks.filter(t => t.id !== taskId) };
          }
          return g;
        });
        return { ...b, groups: groups.map(g => g.id === toGroupId && taskToMove ? { ...g, tasks: [...g.tasks, taskToMove] } : g) };
      });
      return { ...state, boards };
    }

    case 'ADD_GROUP': {
      const { boardId, name, color } = action.payload;
      return {
        ...state,
        boards: state.boards.map(b =>
          b.id !== boardId ? b : {
            ...b,
            groups: [...b.groups, { id: `g${Date.now()}`, name, color: color || '#6c63ff', tasks: [] }],
          }
        ),
      };
    }

    case 'MARK_NOTIFICATION_READ': {
      return {
        ...state,
        notifications: state.notifications.map(n =>
          n.id === action.payload ? { ...n, read: true } : n
        ),
      };
    }

    case 'MARK_ALL_NOTIFICATIONS_READ': {
      return { ...state, notifications: state.notifications.map(n => ({ ...n, read: true })) };
    }

    default:
      return state;
  }
}

// ── Context ────────────────────────────────────────────────────────────────────
const AppContext = createContext(null);

const LOCAL_KEY = 'focusflow_state';

export function AppProvider({ children }) {
  const saved = (() => {
    try { const s = localStorage.getItem(LOCAL_KEY); return s ? JSON.parse(s) : null; } catch { return null; }
  })();

  const [state, dispatch] = useReducer(reducer, saved || INITIAL_STATE);

  useEffect(() => {
    try { localStorage.setItem(LOCAL_KEY, JSON.stringify(state)); } catch {}
  }, [state]);

  // Derived helpers
  const activeBoard = state.boards.find(b => b.id === state.activeBoard) || state.boards[0];
  const workspaceBoards = state.boards.filter(b => b.workspaceId === state.activeWorkspace);
  const getMember = id => state.members.find(m => m.id === id);
  const unreadCount = state.notifications.filter(n => !n.read).length;

  const allTasks = state.boards.flatMap(b => b.groups.flatMap(g => g.tasks.map(t => ({ ...t, boardId: b.id, boardName: b.name, groupName: g.name }))));

  return (
    <AppContext.Provider value={{ state, dispatch, activeBoard, workspaceBoards, getMember, unreadCount, allTasks }}>
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
};
