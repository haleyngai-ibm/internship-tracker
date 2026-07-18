import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useApp } from '../context/AppContext';
import { Task, TaskStatus, TaskPriority } from '../types';
import './TasksPage.scss';

const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const DAYS   = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];

const statusClass = (s: TaskStatus) => {
  if (s === 'Done') return 'done';
  if (s === 'In Progress') return 'in-progress';
  return 'todo';
};

// ── SVG icons ────────────────────────────────────────────────────────────────
const DeleteIcon = () => (
  <svg viewBox="0 0 16 16" fill="none" width="14" height="14" aria-hidden="true">
    <path d="M2 4h12M5 4V2h6v2M6 7v5M10 7v5M3 4l1 10h8L13 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

// ── Inline-editable cell (Notion-style) ───────────────────────────────────────
const InlineText: React.FC<{
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  strikethrough?: boolean;
  className?: string;
}> = ({ value, onChange, placeholder, strikethrough, className }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [focused, setFocused] = useState(false);

  // sync external value in when not focused
  useEffect(() => {
    if (!focused && ref.current && ref.current.textContent !== value) {
      ref.current.textContent = value;
    }
  }, [value, focused]);

  return (
    <div
      ref={ref}
      contentEditable
      suppressContentEditableWarning
      className={`inline-cell ${strikethrough ? 'inline-cell--strike' : ''} ${className ?? ''}`}
      data-placeholder={placeholder}
      onFocus={() => setFocused(true)}
      onBlur={(e) => {
        setFocused(false);
        const v = e.currentTarget.textContent ?? '';
        if (v !== value) onChange(v);
      }}
      onKeyDown={(e) => {
        if (e.key === 'Enter') { e.preventDefault(); (e.currentTarget as HTMLElement).blur(); }
      }}
    />
  );
};

// ── Notion-style task row ─────────────────────────────────────────────────────
const TaskRow: React.FC<{
  task: Task;
  onUpdate: (t: Task) => void;
  onDelete: (t: Task) => void;
}> = ({ task, onUpdate, onDelete }) => {
  const sc = statusClass(task.status);
  const isDone = task.status === 'Done';

  const patch = useCallback((fields: Partial<Task>) => {
    onUpdate({ ...task, ...fields });
  }, [task, onUpdate]);

  return (
    <tr className={`notion-row ${isDone ? 'notion-row--done' : ''}`}>
      {/* Checkbox */}
      <td className="notion-cell notion-cell--check">
        <button
          className={`notion-checkbox ${isDone ? 'notion-checkbox--checked' : ''}`}
          onClick={() => patch({ status: isDone ? 'To Do' : 'Done' })}
          title={isDone ? 'Mark incomplete' : 'Mark done'}
          aria-label={isDone ? 'Mark incomplete' : 'Mark done'}
        >
          {isDone && (
            <svg viewBox="0 0 12 12" fill="none" width="10" height="10" aria-hidden="true">
              <path d="M1.5 6L4.5 9L10.5 3" stroke="#fff" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          )}
        </button>
      </td>

      {/* Task name — inline editable */}
      <td className="notion-cell notion-cell--name">
        <InlineText
          value={task.name}
          onChange={(v) => patch({ name: v })}
          placeholder="Task name…"
          strikethrough={isDone}
        />
      </td>

      {/* Status select */}
      <td className="notion-cell">
        <select
          className={`status-select status-select--${sc}`}
          value={task.status}
          onChange={(e) => patch({ status: e.target.value as TaskStatus })}
        >
          <option value="To Do">To Do</option>
          <option value="In Progress">In Progress</option>
          <option value="Done">Done</option>
        </select>
      </td>

      {/* Due date — native date input */}
      <td className="notion-cell notion-cell--date">
        <input
          type="date"
          className="inline-date"
          value={task.dueDate}
          onChange={(e) => patch({ dueDate: e.target.value })}
          title="Click to change date"
        />
      </td>

      {/* Actions */}
      <td className="notion-cell notion-cell--actions">
        <button className="row-action-btn row-action-btn--delete" title="Delete task" onClick={() => onDelete(task)}>
          <DeleteIcon />
        </button>
      </td>
    </tr>
  );
};

// ── Inline add row ────────────────────────────────────────────────────────────
const AddRow: React.FC<{
  priority: TaskPriority;
  onAdd: (t: Task) => void;
}> = ({ priority, onAdd }) => {
  const [name, setName] = useState('');

  const commit = () => {
    const trimmed = name.trim();
    if (!trimmed) return;
    onAdd({
      id: `t${Date.now()}`,
      name: trimmed,
      goals: [],
      status: 'To Do',
      dueDate: new Date().toISOString().slice(0, 10),
      notes: '',
      priority,
    });
    setName('');
  };

  return (
    <tr className="add-inline-row">
      <td className="notion-cell notion-cell--check" />
      <td className="notion-cell notion-cell--name" colSpan={3}>
        <input
          className="add-inline-input"
          type="text"
          placeholder="+ Type a task name and press Enter…"
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') { e.preventDefault(); commit(); }
            if (e.key === 'Escape') setName('');
          }}
          onBlur={commit}
        />
      </td>
      <td className="notion-cell notion-cell--actions" />
    </tr>
  );
};

// ── Task list (Notion-style table) ────────────────────────────────────────────
const TaskList: React.FC<{
  tasks: Task[];
  priority: TaskPriority;
  onUpdate: (t: Task) => void;
  onDelete: (t: Task) => void;
  onAdd: (t: Task) => void;
}> = ({ tasks, priority, onUpdate, onDelete, onAdd }) => (
  <div className="notion-table-wrapper">
    <table className="notion-table">
      <thead>
        <tr>
          <th style={{ width: 36 }}></th>
          <th>Task Name</th>
          <th>Status</th>
          <th>Due Date</th>
          <th style={{ width: 40 }}></th>
        </tr>
      </thead>
      <tbody>
        {tasks.map((t) => (
          <TaskRow key={t.id} task={t} onUpdate={onUpdate} onDelete={onDelete} />
        ))}
        <AddRow priority={priority} onAdd={onAdd} />
      </tbody>
    </table>
  </div>
);

// ── Delete confirm modal ──────────────────────────────────────────────────────
const DeleteConfirm: React.FC<{ name: string; onConfirm: () => void; onClose: () => void }> = ({ name, onConfirm, onClose }) => (
  <div className="modal-overlay" onClick={onClose}>
    <div className="modal-dialog modal-dialog--narrow" onClick={(e) => e.stopPropagation()}>
      <div className="modal-header modal-header--danger">
        <h3>Delete Task</h3>
        <button className="modal-close" onClick={onClose}>×</button>
      </div>
      <div className="confirm-body">
        <p>Are you sure you want to delete <strong>"{name}"</strong>? This cannot be undone.</p>
      </div>
      <div className="modal-footer">
        <button className="btn-secondary" onClick={onClose}>Cancel</button>
        <button className="btn-danger" onClick={onConfirm}>Delete</button>
      </div>
    </div>
  </div>
);

// ── Calendar view ─────────────────────────────────────────────────────────────
const CalendarView: React.FC<{ tasks: Task[] }> = ({ tasks }) => {
  const today = new Date();
  const [year, setYear]   = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth());

  const firstDay  = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const tasksByDate: Record<string, Task[]> = {};
  tasks.forEach((t) => {
    const key = t.dueDate.slice(0, 10);
    if (!tasksByDate[key]) tasksByDate[key] = [];
    tasksByDate[key].push(t);
  });

  const cells: (number | null)[] = [
    ...Array(firstDay).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  const pad = (n: number) => String(n).padStart(2, '0');
  const todayStr = `${today.getFullYear()}-${pad(today.getMonth() + 1)}-${pad(today.getDate())}`;

  const prev = () => { if (month === 0) { setMonth(11); setYear((y) => y - 1); } else setMonth((m) => m - 1); };
  const next = () => { if (month === 11) { setMonth(0); setYear((y) => y + 1); } else setMonth((m) => m + 1); };

  return (
    <div className="cal-wrapper">
      <div className="cal-nav">
        <button className="cal-nav__btn" onClick={prev}>‹</button>
        <span className="cal-nav__label">{MONTHS[month]} {year}</span>
        <button className="cal-nav__btn" onClick={next}>›</button>
      </div>
      <div className="cal-grid">
        {DAYS.map((d) => (
          <div key={d} className="cal-day-header">{d}</div>
        ))}
        {cells.map((day, i) => {
          if (!day) return <div key={`e${i}`} className="cal-cell cal-cell--empty" />;
          const key = `${year}-${pad(month + 1)}-${pad(day)}`;
          const dayTasks = tasksByDate[key] ?? [];
          const isToday  = key === todayStr;
          return (
            <div key={key} className={`cal-cell ${isToday ? 'cal-cell--today' : ''}`}>
              <span className="cal-cell__num">{day}</span>
              <div className="cal-cell__tasks">
                {dayTasks.map((t) => (
                  <span
                    key={t.id}
                    className={`cal-task-chip cal-task-chip--${statusClass(t.status)}`}
                    title={t.name}
                  >
                    {t.name}
                  </span>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// ── Page ──────────────────────────────────────────────────────────────────────
const TasksPage: React.FC = () => {
  const { tasks, addTask, updateTask, removeTask } = useApp();

  const [deleteTask, setDeleteTaskSt] = useState<Task | null>(null);
  const [bottomTab, setBottomTab]     = useState<'calendar' | null>(null);

  const highPriority = tasks.filter((t) => t.priority === 'high');
  const lowPriority  = tasks.filter((t) => t.priority === 'low');

  const handleInlineUpdate = useCallback((t: Task) => updateTask(t), [updateTask]);
  const handleInlineAdd = useCallback((t: Task) => addTask(t), [addTask]);

  const handleDelete = () => {
    if (!deleteTask) return;
    removeTask(deleteTask.id);
    setDeleteTaskSt(null);
  };

  return (
    <div className="tasks-page">
      {/* ── Header ── */}
      <div className="tasks-header">
        <div>
          <h1>Tasks</h1>
          <p>Click any cell to edit inline.</p>
        </div>
      </div>

      {/* ── High Priority ── */}
      <div className="tasks-section">
        <div className="tasks-section__header">
          <h2 className="tasks-section__title">High Priority</h2>
        </div>
        <TaskList
          tasks={highPriority}
          priority="high"
          onUpdate={handleInlineUpdate}
          onDelete={setDeleteTaskSt}
          onAdd={handleInlineAdd}
        />
      </div>

      {/* ── Low Priority ── */}
      <div className="tasks-section">
        <div className="tasks-section__header">
          <h2 className="tasks-section__title">Low Priority</h2>
        </div>
        <TaskList
          tasks={lowPriority}
          priority="low"
          onUpdate={handleInlineUpdate}
          onDelete={setDeleteTaskSt}
          onAdd={handleInlineAdd}
        />
      </div>

      {/* ── Calendar toggle tab ── */}
      <div className="calendar-toggle-bar">
        <button
          className={`calendar-toggle-btn ${bottomTab === 'calendar' ? 'calendar-toggle-btn--active' : ''}`}
          onClick={() => setBottomTab(bottomTab === 'calendar' ? null : 'calendar')}
        >
          <svg viewBox="0 0 16 16" fill="none" width="14" height="14" aria-hidden="true">
            <rect x="1" y="2" width="14" height="13" rx="1.5" stroke="currentColor" strokeWidth="1.25"/>
            <path d="M1 6h14" stroke="currentColor" strokeWidth="1.25"/>
            <path d="M5 1v2M11 1v2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
          </svg>
          Calendar View
          <span className="calendar-toggle-chevron">{bottomTab === 'calendar' ? '▲' : '▼'}</span>
        </button>
      </div>

      {bottomTab === 'calendar' && (
        <div className="calendar-panel">
          <CalendarView tasks={tasks} />
        </div>
      )}

      {/* ── Modals ── */}
      {deleteTask && (
        <DeleteConfirm name={deleteTask.name} onConfirm={handleDelete} onClose={() => setDeleteTaskSt(null)} />
      )}
    </div>
  );
};

export default TasksPage;
