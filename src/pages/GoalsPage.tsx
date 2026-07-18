import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Goal, GoalNumber, Task } from '../types';
import './GoalsPage.scss';

const GOAL_COLORS: Record<number, string> = {
  1: '#0F62FE',
  2: '#8A3FFC',
  3: '#009D9A',
  4: '#FF832B',
};

const DEFAULT_COLORS = ['#0F62FE', '#8A3FFC', '#009D9A', '#FF832B', '#DA1E28', '#0E6027', '#6929C4', '#9F1853'];

const formatDate = (d: string) =>
  new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

const getStatusClass = (status: string) => {
  if (status === 'Done') return 'done';
  if (status === 'In Progress') return 'in-progress';
  return 'todo';
};

// ── SVG icons ────────────────────────────────────────────────────────────────
const EditIcon = () => (
  <svg viewBox="0 0 16 16" fill="none" width="13" height="13" aria-hidden="true">
    <path d="M11.5 2.5l2 2L5 13H3v-2L11.5 2.5z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/>
  </svg>
);
const DeleteIcon = () => (
  <svg viewBox="0 0 16 16" fill="none" width="13" height="13" aria-hidden="true">
    <path d="M2 4h12M5 4V2h6v2M6 7v5M10 7v5M3 4l1 10h8L13 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

// ── Goal edit modal ───────────────────────────────────────────────────────────
interface GoalModalProps {
  goal: Omit<Goal, 'id'>;
  title: string;
  onSave: (g: Omit<Goal, 'id'>) => void;
  onClose: () => void;
}

const GoalModal: React.FC<GoalModalProps> = ({ goal, title, onSave, onClose }) => {
  const [form, setForm] = useState<Omit<Goal, 'id'>>({ ...goal, topics: [...goal.topics] });
  const [topicInput, setTopicInput] = useState('');

  const addTopic = () => {
    const t = topicInput.trim();
    if (t && !form.topics.includes(t)) {
      setForm((p) => ({ ...p, topics: [...p.topics, t] }));
    }
    setTopicInput('');
  };

  const removeTopic = (t: string) =>
    setForm((p) => ({ ...p, topics: p.topics.filter((x) => x !== t) }));

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-dialog" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>{title}</h3>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>
        <div className="task-modal-body">
          <div className="task-modal-field task-modal-field--full">
            <label>Goal Title *</label>
            <input
              type="text"
              placeholder="e.g. Core Learning"
              value={form.title}
              onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
            />
          </div>
          <div className="task-modal-field task-modal-field--full">
            <label>Description</label>
            <textarea
              placeholder="What does this goal cover?"
              value={form.description}
              onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
            />
          </div>
          <div className="task-modal-field task-modal-field--full">
            <label>Color</label>
            <div className="goal-color-picker">
              {DEFAULT_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  className={`goal-color-swatch ${form.color === c ? 'goal-color-swatch--active' : ''}`}
                  style={{ background: c }}
                  onClick={() => setForm((p) => ({ ...p, color: c }))}
                  title={c}
                />
              ))}
              <input
                type="color"
                value={form.color}
                onChange={(e) => setForm((p) => ({ ...p, color: e.target.value }))}
                title="Custom color"
                className="goal-color-custom"
              />
            </div>
          </div>
          <div className="task-modal-field task-modal-field--full">
            <label>Topics / Tags</label>
            <div className="goal-topics-input">
              <input
                type="text"
                placeholder="Add a topic and press Enter"
                value={topicInput}
                onChange={(e) => setTopicInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addTopic(); } }}
              />
              <button type="button" className="goal-topic-add-btn" onClick={addTopic}>Add</button>
            </div>
            <div className="goal-topics-chips">
              {form.topics.map((t) => (
                <span key={t} className="goal-topic-chip">
                  {t}
                  <button type="button" onClick={() => removeTopic(t)}>×</button>
                </span>
              ))}
            </div>
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn-primary" onClick={() => { if (form.title.trim()) onSave(form); }}>
            Save Goal
          </button>
        </div>
      </div>
    </div>
  );
};

// ── Delete confirm ────────────────────────────────────────────────────────────
const DeleteConfirm: React.FC<{ name: string; onConfirm: () => void; onClose: () => void }> = ({ name, onConfirm, onClose }) => (
  <div className="modal-overlay" onClick={onClose}>
    <div className="modal-dialog modal-dialog--narrow" onClick={(e) => e.stopPropagation()}>
      <div className="modal-header modal-header--danger">
        <h3>Delete Goal</h3>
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

// ── Goal card ─────────────────────────────────────────────────────────────────
interface GoalCardProps {
  goal: Goal;
  tasks: Task[];
  onEdit: (g: Goal) => void;
  onDelete: (g: Goal) => void;
}

const GoalCard: React.FC<GoalCardProps> = ({ goal, tasks, onEdit, onDelete }) => {
  const [expanded, setExpanded] = useState(true);
  const color = goal.color || GOAL_COLORS[goal.id as GoalNumber] || '#0F62FE';
  const goalTasks = tasks.filter((t) => t.goals.includes(goal.id as GoalNumber));
  const done = goalTasks.filter((t) => t.status === 'Done').length;
  const total = goalTasks.length;
  const pct = total > 0 ? Math.round((done / total) * 100) : 0;

  return (
    <div className="goal-card">
      <div className="goal-card__header" onClick={() => setExpanded(!expanded)}>
        <div className="goal-card__color-stripe" style={{ background: color }} />
        {/* Numbered circle badge — outlined only, no fill */}
        <span className="goal-card__goal-badge" style={{ borderColor: color, color }} aria-label={`Goal ${goal.id}`}>
          {goal.id}
        </span>
        <div className="goal-card__title-block">
          <h3 className="goal-card__title">{goal.title}</h3>
          <div className="goal-card__topics">
            {goal.topics.map((t) => (
              <span key={t} className="goal-card__topic-tag">{t}</span>
            ))}
          </div>
        </div>
        <div className="goal-card__progress-section">
          <div className="goal-card__progress-bar-track">
            <div
              className="goal-card__progress-bar-fill"
              style={{ width: `${pct}%`, background: color }}
            />
          </div>
          <span className="goal-card__progress-text">{pct}%</span>
        </div>
        {/* Edit / Delete — stop propagation so they don't toggle expand */}
        <div className="goal-card__actions" onClick={(e) => e.stopPropagation()}>
          <button
            className="row-action-btn row-action-btn--edit goal-action-btn"
            title="Edit goal"
            onClick={() => onEdit(goal)}
          >
            <EditIcon />
          </button>
          <button
            className="row-action-btn row-action-btn--delete goal-action-btn goal-action-btn--delete"
            title="Delete goal"
            onClick={() => onDelete(goal)}
          >
            <DeleteIcon />
          </button>
        </div>
        <span className={`goal-card__chevron ${expanded ? 'goal-card__chevron--open' : ''}`} />
      </div>

      {expanded && (
        <div className="goal-card__body">
          <p className="goal-card__description">{goal.description}</p>
          <div className="goal-card__tasks-section">
            <p className="goal-card__tasks-title">
              Linked Tasks ({done}/{total} complete)
            </p>
            {goalTasks.length === 0 ? (
              <span className="goal-card__no-tasks">No tasks linked to this goal yet.</span>
            ) : (
              goalTasks.map((task) => {
                const sc = getStatusClass(task.status);
                return (
                  <div key={task.id} className="goal-task-row">
                    <span className={`goal-task-row__status goal-task-row__status--${sc}`} />
                    <span className="goal-task-row__name">{task.name}</span>
                    <span className={`goal-task-row__badge goal-task-row__badge--${sc}`}>
                      {task.status}
                    </span>
                    <span className="goal-task-row__due">{formatDate(task.dueDate)}</span>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
};

// ── Page ──────────────────────────────────────────────────────────────────────
const GoalsPage: React.FC = () => {
  const { tasks, goals, addGoal, updateGoal, removeGoal } = useApp();

  const [showAdd, setShowAdd]       = useState(false);
  const [editGoal, setEditGoal]     = useState<Goal | null>(null);
  const [deleteGoal, setDeleteGoal] = useState<Goal | null>(null);

  const overallDone  = tasks.filter((t) => t.status === 'Done').length;
  const overallTotal = tasks.length;

  // Next available goal id (max existing + 1, capped display-wise)
  const nextId = (Math.max(0, ...goals.map((g) => g.id)) + 1) as GoalNumber;

  const handleAdd = (form: Omit<Goal, 'id'>) => {
    addGoal({ ...form, id: nextId });
    setShowAdd(false);
  };

  const handleUpdate = (form: Omit<Goal, 'id'>) => {
    if (!editGoal) return;
    updateGoal({ ...form, id: editGoal.id });
    setEditGoal(null);
  };

  const handleDelete = () => {
    if (!deleteGoal) return;
    removeGoal(deleteGoal.id);
    setDeleteGoal(null);
  };

  return (
    <div className="goals-page">
      <div className="goals-header">
        <div>
          <h1>Internship Goals</h1>
          <p>{overallDone} of {overallTotal} tasks completed across all goals</p>
        </div>
        <button className="add-task-btn" onClick={() => setShowAdd(true)}>
          Add Goal
        </button>
      </div>

      <div className="goals-grid">
        {goals.map((goal) => (
          <GoalCard
            key={goal.id}
            goal={goal}
            tasks={tasks}
            onEdit={setEditGoal}
            onDelete={setDeleteGoal}
          />
        ))}
      </div>

      {showAdd && (
        <GoalModal
          goal={{ title: '', description: '', topics: [], color: '#0F62FE' }}
          title="Add New Goal"
          onSave={handleAdd}
          onClose={() => setShowAdd(false)}
        />
      )}
      {editGoal && (
        <GoalModal
          goal={editGoal}
          title="Edit Goal"
          onSave={handleUpdate}
          onClose={() => setEditGoal(null)}
        />
      )}
      {deleteGoal && (
        <DeleteConfirm
          name={deleteGoal.title}
          onConfirm={handleDelete}
          onClose={() => setDeleteGoal(null)}
        />
      )}
    </div>
  );
};

export default GoalsPage;
