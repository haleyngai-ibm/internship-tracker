import React, { useState, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { UserProfile } from '../types';
import './ProfilePage.scss';

const FIELD_CONFIG: {
  key: keyof Omit<UserProfile, 'photoUrl'>;
  label: string;
  placeholder: string;
  type?: string;
}[] = [
  { key: 'name',     label: 'Full Name',       placeholder: 'e.g. Haley Ngai' },
  { key: 'email',    label: 'IBM Email',        placeholder: 'e.g. haley.ngai@ibm.com', type: 'email' },
  { key: 'role',     label: 'Role / Title',     placeholder: 'e.g. UX Design Intern' },
  { key: 'team',     label: 'IBM Team',         placeholder: 'e.g. IBM Bob Team' },
  { key: 'manager',  label: 'Manager',          placeholder: 'e.g. Jane Smith' },
  { key: 'location', label: 'Location',         placeholder: 'e.g. New York, NY' },
  { key: 'linkedin', label: 'LinkedIn URL',     placeholder: 'e.g. linkedin.com/in/haley-ngai', type: 'url' },
];

const ProfilePage: React.FC = () => {
  const { profile, updateProfile } = useApp();
  const [form, setForm] = useState<UserProfile>({ ...profile });
  const [saved, setSaved] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const initials = profile.name
    .split(' ')
    .map((w) => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const url = ev.target?.result as string;
      setForm((p) => ({ ...p, photoUrl: url }));
    };
    reader.readAsDataURL(file);
  };

  const handleSave = () => {
    updateProfile(form);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const handleReset = () => {
    setForm({ ...profile });
    setSaved(false);
  };

  const isDirty = JSON.stringify(form) !== JSON.stringify(profile);

  return (
    <div className="profile-page">
      {/* ── Header ───────────────────────────────────────── */}
      <div className="profile-page__header">
        <h1>Profile</h1>
        <p>Manage your internship profile and contact information.</p>
      </div>

      <div className="profile-layout">
        {/* ── Left: photo card ─────────────────────────── */}
        <div className="profile-photo-card">
          <div className="profile-photo-card__avatar-wrap">
            <div className="profile-photo-card__avatar">
              {form.photoUrl
                ? <img src={form.photoUrl} alt={form.name} />
                : <span>{initials}</span>
              }
            </div>
            <button
              className="profile-photo-card__change-btn"
              onClick={() => fileRef.current?.click()}
              title="Change photo"
            >
              <svg viewBox="0 0 16 16" fill="none" width="14" height="14" aria-hidden="true">
                <path d="M10.5 2.5l3 3L5 14H2v-3L10.5 2.5z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/>
              </svg>
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              style={{ display: 'none' }}
              onChange={handlePhotoChange}
            />
          </div>
          <div className="profile-photo-card__name">{form.name || 'Your Name'}</div>
          <div className="profile-photo-card__role">{form.role || 'Your Role'}</div>
          <div className="profile-photo-card__team">{form.team || 'Your Team'}</div>
          {form.email && (
            <a href={`mailto:${form.email}`} className="profile-photo-card__email">
              {form.email}
            </a>
          )}
          {form.linkedin && (
            <a
              href={form.linkedin.startsWith('http') ? form.linkedin : `https://${form.linkedin}`}
              target="_blank"
              rel="noopener noreferrer"
              className="profile-photo-card__linkedin"
            >
              <svg viewBox="0 0 16 16" fill="currentColor" width="14" height="14" aria-hidden="true">
                <path d="M0 1.146C0 .513.526 0 1.175 0h13.65C15.474 0 16 .513 16 1.146v13.708c0 .633-.526 1.146-1.175 1.146H1.175C.526 16 0 15.487 0 14.854V1.146zm4.943 12.248V6.169H2.542v7.225h2.401zm-1.2-8.212c.837 0 1.358-.554 1.358-1.248-.015-.709-.52-1.248-1.342-1.248-.822 0-1.359.54-1.359 1.248 0 .694.521 1.248 1.327 1.248h.016zm4.908 8.212V9.359c0-.216.016-.432.08-.586.173-.431.568-.878 1.232-.878.869 0 1.216.662 1.216 1.634v3.865h2.401V9.25c0-2.22-1.184-3.252-2.764-3.252-1.274 0-1.845.7-2.165 1.193v.025h-.016a5.54 5.54 0 0 1 .016-.025V6.169h-2.4c.03.678 0 7.225 0 7.225h2.4z"/>
              </svg>
              LinkedIn
            </a>
          )}
        </div>

        {/* ── Right: edit form ─────────────────────────── */}
        <div className="profile-form-card">
          <div className="profile-form-card__title">Edit Information</div>

          <div className="profile-form-grid">
            {FIELD_CONFIG.map(({ key, label, placeholder, type }) => (
              <div className="profile-form-field" key={key}>
                <label htmlFor={`pf-${key}`}>{label}</label>
                <input
                  id={`pf-${key}`}
                  type={type ?? 'text'}
                  placeholder={placeholder}
                  value={(form[key] as string) ?? ''}
                  onChange={(e) => setForm((p) => ({ ...p, [key]: e.target.value }))}
                />
              </div>
            ))}
          </div>

          <div className="profile-form-card__actions">
            {saved && (
              <span className="profile-form-card__saved-badge">
                <svg viewBox="0 0 16 16" fill="none" width="13" height="13" aria-hidden="true">
                  <path d="M2 8l4 4 8-8" stroke="#0e6027" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                Changes saved
              </span>
            )}
            <button
              className="btn-secondary"
              onClick={handleReset}
              disabled={!isDirty}
            >
              Discard
            </button>
            <button
              className="btn-primary"
              onClick={handleSave}
              disabled={!isDirty}
            >
              Save Changes
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
