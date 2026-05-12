import React, { useState } from 'react';
import { MoreHorizontal, Calendar, Paperclip, MessageSquare, CheckSquare, Trash2, Edit2, ChevronRight } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import TaskModal from './TaskModal';
import './TaskCard.css';

const PRIORITY_CONFIG = {
  critical: { label: 'Critical', color: '#ff4d6d' },
  high:     { label: 'High',     color: '#ff8c42' },
  medium:   { label: 'Medium',   color: '#ffc857' },
  low:      { label: 'Low',      color: '#43e6b5' },
};

const STATUS_CONFIG = {
  todo:        { label: 'To Do',       color: '#9a99c2' },
  in_progress: { label: 'In Progress', color: '#6c63ff' },
  done:        { label: 'Done',        color: '#43e6b5' },
  blocked:     { label: 'Blocked',     color: '#ff4d6d' },
};

export default function TaskCard({ task, boardId, groupId, groups }) {
  const { state, dispatch, getMember } = useApp();
  const [menuOpen, setMenuOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

  const priority = PRIORITY_CONFIG[task.priority] || PRIORITY_CONFIG.medium;
  const status = STATUS_CONFIG[task.status] || STATUS_CONFIG.todo;
  const doneSubtasks = task.subtasks?.filter(s => s.done).length || 0;

  const handleDelete = e => {
    e.stopPropagation();
    dispatch({ type: 'DELETE_TASK', payload: { boardId, taskId: task.id } });
    setMenuOpen(false);
  };

  const handleMoveToGroup = (targetGroupId, e) => {
    e.stopPropagation();
    dispatch({ type: 'MOVE_TASK', payload: { boardId, fromGroupId: groupId, toGroupId: targetGroupId, taskId: task.id } });
    setMenuOpen(false);
  };

  const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'done';

  return (
    <>
      <div className="task-card" onClick={() => setModalOpen(true)}>
        {/* Priority strip */}
        <div className="task-card__priority-bar" style={{ background: priority.color }}/>

        <div className="task-card__body">
          <div className="task-card__header">
            <span className="task-card__title">{task.title}</span>
            <button
              className="task-card__menu-btn"
              onClick={e => { e.stopPropagation(); setMenuOpen(!menuOpen); }}
            >
              <MoreHorizontal size={15}/>
            </button>
            {menuOpen && (
              <div className="task-card__menu" onClick={e => e.stopPropagation()}>
                <button className="task-card__menu-item" onClick={() => { setModalOpen(true); setMenuOpen(false); }}>
                  <Edit2 size={13}/> Edit
                </button>
                {groups?.filter(g => g.id !== groupId).map(g => (
                  <button key={g.id} className="task-card__menu-item" onClick={e => handleMoveToGroup(g.id, e)}>
                    <ChevronRight size={13}/> Move to {g.name}
                  </button>
                ))}
                <div className="task-card__menu-divider"/>
                <button className="task-card__menu-item task-card__menu-item--danger" onClick={handleDelete}>
                  <Trash2 size={13}/> Delete
                </button>
              </div>
            )}
          </div>

          {/* Tags */}
          {task.tags?.length > 0 && (
            <div className="task-card__tags">
              {task.tags.slice(0,3).map(tag => (
                <span key={tag} className="task-card__tag">{tag}</span>
              ))}
            </div>
          )}

          {/* Progress bar */}
          {task.progress > 0 && (
            <div className="task-card__progress">
              <div className="task-card__progress-bar">
                <div className="task-card__progress-fill" style={{ width: `${task.progress}%`, background: priority.color }}/>
              </div>
              <span className="task-card__progress-label">{task.progress}%</span>
            </div>
          )}

          {/* Footer */}
          <div className="task-card__footer">
            <div className="task-card__meta">
              {task.dueDate && (
                <span className={`task-card__due ${isOverdue?'overdue':''}`}>
                  <Calendar size={11}/>
                  {new Date(task.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                </span>
              )}
              {task.subtasks?.length > 0 && (
                <span className="task-card__subtasks">
                  <CheckSquare size={11}/>
                  {doneSubtasks}/{task.subtasks.length}
                </span>
              )}
            </div>

            <div className="task-card__right">
              <span className="task-card__status" style={{ background: `${status.color}22`, color: status.color }}>
                {status.label}
              </span>
              {task.assignees?.length > 0 && (
                <div className="task-card__assignees">
                  {task.assignees.slice(0,3).map((uid, i) => {
                    const m = getMember(uid);
                    return m ? (
                      <div key={uid} className="task-card__avatar" style={{ background: m.color, zIndex: 3-i }}
                        title={m.name}>
                        {m.initials}
                      </div>
                    ) : null;
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {modalOpen && (
        <TaskModal task={task} boardId={boardId} groupId={groupId} groups={groups} onClose={() => setModalOpen(false)}/>
      )}
    </>
  );
}
