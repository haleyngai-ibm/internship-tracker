/**
 * Supabase service layer — all database I/O lives here.
 *
 * Maps between DB snake_case columns and app camelCase types.
 * The Supabase client generic is cast via `any` on .upsert()/.update()
 * so we avoid fighting the generated-types inference on JS SDK v2.
 */
import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from './database.types';
import type { Task, NetworkContact, Note, GoalNumber } from '../types';

type DB = Database['public']['Tables'];
type SupaClient = SupabaseClient<Database>;

// ─── Row ↔ App type mappers ───────────────────────────────────────────────

const rowToTask = (row: DB['tasks']['Row']): Task => ({
  id: row.id,
  name: row.name,
  goals: (row.goals ?? []) as GoalNumber[],
  status: row.status,
  dueDate: row.due_date,
  notes: row.notes,
  priority: row.priority,
});

const taskToInsert = (t: Task): DB['tasks']['Insert'] => ({
  id: t.id,
  name: t.name,
  goals: t.goals,
  status: t.status,
  due_date: t.dueDate,
  notes: t.notes,
  priority: t.priority,
});

const rowToContact = (row: DB['contacts']['Row']): NetworkContact => ({
  id: row.id,
  name: row.name,
  role: row.role,
  ibmTeam: row.ibm_team,
  workOn: row.work_on,
  takeaways: (row.takeaways ?? ['', '', '']) as [string, string, string],
  date: row.date,
  tab: row.tab,
});

const contactToInsert = (c: NetworkContact): DB['contacts']['Insert'] => ({
  id: c.id,
  name: c.name,
  role: c.role,
  ibm_team: c.ibmTeam,
  work_on: c.workOn,
  takeaways: c.takeaways,
  date: c.date,
  tab: c.tab,
});

const rowToNote = (row: DB['notes']['Row']): Note => ({
  id: row.id,
  title: row.title,
  body: row.body,
  date: row.date,
  goalTag: row.goal_tag != null ? (row.goal_tag as GoalNumber) : undefined,
});

const noteToInsert = (n: Note): DB['notes']['Insert'] => ({
  id: n.id,
  title: n.title,
  body: n.body,
  date: n.date,
  goal_tag: n.goalTag ?? null,
});

// ─── Tasks ───────────────────────────────────────────────────────────────

export async function fetchTasks(client: SupaClient): Promise<Task[]> {
  const { data, error } = await client
    .from('tasks')
    .select('*')
    .order('created_at', { ascending: true });
  if (error) throw error;
  return (data ?? []).map(rowToTask);
}

export async function upsertTask(client: SupaClient, task: Task): Promise<Task> {
  const { data, error } = await (client.from('tasks') as any)
    .upsert(taskToInsert(task), { onConflict: 'id' })
    .select()
    .single();
  if (error) throw error;
  return rowToTask(data as DB['tasks']['Row']);
}

export async function updateTaskStatus(
  client: SupaClient,
  id: string,
  status: Task['status']
): Promise<void> {
  const { error } = await (client.from('tasks') as any)
    .update({ status })
    .eq('id', id);
  if (error) throw error;
}

export async function deleteTask(client: SupaClient, id: string): Promise<void> {
  const { error } = await client.from('tasks').delete().eq('id', id);
  if (error) throw error;
}

// ─── Contacts ────────────────────────────────────────────────────────────

export async function fetchContacts(client: SupaClient): Promise<NetworkContact[]> {
  const { data, error } = await client
    .from('contacts')
    .select('*')
    .order('created_at', { ascending: true });
  if (error) throw error;
  return (data ?? []).map(rowToContact);
}

export async function upsertContact(client: SupaClient, contact: NetworkContact): Promise<NetworkContact> {
  const { data, error } = await (client.from('contacts') as any)
    .upsert(contactToInsert(contact), { onConflict: 'id' })
    .select()
    .single();
  if (error) throw error;
  return rowToContact(data as DB['contacts']['Row']);
}

export async function updateContactTab(
  client: SupaClient,
  id: string,
  tab: NetworkContact['tab']
): Promise<void> {
  const { error } = await (client.from('contacts') as any)
    .update({ tab })
    .eq('id', id);
  if (error) throw error;
}

export async function deleteContact(client: SupaClient, id: string): Promise<void> {
  const { error } = await client.from('contacts').delete().eq('id', id);
  if (error) throw error;
}

// ─── Notes ───────────────────────────────────────────────────────────────

export async function fetchNotes(client: SupaClient): Promise<Note[]> {
  const { data, error } = await client
    .from('notes')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []).map(rowToNote);
}

export async function upsertNote(client: SupaClient, note: Note): Promise<Note> {
  const { data, error } = await (client.from('notes') as any)
    .upsert(noteToInsert(note), { onConflict: 'id' })
    .select()
    .single();
  if (error) throw error;
  return rowToNote(data as DB['notes']['Row']);
}

export async function deleteNote(client: SupaClient, id: string): Promise<void> {
  const { error } = await client.from('notes').delete().eq('id', id);
  if (error) throw error;
}
