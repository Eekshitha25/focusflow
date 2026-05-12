import React, { useState, useEffect } from 'react';
import { X, Calendar, Tag, User, Flag, CheckSquare, Plus, Trash2, Check } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import './TaskModal.css';

const PRIORITIES = ['low','medium','high','critical'];
const STATUSES   = ['todo','in_progress','done','blocked'];
const STATUS_LABELS = { todo:'To Do', in_progress:'In Progress', done:'Done', blocked:'Blocked' };
const PRIORITY_COLORS = { critical:'#ff4d6d', high:'#ff8c42', medium:'#ffc857', low:'#43e6b5' };

export default function TaskModal({ task, boardId, groupId, groups, onClose }) {
  const { state, dispatch, getMember } = useApp();
  const [form, setForm] = useState({ ...task });
  const [newSubtask, setNewSubtask] = useState('');
  const [newTag, setNewTag] = useState('');
  const [dirty, setDirty] = useState(false);

  // Close on Escape
  useEffect(() => {
    const h = e => { if(e.key==='Escape') onClose(); };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [onClose]);

  const update = patch => { setForm(f => ({ ...f, ...patch })); setDirty(true); };

  const save = () => {
    dispatch({ type: 'UPDATE_TASK', payload: { boardId, taskId: task.id, updates: form } });
    setDirty(false);
  };

  const addSubtask = () => {
    if (!newSubtask.trim()) return;
    update({ subtasks: [...(form.subtasks||[]), { id: `s${Date.now()}`, title: newSubtask.trim(), done: false }] });
    setNewSubtask('');
  };

  const toggleSubtask = id => {
    update({ subtasks: form.subtasks.map(s => s.id===id ? { ...s, done: !s.done } : s) });
  };

  const removeSubtask = id => {
    update({ subtasks: form.subtasks.filter(s => s.id!==id) });
  };

  const addTag = () => {
    const t = newTag.trim().toLowerCase();
    if (!t || form.tags?.includes(t)) return;
    update({ tags: [...(form.tags||[]), t] });
    setNewTag('');
  };

  const removeTag = tag => update({ tags: form.tags.filter(t => t!==tag) });

  const toggleAssignee = uid => {
    const current = form.assignees || [];
    update({ assignees: current.includes(uid) ? current.filter(id=>id!==uid) : [...current, uid] });
  };

  const doneCount = form.subtasks?.filter(s=>s.done).length || 0;
  const totalCount = form.subtasks?.length || 0;
  const computedProgress = totalCount > 0 ? Math.round((doneCount/totalCount)*100) : form.progress || 0;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className="modal__header">
          <div className="modal__status-row">
            <select
              className="modal__status-sel"
              value={form.status}
              onChange={e => update({ status: e.target.value })}
              style={{ color: form.status==='done' ? '#43e6b5' : form.status==='blocked' ? '#ff4d6d' : 'inherit' }}
            >
              {STATUSES.map(s => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
            </select>
            <div className="modal__priority-sel-wrap">
              {PRIORITIES.map(p => (
                <button
                  key={p}
                  className={`modal__priority-btn ${form.priority===p?'active':''}`}
                  style={form.priority===p ? { background: PRIORITY_COLORS[p]+'22', color: PRIORITY_COLORS[p] } : {}}
                  onClick={() => update({ priority: p })}
                >
                  <Flag size={11}/>
                  {p.charAt(0).toUpperCase()+p.slice(1)}
                </button>
              ))}
            </div>
          </div>
          <button className="modal__close" onClick={onClose}><X size={18}/></button>
        </div>

        {/* Title */}
        <div className="modal__body">
          <input
            className="modal__title-input"
            value={form.title}
            onChange={e => update({ title: e.target.value })}
            placeholder="Task title…"
          />

          {/* Description */}
          <textarea
            className="modal__desc"
            placeholder="Add a description…"
            value={form.description || ''}
            onChange={e => update({ description: e.target.value })}
            rows={3}
          />

          {/* Progress */}
          {totalCount > 0 && (
            <div className="modal__progress-section">
              <div className="modal__section-label">Progress · {computedProgress}%</div>
              <div className="modal__progress-bar">
                <div className="modal__progress-fill" style={{ width: `${computedProgress}%` }}/>
              </div>
            </div>
          )}

          <div className="modal__grid">
            {/* Assignees */}
            <div className="modal__field">
              <div className="modal__field-label"><User size={13}/> Assignees</div>
              <div className="modal__assignees">
                {state.members.map(m => (
                  <button
                    key={m.id}
                    className={`modal__assignee-chip ${form.assignees?.includes(m.id)?'active':''}`}
                    onClick={() => toggleAssignee(m.id)}
                    style={form.assignees?.includes(m.id) ? { borderColor: m.color, background: m.color+'22' } : {}}
                  >
                    <span className="modal__assignee-dot" style={{ background: m.color }}/>
                    {m.name.split(' ')[0]}
                  </button>
                ))}
              </div>
            </div>

            {/* Due Date */}
            <div className="modal__field">
              <div className="modal__field-label"><Calendar size={13}/> Due Date</div>
              <input
                type="date"
                className="modal__date-input"
                value={form.dueDate || ''}
                onChange={e => update({ dueDate: e.target.value })}
              />
            </div>

            {/* Move to group */}
            {groups && (
              <div className="modal__field">
                <div className="modal__field-label">Group</div>
                <select
                  className="modal__select"
                  value={groupId}
                  onChange={e => {
                    if (e.target.value !== groupId) {
                      dispatch({ type: 'MOVE_TASK', payload: { boardId, fromGroupId: groupId, toGroupId: e.target.value, taskId: task.id }});
                      onClose();
                    }
                  }}
                >
                  {groups.map(g => <option key={g.id} value={g.id}>{g.name}</option>)}
                </select>
              </div>
            )}

            {/* Progress manual */}
            <div className="modal__field">
              <div className="modal__field-label">Manual Progress %</div>
              <input
                type="number" min="0" max="100"
                className="modal__number-input"
                value={form.progress || 0}
                onChange={e => update({ progress: Math.min(100, Math.max(0, +e.target.value)) })}
              />
            </div>
          </div>

          {/* Tags */}
          <div className="modal__section">
            <div className="modal__section-label"><Tag size={13}/> Tags</div>
            <div className="modal__tags">
              {form.tags?.map(tag => (
                <span key={tag} className="modal__tag">
                  {tag}
                  <button onClick={() => removeTag(tag)}><X size={10}/></button>
                </span>
              ))}
              <div className="modal__tag-add">
                <input
                  placeholder="Add tag…"
                  value={newTag}
                  onChange={e => setNewTag(e.target.value)}
                  onKeyDown={e => { if(e.key==='Enter') addTag(); }}
                  className="modal__tag-input"
                />
                <button onClick={addTag}><Plus size={12}/></button>
              </div>
            </div>
          </div>

          {/* Subtasks */}
          <div className="modal__section">
            <div className="modal__section-label"><CheckSquare size={13}/> Subtasks ({doneCount}/{totalCount})</div>
            <div className="modal__subtasks">
              {form.subtasks?.map(s => (
                <div key={s.id} className={`modal__subtask ${s.done?'done':''}`}>
                  <button className="modal__subtask-check" onClick={() => toggleSubtask(s.id)}>
                    {s.done ? <Check size={12}/> : <span/>}
                  </button>
                  <span className="modal__subtask-title">{s.title}</span>
                  <button className="modal__subtask-del" onClick={() => removeSubtask(s.id)}>
                    <Trash2 size={11}/>
                  </button>
                </div>
              ))}
              <div className="modal__subtask-add">
                <input
                  placeholder="Add subtask…"
                  value={newSubtask}
                  onChange={e => setNewSubtask(e.target.value)}
                  onKeyDown={e => { if(e.key==='Enter') addSubtask(); }}
                  className="modal__subtask-input"
                />
                <button className="modal__subtask-add-btn" onClick={addSubtask}><Plus size={14}/></button>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="modal__footer">
          <button className="modal__cancel-btn" onClick={onClose}>Cancel</button>
          <button className={`modal__save-btn ${dirty?'dirty':''}`} onClick={save}>
            {dirty ? 'Save Changes' : 'Saved'}
          </button>
        </div>
      </div>
    </div>
  );
}
