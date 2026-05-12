import React, { useState } from 'react';
import { Plus, MoreHorizontal } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import TaskCard from '../tasks/TaskCard';
import './BoardView.css';

export default function BoardView() {
  const { activeBoard, state, dispatch } = useApp();
  const [addingTask, setAddingTask] = useState(null); // groupId
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [addingGroup, setAddingGroup] = useState(false);
  const [newGroupName, setNewGroupName] = useState('');
  const [dragging, setDragging] = useState(null);
  const [dragOver, setDragOver] = useState(null);

  if (!activeBoard) return <div className="board-empty">No board selected</div>;

  const handleAddTask = (groupId) => {
    if (!newTaskTitle.trim()) { setAddingTask(null); return; }
    dispatch({
      type: 'ADD_TASK',
      payload: {
        boardId: activeBoard.id,
        groupId,
        task: { title: newTaskTitle.trim(), status: 'todo', priority: 'medium', dueDate: null },
      },
    });
    setNewTaskTitle('');
    setAddingTask(null);
  };

  const handleAddGroup = () => {
    if (!newGroupName.trim()) return;
    dispatch({ type: 'ADD_GROUP', payload: { boardId: activeBoard.id, name: newGroupName.trim() } });
    setNewGroupName('');
    setAddingGroup(false);
  };

  // Drag & Drop
  const handleDragStart = (taskId, groupId) => setDragging({ taskId, groupId });
  const handleDragEnd   = () => { setDragging(null); setDragOver(null); };
  const handleDrop = (targetGroupId) => {
    if (!dragging || dragging.groupId === targetGroupId) return;
    dispatch({ type: 'MOVE_TASK', payload: { boardId: activeBoard.id, fromGroupId: dragging.groupId, toGroupId: targetGroupId, taskId: dragging.taskId } });
    setDragging(null); setDragOver(null);
  };

  return (
    <div className="board-view">
      {activeBoard.groups.map(group => (
        <div
          key={group.id}
          className={`board-col ${dragOver===group.id?'drag-over':''}`}
          onDragOver={e => { e.preventDefault(); setDragOver(group.id); }}
          onDragLeave={() => setDragOver(null)}
          onDrop={() => handleDrop(group.id)}
        >
          {/* Column Header */}
          <div className="board-col__header">
            <div className="board-col__title-wrap">
              <span className="board-col__dot" style={{ background: group.color }}/>
              <span className="board-col__title">{group.name}</span>
              <span className="board-col__count">{group.tasks.length}</span>
            </div>
            <div className="board-col__actions">
              <button className="board-col__action-btn" onClick={() => setAddingTask(group.id)}>
                <Plus size={14}/>
              </button>
            </div>
          </div>

          {/* Task Cards */}
          <div className="board-col__tasks">
            {group.tasks.map(task => (
              <div
                key={task.id}
                draggable
                onDragStart={() => handleDragStart(task.id, group.id)}
                onDragEnd={handleDragEnd}
                className={dragging?.taskId===task.id ? 'task-dragging' : ''}
              >
                <TaskCard task={task} boardId={activeBoard.id} groupId={group.id} groups={activeBoard.groups}/>
              </div>
            ))}

            {/* Add task inline */}
            {addingTask === group.id ? (
              <div className="board-col__add-task">
                <input
                  autoFocus
                  className="board-col__add-input"
                  placeholder="Task title…"
                  value={newTaskTitle}
                  onChange={e => setNewTaskTitle(e.target.value)}
                  onKeyDown={e => {
                    if (e.key==='Enter') handleAddTask(group.id);
                    if (e.key==='Escape') { setAddingTask(null); setNewTaskTitle(''); }
                  }}
                />
                <div className="board-col__add-actions">
                  <button className="btn-primary-sm" onClick={() => handleAddTask(group.id)}>Add</button>
                  <button className="btn-ghost-sm" onClick={() => { setAddingTask(null); setNewTaskTitle(''); }}>Cancel</button>
                </div>
              </div>
            ) : (
              <button className="board-col__add-btn" onClick={() => setAddingTask(group.id)}>
                <Plus size={14}/> Add task
              </button>
            )}
          </div>
        </div>
      ))}

      {/* Add Group */}
      <div className="board-add-col">
        {addingGroup ? (
          <div className="board-add-col__form">
            <input
              autoFocus
              className="board-col__add-input"
              placeholder="Group name…"
              value={newGroupName}
              onChange={e => setNewGroupName(e.target.value)}
              onKeyDown={e => { if(e.key==='Enter') handleAddGroup(); if(e.key==='Escape') setAddingGroup(false); }}
            />
            <div className="board-col__add-actions">
              <button className="btn-primary-sm" onClick={handleAddGroup}>Add</button>
              <button className="btn-ghost-sm" onClick={() => setAddingGroup(false)}>Cancel</button>
            </div>
          </div>
        ) : (
          <button className="board-add-col__btn" onClick={() => setAddingGroup(true)}>
            <Plus size={16}/> Add Group
          </button>
        )}
      </div>
    </div>
  );
}
