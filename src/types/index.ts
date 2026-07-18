export type TaskStatus = 'To Do' | 'In Progress' | 'Done';
export type TaskPriority = 'high' | 'low';
export type GoalNumber = 1 | 2 | 3 | 4;

export interface Task {
  id: string;
  name: string;
  goals: GoalNumber[];
  status: TaskStatus;
  dueDate: string;
  notes: string;
  priority: TaskPriority;
}

export interface NetworkContact {
  id: string;
  name: string;
  role: string;
  ibmTeam: string;
  workOn: string;
  takeaways: [string, string, string];
  date: string;
  tab: 'Done' | 'Scheduled' | 'Chatting';
}

export interface Note {
  id: string;
  title: string;
  body: string;
  date: string;
  goalTag?: GoalNumber;
}

export interface Goal {
  id: GoalNumber;
  title: string;
  description: string;
  topics: string[];
  color: string;
}

export interface UserProfile {
  name: string;
  email: string;
  location: string;
  team: string;
  role: string;
  manager: string;
  linkedin: string;
  photoUrl: string | null;
}
