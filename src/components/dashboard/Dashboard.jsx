import React from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, CartesianGrid } from 'recharts';
import { TrendingUp, CheckCircle2, Clock, AlertCircle, Users, Layers } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import './Dashboard.css';

const COLORS = ['#6c63ff','#ff6584','#43e6b5','#ffc857','#9a99c2'];

export default function Dashboard() {
  const { state, allTasks, getMember } = useApp();

  // Stats
  const total     = allTasks.length;
  const done      = allTasks.filter(t=>t.status==='done').length;
  const inProg    = allTasks.filter(t=>t.status==='in_progress').length;
  const overdue   = allTasks.filter(t=>t.dueDate && new Date(t.dueDate)<new Date() && t.status!=='done').length;
  const pct       = total > 0 ? Math.round((done/total)*100) : 0;

  // Tasks by status pie
  const statusData = [
    { name:'Done',        value: done },
    { name:'In Progress', value: inProg },
    { name:'To Do',       value: allTasks.filter(t=>t.status==='todo').length },
    { name:'Blocked',     value: allTasks.filter(t=>t.status==='blocked').length },
  ].filter(d=>d.value>0);

  // Tasks per board bar
  const boardData = state.boards
    .filter(b=>b.workspaceId===state.activeWorkspace)
    .map(b=>({ name: b.name.length>14 ? b.name.slice(0,12)+'…' : b.name, tasks: b.groups.flatMap(g=>g.tasks).length }));

  // Priority breakdown
  const prioData = ['critical','high','medium','low'].map(p=>({
    name: p.charAt(0).toUpperCase()+p.slice(1),
    value: allTasks.filter(t=>t.priority===p).length,
  }));

  // Workload per member
  const memberWorkload = state.members.map(m=>({
    name: m.name.split(' ')[0],
    tasks: allTasks.filter(t=>t.assignees?.includes(m.id)).length,
    done:  allTasks.filter(t=>t.assignees?.includes(m.id)&&t.status==='done').length,
  }));

  const stats = [
    { icon:<CheckCircle2 size={20}/>, label:'Completed',  value:done,   color:'#43e6b5', sub:`of ${total} total` },
    { icon:<Clock size={20}/>,        label:'In Progress', value:inProg, color:'#6c63ff', sub:'active tasks' },
    { icon:<AlertCircle size={20}/>,  label:'Overdue',     value:overdue,color:'#ff4d6d', sub:'need attention' },
    { icon:<TrendingUp size={20}/>,   label:'Completion',  value:`${pct}%`,color:'#ffc857',sub:'overall rate' },
  ];

  return (
    <div className="dashboard">
      {/* Stat cards */}
      <div className="dashboard__stats">
        {stats.map((s,i) => (
          <div key={i} className="stat-card" style={{ '--accent': s.color }}>
            <div className="stat-card__icon" style={{ background: s.color+'22', color: s.color }}>
              {s.icon}
            </div>
            <div className="stat-card__body">
              <div className="stat-card__value">{s.value}</div>
              <div className="stat-card__label">{s.label}</div>
              <div className="stat-card__sub">{s.sub}</div>
            </div>
            <div className="stat-card__glow" style={{ background: s.color }}/>
          </div>
        ))}
      </div>

      <div className="dashboard__charts">
        {/* Tasks by Board */}
        <div className="chart-card">
          <div className="chart-card__title">Tasks by Board</div>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={boardData} barSize={28}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)"/>
              <XAxis dataKey="name" tick={{ fill:'#5e5d8a', fontSize:11 }} axisLine={false} tickLine={false}/>
              <YAxis tick={{ fill:'#5e5d8a', fontSize:11 }} axisLine={false} tickLine={false}/>
              <Tooltip contentStyle={{ background:'#1e1e35', border:'1px solid rgba(255,255,255,0.1)', borderRadius:8, color:'#f0efff' }} cursor={false}/>
              <Bar dataKey="tasks" fill="#6c63ff" radius={[4,4,0,0]}/>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Status Pie */}
        <div className="chart-card">
          <div className="chart-card__title">Status Distribution</div>
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie data={statusData} cx="50%" cy="50%" innerRadius={50} outerRadius={75} dataKey="value" paddingAngle={3}>
                {statusData.map((_,i)=><Cell key={i} fill={COLORS[i%COLORS.length]}/>)}
              </Pie>
              <Tooltip contentStyle={{ background:'#1e1e35', border:'1px solid rgba(255,255,255,0.1)', borderRadius:8, color:'#f0efff' }}/>
            </PieChart>
          </ResponsiveContainer>
          <div className="chart-legend">
            {statusData.map((d,i)=>(
              <div key={d.name} className="chart-legend__item">
                <span className="chart-legend__dot" style={{ background:COLORS[i%COLORS.length] }}/>
                <span>{d.name}</span>
                <span className="chart-legend__val">{d.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Team Workload */}
        <div className="chart-card">
          <div className="chart-card__title">Team Workload</div>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={memberWorkload} barSize={20}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)"/>
              <XAxis dataKey="name" tick={{ fill:'#5e5d8a', fontSize:11 }} axisLine={false} tickLine={false}/>
              <YAxis tick={{ fill:'#5e5d8a', fontSize:11 }} axisLine={false} tickLine={false}/>
              <Tooltip contentStyle={{ background:'#1e1e35', border:'1px solid rgba(255,255,255,0.1)', borderRadius:8, color:'#f0efff' }} cursor={false}/>
              <Bar dataKey="tasks" name="Total" fill="#6c63ff" radius={[4,4,0,0]}/>
              <Bar dataKey="done"  name="Done"  fill="#43e6b5" radius={[4,4,0,0]}/>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Priority breakdown */}
        <div className="chart-card">
          <div className="chart-card__title">Priority Breakdown</div>
          <div className="priority-bars">
            {prioData.map((p,i)=>{
              const colors = ['#ff4d6d','#ff8c42','#ffc857','#43e6b5'];
              const pct = total>0 ? (p.value/total)*100 : 0;
              return (
                <div key={p.name} className="priority-row">
                  <span className="priority-row__label">{p.name}</span>
                  <div className="priority-row__bar-bg">
                    <div className="priority-row__bar-fill" style={{ width:`${pct}%`, background:colors[i] }}/>
                  </div>
                  <span className="priority-row__val">{p.value}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Recent tasks */}
      <div className="dashboard__recent">
        <div className="chart-card chart-card--wide">
          <div className="chart-card__title">Recent Activity</div>
          <div className="recent-tasks">
            {allTasks.slice(0,8).map(t=>{
              const board = state.boards.find(b=>b.id===t.boardId);
              return (
                <div key={t.id} className="recent-task">
                  <div className="recent-task__dot" style={{ background: board?.color||'#6c63ff' }}/>
                  <div className="recent-task__info">
                    <span className="recent-task__title">{t.title}</span>
                    <span className="recent-task__board">{t.boardName} · {t.groupName}</span>
                  </div>
                  <span className="recent-task__status" style={{
                    color: t.status==='done'?'#43e6b5':t.status==='in_progress'?'#6c63ff':'#9a99c2',
                    background: t.status==='done'?'#43e6b518':t.status==='in_progress'?'#6c63ff18':'#9a99c218',
                  }}>
                    {t.status.replace('_',' ')}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
