import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { NetworkContact } from '../types';
import './NetworkingPage.scss';

type Tab = 'Done' | 'Scheduled' | 'Chatting';

const TABS: Tab[] = ['Done', 'Scheduled', 'Chatting'];

const formatDate = (d: string) =>
  new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

const emptyContact = (): Omit<NetworkContact, 'id'> => ({
  name: '',
  role: '',
  ibmTeam: '',
  workOn: '',
  takeaways: ['', '', ''],
  date: new Date().toISOString().slice(0, 10),
  tab: 'Scheduled',
});

const TAB_STATUS_CLASS: Record<Tab, string> = {
  Done: 'tab-status-done',
  Scheduled: 'tab-status-scheduled',
  Chatting: 'tab-status-chatting',
};

const NetworkingPage: React.FC = () => {
  const { contacts, addContact, moveContactTab, removeContact } = useApp();
  const [activeTab, setActiveTab] = useState<Tab>('Done');
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState<Omit<NetworkContact, 'id'>>(emptyContact());

  const tabContacts = contacts.filter((c) => c.tab === activeTab);

  const handleTabMove = (id: string, newTab: Tab) => {
    moveContactTab(id, newTab);
  };

  const handleAddContact = () => {
    if (!form.name.trim()) return;
    const newContact: NetworkContact = {
      ...form,
      takeaways: [
        form.takeaways[0] || '',
        form.takeaways[1] || '',
        form.takeaways[2] || '',
      ],
      id: `n${Date.now()}`,
    };
    addContact(newContact);
    setForm(emptyContact());
    setShowModal(false);
  };

  const handleTakeawayChange = (index: 0 | 1 | 2, value: string) => {
    setForm((prev) => {
      const updated: [string, string, string] = [...prev.takeaways] as [string, string, string];
      updated[index] = value;
      return { ...prev, takeaways: updated };
    });
  };

  return (
    <div className="networking-page">
      <div className="networking-header">
        <h1>Networking</h1>
        <p>Track conversations, scheduled chats, and completed connections.</p>
      </div>

      <div className="networking-tabs">
        {TABS.map((tab) => {
          const count = contacts.filter((c) => c.tab === tab).length;
          return (
            <button
              key={tab}
              className={`networking-tab ${activeTab === tab ? 'networking-tab--active' : ''}`}
              onClick={() => setActiveTab(tab)}
            >
              <span>{tab}</span>
              <span className="networking-tab__count">{count}</span>
            </button>
          );
        })}
      </div>

      <div className="networking-toolbar">
        <span className="networking-count">
          {tabContacts.length} contact{tabContacts.length !== 1 ? 's' : ''} in <strong>{activeTab}</strong>
        </span>
        <button className="add-contact-btn" onClick={() => setShowModal(true)}>
          Add Contact
        </button>
      </div>

      <div className="networking-table-wrapper">
        <table className="networking-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>IBM Team</th>
              <th>What They Work On</th>
              <th>Takeaways</th>
              <th>Status</th>
              <th>Date Connected</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {tabContacts.length === 0 ? (
              <tr>
                <td colSpan={7} className="networking-table__empty">
                  No contacts in this tab yet.
                </td>
              </tr>
            ) : (
              tabContacts.map((contact) => (
                <tr key={contact.id}>
                  <td>
                    <div className="contact-name">{contact.name}</div>
                    <div className="contact-role">{contact.role}</div>
                  </td>
                  <td className="contact-team">{contact.ibmTeam}</td>
                  <td className="contact-work-on">{contact.workOn}</td>
                  <td>
                    <ul className="contact-takeaways">
                      {contact.takeaways.map((t, i) => (
                        <li key={i}>{t}</li>
                      ))}
                    </ul>
                  </td>
                  <td>
                    <select
                      className={`move-tab-select ${TAB_STATUS_CLASS[contact.tab]}`}
                      value={contact.tab}
                      onChange={(e) => handleTabMove(contact.id, e.target.value as Tab)}
                    >
                      {TABS.map((t) => (
                        <option key={t} value={t}>{t}</option>
                      ))}
                    </select>
                  </td>
                  <td className="contact-date">{formatDate(contact.date)}</td>
                  <td className="contact-remove-cell">
                    <button
                      className="contact-remove-btn"
                      title="Remove contact"
                      onClick={() => removeContact(contact.id)}
                    >
                      <svg viewBox="0 0 16 16" fill="none" width="14" height="14" aria-hidden="true">
                        <path d="M2 4h12M5 4V2h6v2M6 7v5M10 7v5M3 4l1 10h8L13 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-dialog modal-dialog--wide" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Add New Contact</h3>
              <button className="modal-close" onClick={() => setShowModal(false)}>×</button>
            </div>
            <div className="modal-body">
              {/* Row 1 */}
              <div className="modal-field">
                <label>Name *</label>
                <input
                  type="text"
                  placeholder="Full name"
                  value={form.name}
                  onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                />
              </div>
              <div className="modal-field">
                <label>Role / Title</label>
                <input
                  type="text"
                  placeholder="e.g. Senior UX Designer"
                  value={form.role}
                  onChange={(e) => setForm((p) => ({ ...p, role: e.target.value }))}
                />
              </div>
              {/* Row 2 */}
              <div className="modal-field">
                <label>IBM Team</label>
                <input
                  type="text"
                  placeholder="e.g. IBM Carbon Team"
                  value={form.ibmTeam}
                  onChange={(e) => setForm((p) => ({ ...p, ibmTeam: e.target.value }))}
                />
              </div>
              <div className="modal-field">
                <label>What They Work On</label>
                <input
                  type="text"
                  placeholder="e.g. Carbon component library"
                  value={form.workOn}
                  onChange={(e) => setForm((p) => ({ ...p, workOn: e.target.value }))}
                />
              </div>
              {/* Takeaways — full width */}
              <div className="modal-field modal-field--full modal-field--takeaways">
                <label>Takeaways</label>
                <div className="takeaway-inputs">
                  {([0, 1, 2] as const).map((i) => (
                    <div key={i} className="takeaway-input-row">
                      <span className="takeaway-bullet">{i + 1}</span>
                      <input
                        type="text"
                        placeholder={`Takeaway ${i + 1}`}
                        value={form.takeaways[i]}
                        onChange={(e) => handleTakeawayChange(i, e.target.value)}
                      />
                    </div>
                  ))}
                </div>
              </div>
              {/* Row 3 */}
              <div className="modal-field">
                <label>Date Connected</label>
                <input
                  type="date"
                  value={form.date}
                  onChange={(e) => setForm((p) => ({ ...p, date: e.target.value }))}
                />
              </div>
              <div className="modal-field">
                <label>Status</label>
                <select
                  value={form.tab}
                  onChange={(e) => setForm((p) => ({ ...p, tab: e.target.value as Tab }))}
                >
                  {TABS.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn-primary" onClick={handleAddContact}>Add Contact</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default NetworkingPage;
