# FocusFlow 🚀

A production-grade SaaS task manager frontend — inspired by Monday.com — built with React.

---

## 🖥️ Features

- **Kanban Board View** — Drag & drop tasks between groups
- **List View** — Spreadsheet-style rows with sorting
- **Timeline View** — Visual due-date Gantt chart
- **Dashboard** — Charts for task status, board workload, priority distribution, team workload
- **Task Detail Modal** — Subtasks, tags, assignees, due dates, priority, progress
- **My Work** — Personal task view filtered by the current user
- **Team Page** — Member cards with stats and completion rates
- **Analytics Page** — Full dashboard with Recharts visualizations
- **Settings Page** — Profile, workspace, and appearance settings
- **Notifications** — Bell with unread badge; mark all as read
- **Global Search** — Live task search from the top bar
- **Sidebar** — Collapsible, workspace switcher, board management
- **Persistent State** — localStorage syncing so your data survives refreshes

---

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Start dev server
npm start
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 📁 Project Structure

```
src/
├── App.jsx                        # Root: BrowserRouter + routes
├── index.js                       # ReactDOM entry point
├── styles/
│   └── globals.css                # CSS variables, reset, animations
├── context/
│   └── AppContext.jsx             # Global state (useReducer + localStorage)
├── components/
│   ├── layout/
│   │   ├── AppLayout.jsx / .css   # Shell: sidebar + main area
│   │   ├── Sidebar.jsx / .css     # Nav, boards, workspace switcher
│   │   └── TopBar.jsx / .css      # Title, view switcher, search, notifications
│   ├── boards/
│   │   ├── BoardView.jsx / .css   # Kanban columns with drag & drop
│   │   └── ListView.jsx / .css    # Table-style task list
│   ├── tasks/
│   │   ├── TaskCard.jsx / .css    # Kanban card with priority, tags, progress
│   │   └── TaskModal.jsx / .css   # Full task detail/edit modal
│   └── dashboard/
│       └── Dashboard.jsx / .css   # Stats cards + Recharts charts
└── pages/
    └── Pages.jsx / .css           # All page components
```

---

## 🎨 Design System

The app uses a dark-first design with CSS variables defined in `globals.css`:

| Token              | Value      |
|--------------------|------------|
| `--brand-primary`  | `#6c63ff`  |
| `--brand-accent`   | `#43e6b5`  |
| `--brand-secondary`| `#ff6584`  |
| `--bg-base`        | `#0f0f1a`  |
| Font display       | Syne       |
| Font body          | DM Sans    |

---

## 🧩 Key Components

### `AppContext`
Central store with `useReducer`. Actions:
- `SET_ACTIVE_BOARD`, `SET_ACTIVE_VIEW`, `TOGGLE_SIDEBAR`
- `ADD_BOARD`, `ADD_TASK`, `UPDATE_TASK`, `DELETE_TASK`, `MOVE_TASK`, `ADD_GROUP`
- `MARK_NOTIFICATION_READ`, `MARK_ALL_NOTIFICATIONS_READ`

### `BoardView`
Kanban columns. Native HTML5 drag & drop. Add tasks inline. Add groups dynamically.

### `ListView`
Grid layout with collapsible groups. Row selection. Inline add task.

### `TaskModal`
Full task editor: title, description, status, priority, assignees, due date, tags, subtasks, progress tracking.

### `Dashboard`
Four stat cards + four Recharts charts (bar, pie, workload bar, priority breakdown) + recent activity feed.

---

## 🔧 Extending

- **Add a new view**: Add an option to `viewOptions` in `TopBar.jsx`, render the component in `BoardPage`.
- **Add a new action**: Add a case to the reducer in `AppContext.jsx`.
- **Connect a backend**: Replace `localStorage` persistence in `AppContext.jsx` with API calls.
