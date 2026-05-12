import React, { useState } from 'react';
import { ChevronDown, ChevronRight, Plus, Circle } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import TaskModal from '../tasks/TaskModal';
import './ListView.css';

const PRIORITY_COLORS = { critical:'#ff4d6d', high:'#ff8c42', medium:'#ffc857', low:'#43e6b5' };
const STATUS_LABELS = { todo:'To Do', in_progress:'In Progress', done:'Done', blocked:'Blocked' };
const STATUS_COLORS = { todo:'#9a99c2', in_progress:'#6c63ff', done:'#43e6b5', blocked:'#ff4d6d' };

export default function ListView() {
  const { activeBoard, dispatch, getMember } = useApp();
  const [collapsed, setCollapsed] = useState({});
  const [selected, setSelected] = useState([]);
  const [modalTask, setModalTask] = useState(null);
  const [newTaskGroup, setNewTaskGroup] = useState(null);
  const [newTaskTitle, setNewTaskTitle] = useState('');

  if (!activeBoard) return null;

  const toggleGroup = id => setCollapsed(c => ({ ...c, [id]: !c[id] }));
  const toggleSelect = id => setSelected(s => s.includes(id) ? s.filter(x=>x!==id) : [...s,id]);

  const handleAddTask = gid => {
    if (!newTaskTitle.trim()) return;
    dispatch({ type:'ADD_TASK', payload:{ boardId:activeBoard.id, groupId:gid, task:{ title:newTaskTitle.trim(), status:'todo', priority:'medium' } } });
    setNewTaskTitle(''); setNewTaskGroup(null);
  };

  return (
    <div className="list-view">
      {/* Column headers */}
      <div className="list-header">
        <div className="list-header__name">Task Name</div>
        <div className="list-header__col">Assignee</div>
        <div className="list-header__col">Due Date</div>
        <div className="list-header__col">Priority</div>
        <div className="list-header__col">Status</div>
        <div className="list-header__col">Progress</div>
      </div>

      {activeBoard.groups.map(group => (
        <div key={group.id} className="list-group">
          {/* Group row */}
          <div className="list-group__header" onClick={() => toggleGroup(group.id)}>
            <div className="list-group__toggle">
              {collapsed[group.id] ? <ChevronRight size={14}/> : <ChevronDown size={14}/>}
            </div>
            <span className="list-group__dot" style={{ background: group.color }}/>
            <span className="list-group__name">{group.name}</span>
            <span className="list-group__count">{group.tasks.length}</span>
          </div>

          {!collapsed[group.id] && (
            <>
              {group.tasks.map(task => (
                <div
                  key={task.id}
                  className={`list-row ${selected.includes(task.id)?'selected':''}`}
                  onClick={() => setModalTask({ task, groupId: group.id })}
                >
                  <div className="list-row__check" onClick={e => { e.stopPropagation(); toggleSelect(task.id); }}>
                    <div className={`list-row__checkbox ${selected.includes(task.id)?'checked':''}`}/>
                  </div>
                  <div className="list-row__name">
                    <span className="list-row__bar" style={{ background: PRIORITY_COLORS[task.priority] || '#9a99c2' }}/>
                    <span className="list-row__title">{task.title}</span>
                    {task.tags?.length > 0 && (
                      <div className="list-row__tags">
                        {task.tags.slice(0,2).map(t=><span key={t} className="list-row__tag">{t}</span>)}
                      </div>
                    )}
                  </div>
                  <div className="list-row__col">
                    <div className="list-row__assignees">
                      {task.assignees?.slice(0,3).map(uid => {
                        const m = getMember(uid);
                        return m ? <div key={uid} className="list-row__avatar" style={{background:m.color}} title={m.name}>{m.initials}</div> : null;
                      })}
                    </div>
                  </div>
                  <div className="list-row__col">
                    {task.dueDate && (
                      <span className={`list-row__due ${new Date(task.dueDate)<new Date()&&task.status!=='done'?'overdue':''}`}>
                        {new Date(task.dueDate).toLocaleDateString('en-US',{month:'short',day:'numeric'})}
                      </span>
                    )}
                  </div>
                  <div className="list-row__col">
                    <span className="list-row__priority" style={{ color: PRIORITY_COLORS[task.priority], background: PRIORITY_COLORS[task.priority]+'18' }}>
                      {task.priority}
                    </span>
                  </div>
                  <div className="list-row__col">
                    <span className="list-row__status" style={{ color: STATUS_COLORS[task.status], background: STATUS_COLORS[task.status]+'18' }}>
                      {STATUS_LABELS[task.status]}
                    </span>
                  </div>
                  <div className="list-row__col">
                    <div className="list-row__progress-wrap">
                      <div className="list-row__progress-bar">
                        <div className="list-row__progress-fill" style={{ width:`${task.progress||0}%` }}/>
                      </div>
                      <span>{task.progress||0}%</span>
                    </div>
                  </div>
                </div>
              ))}

              {/* Add task row */}
              {newTaskGroup === group.id ? (
                <div className="list-add-task">
                  <input
                    autoFocus
                    className="list-add-task__input"
                    placeholder="New task title…"
                    value={newTaskTitle}
                    onChange={e=>setNewTaskTitle(e.target.value)}
                    onKeyDown={e=>{ if(e.key==='Enter') handleAddTask(group.id); if(e.key==='Escape'){setNewTaskGroup(null);setNewTaskTitle('');} }}
                  />
                  <button className="btn-primary-sm" onClick={()=>handleAddTask(group.id)}>Add</button>
                  <button className="btn-ghost-sm" onClick={()=>{setNewTaskGroup(null);setNewTaskTitle('');}}>Cancel</button>
                </div>
              ) : (
                <button className="list-add-row" onClick={()=>setNewTaskGroup(group.id)}>
                  <Plus size={13}/> Add task
                </button>
              )}
            </>
          )}
        </div>
      ))}

      {modalTask && (
        <TaskModal {...modalTask} boardId={activeBoard.id} groups={activeBoard.groups} onClose={()=>setModalTask(null)}/>
      )}
    </div>
  );
}
