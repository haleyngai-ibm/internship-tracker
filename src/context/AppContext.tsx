import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  ReactNode,
} from 'react';
import { Task, NetworkContact, Note, UserProfile, Goal } from '../types';
import { INITIAL_TASKS, INITIAL_CONTACTS, INITIAL_NOTES, GOALS as INITIAL_GOALS } from '../data/initialData';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import {
  fetchTasks,
  fetchContacts,
  fetchNotes,
  upsertTask,
  upsertContact,
  upsertNote,
  updateTaskStatus,
  updateContactTab,
  deleteNote,
  deleteContact,
  deleteTask,
} from '../lib/db';

export type DbStatus = 'idle' | 'loading' | 'connected' | 'local' | 'error';

interface AppContextType {
  // ── Data ──────────────────────────────────────────────────
  tasks: Task[];
  goals: Goal[];
  contacts: NetworkContact[];
  notes: Note[];
  // ── Profile ───────────────────────────────────────────────
  profile: UserProfile;
  updateProfile: (updates: Partial<UserProfile>) => void;
  // ── Task mutations ─────────────────────────────────────────
  addTask: (task: Task) => Promise<void>;
  updateTask: (task: Task) => Promise<void>;
  removeTask: (id: string) => Promise<void>;
  updateStatus: (id: string, status: Task['status']) => Promise<void>;
  // ── Goal mutations (local-only) ────────────────────────────
  updateGoal: (goal: Goal) => void;
  removeGoal: (id: Goal['id']) => void;
  addGoal: (goal: Goal) => void;
  // ── Contact / Note mutations ───────────────────────────────
  addContact: (contact: NetworkContact) => Promise<void>;
  moveContactTab: (id: string, tab: NetworkContact['tab']) => Promise<void>;
  removeContact: (id: string) => Promise<void>;
  addNote: (note: Note) => Promise<void>;
  updateNote: (note: Note) => Promise<void>;
  removeNote: (id: string) => Promise<void>;
  // ── Navigation ────────────────────────────────────────────
  activePage: string;
  setActivePage: React.Dispatch<React.SetStateAction<string>>;
  // ── Supabase status ──────────────────────────────────────
  dbStatus: DbStatus;
  dbError: string | null;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const DEFAULT_PROFILE: UserProfile = {
  name: 'Haley Ngai',
  email: 'haley.ngai@ibm.com',
  location: 'New York, NY',
  team: 'IBM Bob Team',
  role: 'UX Design Intern',
  manager: '',
  linkedin: '',
  photoUrl: null,
};

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [goals, setGoals] = useState<Goal[]>(INITIAL_GOALS);
  const [contacts, setContacts] = useState<NetworkContact[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);
  const [profile, setProfile] = useState<UserProfile>(DEFAULT_PROFILE);
  const [activePage, setActivePage] = useState<string>('goals');
  const [dbStatus, setDbStatus] = useState<DbStatus>('idle');
  const [dbError, setDbError] = useState<string | null>(null);

  // ── Bootstrap: load from Supabase or fall back to local seed data ────────
  useEffect(() => {
    if (!isSupabaseConfigured() || !supabase) {
      // No env vars set — run fully offline with seed data
      setTasks(INITIAL_TASKS);
      setContacts(INITIAL_CONTACTS);
      setNotes(INITIAL_NOTES);
      setDbStatus('local');
      return;
    }

    const load = async () => {
      setDbStatus('loading');
      try {
        const [dbTasks, dbContacts, dbNotes] = await Promise.all([
          fetchTasks(supabase!),
          fetchContacts(supabase!),
          fetchNotes(supabase!),
        ]);

        // If the database is empty (fresh project), seed it once
        if (dbTasks.length === 0 && dbContacts.length === 0) {
          await Promise.all([
            ...INITIAL_TASKS.map((t) => upsertTask(supabase!, t)),
            ...INITIAL_CONTACTS.map((c) => upsertContact(supabase!, c)),
            ...INITIAL_NOTES.map((n) => upsertNote(supabase!, n)),
          ]);
          setTasks(INITIAL_TASKS);
          setContacts(INITIAL_CONTACTS);
          setNotes(INITIAL_NOTES);
        } else {
          setTasks(dbTasks);
          setContacts(dbContacts);
          setNotes(dbNotes.length > 0 ? dbNotes : INITIAL_NOTES);
        }

        setDbStatus('connected');
        setDbError(null);
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : String(err);
        console.error('[Supabase] Failed to load data:', msg);
        // Graceful degradation — fall back to seed data
        setTasks(INITIAL_TASKS);
        setContacts(INITIAL_CONTACTS);
        setNotes(INITIAL_NOTES);
        setDbStatus('error');
        setDbError(msg);
      }
    };

    load();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // ─── Real-time subscriptions ────────────────────────────────────────────
  useEffect(() => {
    if (!isSupabaseConfigured() || !supabase || dbStatus !== 'connected') return;

    const client = supabase!;
    const channel = client
      .channel('db-changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'tasks' },
        () => { fetchTasks(client).then(setTasks).catch(console.error); }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'contacts' },
        () => { fetchContacts(client).then(setContacts).catch(console.error); }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'notes' },
        () => { fetchNotes(client).then(setNotes).catch(console.error); }
      )
      .subscribe();

    return () => { client.removeChannel(channel); };
  }, [dbStatus]);

  // ─── Mutation helpers — optimistic update + persist ────────────────────

  // Tasks
  const addTask = useCallback(async (task: Task) => {
    setTasks((prev) => [...prev, task]);
    if (supabase && dbStatus === 'connected') {
      try { await upsertTask(supabase, task); }
      catch (err) { console.error('[Supabase] addTask failed:', err); }
    }
  }, [dbStatus]);

  const updateTask = useCallback(async (task: Task) => {
    setTasks((prev) => prev.map((t) => (t.id === task.id ? task : t)));
    if (supabase && dbStatus === 'connected') {
      try { await upsertTask(supabase, task); }
      catch (err) { console.error('[Supabase] updateTask failed:', err); }
    }
  }, [dbStatus]);

  const removeTask = useCallback(async (id: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
    if (supabase && dbStatus === 'connected') {
      try { await deleteTask(supabase, id); }
      catch (err) { console.error('[Supabase] removeTask failed:', err); }
    }
  }, [dbStatus]);

  const updateStatus = useCallback(async (id: string, status: Task['status']) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, status } : t)));
    if (supabase && dbStatus === 'connected') {
      try {
        await updateTaskStatus(supabase, id, status);
      } catch (err) {
        console.error('[Supabase] updateStatus failed:', err);
      }
    }
  }, [dbStatus]);

  // Goals (local-only — no DB table)
  const addGoal = useCallback((goal: Goal) => {
    setGoals((prev) => [...prev, goal]);
  }, []);

  const updateGoal = useCallback((goal: Goal) => {
    setGoals((prev) => prev.map((g) => (g.id === goal.id ? goal : g)));
  }, []);

  const removeGoal = useCallback((id: Goal['id']) => {
    setGoals((prev) => prev.filter((g) => g.id !== id));
  }, []);

  const addContact = useCallback(async (contact: NetworkContact) => {
    setContacts((prev) => [...prev, contact]);
    if (supabase && dbStatus === 'connected') {
      try {
        await upsertContact(supabase, contact);
      } catch (err) {
        console.error('[Supabase] addContact failed:', err);
      }
    }
  }, [dbStatus]);

  const moveContactTab = useCallback(async (id: string, tab: NetworkContact['tab']) => {
    setContacts((prev) => prev.map((c) => (c.id === id ? { ...c, tab } : c)));
    if (supabase && dbStatus === 'connected') {
      try {
        await updateContactTab(supabase, id, tab);
      } catch (err) {
        console.error('[Supabase] moveContactTab failed:', err);
      }
    }
  }, [dbStatus]);

  const removeContact = useCallback(async (id: string) => {
    setContacts((prev) => prev.filter((c) => c.id !== id));
    if (supabase && dbStatus === 'connected') {
      try {
        await deleteContact(supabase, id);
      } catch (err) {
        console.error('[Supabase] removeContact failed:', err);
      }
    }
  }, [dbStatus]);

  const addNote = useCallback(async (note: Note) => {
    setNotes((prev) => [note, ...prev]);
    if (supabase && dbStatus === 'connected') {
      try {
        await upsertNote(supabase, note);
      } catch (err) {
        console.error('[Supabase] addNote failed:', err);
      }
    }
  }, [dbStatus]);

  const updateNote = useCallback(async (note: Note) => {
    setNotes((prev) => prev.map((n) => (n.id === note.id ? note : n)));
    if (supabase && dbStatus === 'connected') {
      try { await upsertNote(supabase, note); }
      catch (err) { console.error('[Supabase] updateNote failed:', err); }
    }
  }, [dbStatus]);

  const updateProfile = useCallback((updates: Partial<UserProfile>) => {
    setProfile((prev) => ({ ...prev, ...updates }));
  }, []);

  const removeNote = useCallback(async (id: string) => {
    setNotes((prev) => prev.filter((n) => n.id !== id));
    if (supabase && dbStatus === 'connected') {
      try {
        await deleteNote(supabase, id);
      } catch (err) {
        console.error('[Supabase] removeNote failed:', err);
      }
    }
  }, [dbStatus]);

  return (
    <AppContext.Provider
      value={{
        tasks,
        goals,
        contacts,
        notes,
        profile,
        updateProfile,
        addTask,
        updateTask,
        removeTask,
        updateStatus,
        addGoal,
        updateGoal,
        removeGoal,
        addContact,
        moveContactTab,
        removeContact,
        addNote,
        updateNote,
        removeNote,
        activePage,
        setActivePage,
        dbStatus,
        dbError,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = (): AppContextType => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
};
