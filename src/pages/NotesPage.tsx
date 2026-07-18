import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Note } from '../types';
import './NotesPage.scss';

const formatDate = (d: string) =>
  new Date(d).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });

// ── Week range helper ─────────────────────────────────────────────────────────
const getWeekRange = (date: Date) => {
  const d = new Date(date);
  const day = d.getDay();
  const diffToMon = day === 0 ? -6 : 1 - day;
  const mon = new Date(d);
  mon.setDate(d.getDate() + diffToMon);
  const sun = new Date(mon);
  sun.setDate(mon.getDate() + 6);
  const fmt = (x: Date) =>
    x.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  return `${fmt(mon)} – ${fmt(sun)}`;
};

type NoteType = 'note' | 'journal';
const WEEK_DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

const emptyNote = () => ({
  title: '',
  body: '',
  date: new Date().toISOString().slice(0, 10),
  noteType: 'note' as NoteType,
  mon: '', tue: '', wed: '', thu: '', fri: '',
  reflection: '',
});

// ── Scrollable body textarea ──────────────────────────────────────────────────
const AutoTextarea: React.FC<{
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  className?: string;
}> = ({ value, onChange, placeholder, className }) => (
  <textarea
    className={className}
    value={value}
    placeholder={placeholder}
    onChange={(e) => onChange(e.target.value)}
  />
);

// ── Inline editable note card ─────────────────────────────────────────────────
const NoteCard: React.FC<{
  note: Note;
  onUpdate: (n: Note) => void;
  onDelete: (id: string) => void;
}> = ({ note, onUpdate, onDelete }) => {
  const patch = (fields: Partial<Note>) => onUpdate({ ...note, ...fields });

  return (
    <div className="note-card">
      <div className="note-card__header">
        <input
          className="note-card__title-input"
          value={note.title}
          placeholder="Note title…"
          onChange={(e) => patch({ title: e.target.value })}
        />
        <button
          className="note-card__delete-btn"
          onClick={() => onDelete(note.id)}
          title="Delete note"
        >
          ×
        </button>
      </div>
      <div className="note-card__meta">
        <span className="note-card__date">{formatDate(note.date)}</span>
      </div>
      {note.body !== undefined && <div className="note-card__divider" />}
      <AutoTextarea
        className="note-card__body-input"
        value={note.body}
        placeholder="Click to write a note…"
        onChange={(v) => patch({ body: v })}
      />
    </div>
  );
};

// ── Page ──────────────────────────────────────────────────────────────────────
const NotesPage: React.FC = () => {
  const { notes, addNote, removeNote, updateNote } = useApp();
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(emptyNote());

  const openModal = () => {
    setForm(emptyNote());
    setShowModal(true);
  };

  const handleAddNote = () => {
    if (form.noteType === 'note' && !form.title.trim()) return;
    if (form.noteType === 'journal') {
      const dayLines = WEEK_DAYS.map((day, i) => {
        const val = [form.mon, form.tue, form.wed, form.thu, form.fri][i];
        return val.trim() ? `${day}: ${val.trim()}` : '';
      }).filter(Boolean).join('\n');
      const reflectionLine = form.reflection.trim()
        ? `\nReflection: ${form.reflection.trim()}`
        : '';
      const body = dayLines + reflectionLine;
      const weekLabel = getWeekRange(new Date(form.date));
      addNote({
        id: `note${Date.now()}`,
        title: `Week of ${weekLabel}`,
        body,
        date: form.date,
      });
    } else {
      addNote({
        id: `note${Date.now()}`,
        title: form.title,
        body: form.body,
        date: form.date,
      });
    }
    setForm(emptyNote());
    setShowModal(false);
  };

  return (
    <div className="notes-page">
      <div className="notes-header">
        <div className="notes-header__text">
          <h1>Notes</h1>
          <p>{notes.length} note{notes.length !== 1 ? 's' : ''} saved</p>
        </div>
        <button className="add-note-btn" onClick={openModal}>
          Add Note
        </button>
      </div>

      {notes.length === 0 ? (
        <div style={{ color: '#8d8d8d', fontSize: '0.9375rem', fontStyle: 'italic', padding: '2rem 0' }}>
          No notes yet. Click "Add Note" to get started.
        </div>
      ) : (
        <div className="notes-grid">
          {notes.map((note) => (
            <NoteCard
              key={note.id}
              note={note}
              onUpdate={updateNote}
              onDelete={removeNote}
            />
          ))}
        </div>
      )}

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-dialog note-modal-dialog" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>New Note</h3>
              <button className="modal-close" onClick={() => setShowModal(false)}>×</button>
            </div>

            <div className="note-type-toggle">
              <button
                className={`note-type-btn ${form.noteType === 'note' ? 'note-type-btn--active' : ''}`}
                onClick={() => setForm((f) => ({ ...f, noteType: 'note' }))}
              >
                Quick Note
              </button>
              <button
                className={`note-type-btn ${form.noteType === 'journal' ? 'note-type-btn--active' : ''}`}
                onClick={() => setForm((f) => ({ ...f, noteType: 'journal' }))}
              >
                Weekly Journal
              </button>
            </div>

            <div className="note-modal-body">
              <div className="note-modal-field">
                <label>{form.noteType === 'journal' ? 'Week Starting' : 'Date'}</label>
                <input
                  type="date"
                  value={form.date}
                  onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
                />
                {form.noteType === 'journal' && form.date && (
                  <span className="note-week-label">
                    Week of {getWeekRange(new Date(form.date))}
                  </span>
                )}
              </div>

              {form.noteType === 'note' ? (
                <>
                  <div className="note-modal-field">
                    <label>Title *</label>
                    <input
                      type="text"
                      placeholder="Note title"
                      value={form.title}
                      onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                    />
                  </div>
                  <div className="note-modal-field">
                    <label>Body</label>
                    <textarea
                      placeholder="Write your note here..."
                      value={form.body}
                      onChange={(e) => setForm((f) => ({ ...f, body: e.target.value }))}
                    />
                  </div>
                </>
              ) : (
                <>
                  <div className="note-journal-days">
                    {(
                      [
                        { label: 'Monday',    key: 'mon' as const },
                        { label: 'Tuesday',   key: 'tue' as const },
                        { label: 'Wednesday', key: 'wed' as const },
                        { label: 'Thursday',  key: 'thu' as const },
                        { label: 'Friday',    key: 'fri' as const },
                      ] as const
                    ).map(({ label, key }) => (
                      <div className="note-modal-field note-journal-day-field" key={key}>
                        <label>{label}</label>
                        <input
                          type="text"
                          placeholder={`What happened ${label}?`}
                          value={form[key]}
                          onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
                        />
                      </div>
                    ))}
                  </div>
                  <div className="note-modal-field">
                    <label>Weekly Reflection</label>
                    <textarea
                      placeholder="What did you learn or want to carry forward?"
                      value={form.reflection}
                      onChange={(e) => setForm((f) => ({ ...f, reflection: e.target.value }))}
                    />
                  </div>
                </>
              )}
            </div>

            <div className="modal-footer">
              <button className="btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn-primary" onClick={handleAddNote}>Save Note</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default NotesPage;
