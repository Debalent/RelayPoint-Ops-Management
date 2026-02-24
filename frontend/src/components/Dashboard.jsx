/**
 * Dashboard.jsx — RelayPoint main dashboard view
 *
 * Sections:
 *  - KPI cards (occupancy, open tasks, avg response time, NPS)
 *  - Live task feed
 *  - Department health grid
 *  - AI Forecast card (ForecastCardWeb)
 */
import React, { useState } from 'react';
import ForecastCardWeb from './ForecastCardWeb';

// ─── Mock data ───────────────────────────────────────────────────────────────

const KPI_DATA = [
  {
    id: 'occupancy',
    label: 'Occupancy',
    value: '87%',
    delta: '+4%',
    up: true,
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
        <polyline points="9 22 9 12 15 12 15 22" />
      </svg>
    ),
    color: 'blue',
  },
  {
    id: 'open_tasks',
    label: 'Open Tasks',
    value: '24',
    delta: '-3',
    up: true,
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M9 11l3 3L22 4" />
        <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
      </svg>
    ),
    color: 'teal',
  },
  {
    id: 'response_time',
    label: 'Avg Response',
    value: '4.2 min',
    delta: '-1.1',
    up: true,
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="12" cy="12" r="10" />
        <polyline points="12 6 12 12 16 14" />
      </svg>
    ),
    color: 'blue',
  },
  {
    id: 'nps',
    label: 'Guest NPS',
    value: '72',
    delta: '+5',
    up: true,
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
      </svg>
    ),
    color: 'teal',
  },
];

const TASK_FEED = [
  { id: 't1', title: 'Room 412 — late checkout request', dept: 'Front Desk', priority: 'high', age: '2m', assignee: 'JL', status: 'open' },
  { id: 't2', title: 'Pool area towel restock', dept: 'Housekeeping', priority: 'medium', age: '8m', assignee: 'MR', status: 'in-progress' },
  { id: 't3', title: 'Valet ticket #1088 — vehicle retrieval', dept: 'Valet', priority: 'high', age: '11m', assignee: 'DP', status: 'open' },
  { id: 't4', title: 'Banquet Hall B HVAC temp complaint', dept: 'Engineering', priority: 'urgent', age: '14m', assignee: 'SW', status: 'open' },
  { id: 't5', title: 'Minibar restock — rooms 301–320', dept: 'F&B', priority: 'low', age: '22m', assignee: 'KA', status: 'in-progress' },
  { id: 't6', title: 'Airport shuttle pickup — 3:30pm', dept: 'Concierge', priority: 'medium', age: '35m', assignee: 'TC', status: 'completed' },
];

const DEPT_HEALTH = [
  { id: 'fd', name: 'Front Desk', health: 92, tasks: 6, staff: '4/4', color: 'teal' },
  { id: 'hk', name: 'Housekeeping', health: 74, tasks: 11, staff: '8/10', color: 'blue' },
  { id: 'fb', name: 'Food & Beverage', health: 88, tasks: 4, staff: '6/6', color: 'teal' },
  { id: 'eng', name: 'Engineering', health: 61, tasks: 3, staff: '2/3', color: 'warn' },
  { id: 'val', name: 'Valet', health: 83, tasks: 5, staff: '3/3', color: 'blue' },
  { id: 'con', name: 'Concierge', health: 95, tasks: 2, staff: '2/2', color: 'teal' },
];

// ─── Sub-components ──────────────────────────────────────────────────────────

function KpiCard({ kpi }) {
  return (
    <div className={`kpi-card card card--${kpi.color}`}>
      <div className="kpi-card__icon" aria-hidden="true">{kpi.icon}</div>
      <div className="kpi-card__body">
        <span className="kpi-card__label">{kpi.label}</span>
        <span className="kpi-card__value">{kpi.value}</span>
        <span className={`kpi-card__delta delta delta--${kpi.up ? 'up' : 'down'}`}>
          {kpi.up ? '▲' : '▼'} {kpi.delta} vs. yesterday
        </span>
      </div>
    </div>
  );
}

function TaskRow({ task }) {
  return (
    <div className={`task-row task-row--${task.status}`}>
      <span className={`priority-dot priority-dot--${task.priority}`} aria-label={task.priority} />
      <div className="task-row__body">
        <span className="task-row__title">{task.title}</span>
        <span className="task-row__meta">
          <span className="badge badge--dept">{task.dept}</span>
          <span className="task-row__age">{task.age} ago</span>
        </span>
      </div>
      <div className="task-row__right">
        <div className="task-row__assignee" title={task.assignee}>{task.assignee}</div>
        <span className={`badge badge--status badge--status-${task.status}`}>
          {task.status.replace('-', ' ')}
        </span>
      </div>
    </div>
  );
}

function DeptHealthCard({ dept }) {
  return (
    <div className="dept-card card">
      <div className="dept-card__header">
        <span className="dept-card__name">{dept.name}</span>
        <span className={`dept-card__health dept-card__health--${dept.color}`}>
          {dept.health}%
        </span>
      </div>
      <div className="dept-card__bar">
        <div
          className={`dept-card__bar-fill dept-card__bar-fill--${dept.color}`}
          style={{ width: `${dept.health}%` }}
        />
      </div>
      <div className="dept-card__stats">
        <span>{dept.tasks} tasks</span>
        <span>{dept.staff} staff</span>
      </div>
    </div>
  );
}

// ─── Dashboard root ──────────────────────────────────────────────────────────

export default function Dashboard() {
  const [taskFilter, setTaskFilter] = useState('all');

  const filteredTasks = taskFilter === 'all'
    ? TASK_FEED
    : TASK_FEED.filter(t => t.status === taskFilter);

  return (
    <div className="dashboard">
      {/* Section: KPIs */}
      <section className="dashboard__section" aria-labelledby="kpi-heading">
        <h2 id="kpi-heading" className="sr-only">Key Performance Indicators</h2>
        <div className="kpi-grid">
          {KPI_DATA.map(kpi => <KpiCard key={kpi.id} kpi={kpi} />)}
        </div>
      </section>

      {/* Section: Task Feed + Dept Health */}
      <div className="dashboard__row">
        <section className="dashboard__section dashboard__section--tasks" aria-labelledby="tasks-heading">
          <div className="section-header">
            <h2 id="tasks-heading" className="section-header__title">Live Task Feed</h2>
            <div className="task-filter-tabs" role="tablist">
              {['all', 'open', 'in-progress', 'completed'].map(f => (
                <button
                  key={f}
                  role="tab"
                  className={`tab-btn${taskFilter === f ? ' tab-btn--active' : ''}`}
                  aria-selected={taskFilter === f}
                  onClick={() => setTaskFilter(f)}
                >
                  {f === 'all' ? 'All' : f.replace('-', ' ')}
                </button>
              ))}
            </div>
          </div>
          <div className="task-feed" role="list">
            {filteredTasks.length === 0 ? (
              <p className="task-feed__empty">No tasks in this category.</p>
            ) : (
              filteredTasks.map(task => (
                <div key={task.id} role="listitem">
                  <TaskRow task={task} />
                </div>
              ))
            )}
          </div>
        </section>

        <section className="dashboard__section dashboard__section--depts" aria-labelledby="dept-heading">
          <div className="section-header">
            <h2 id="dept-heading" className="section-header__title">Department Health</h2>
          </div>
          <div className="dept-grid">
            {DEPT_HEALTH.map(dept => (
              <DeptHealthCard key={dept.id} dept={dept} />
            ))}
          </div>
        </section>
      </div>

      {/* Section: AI Forecast */}
      <section className="dashboard__section" aria-labelledby="forecast-heading">
        <h2 id="forecast-heading" className="sr-only">AI Demand Forecast</h2>
        <ForecastCardWeb />
      </section>
    </div>
  );
}
