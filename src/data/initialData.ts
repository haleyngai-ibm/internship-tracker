import { Task, NetworkContact, Note, Goal } from '../types';

export const GOALS: Goal[] = [
  {
    id: 1,
    title: 'Use of Bob Tools, Conduct UX Research',
    description: 'Learn and apply IBM Bob tools in day-to-day work while conducting structured UX research to inform design decisions.',
    topics: ['Bob Tools', 'UX Research'],
    color: '#0F62FE',
  },
  {
    id: 2,
    title: 'Redesign for IBM Bob Evaluation Dashboard',
    description: 'Lead the end-to-end redesign of the IBM Bob Evaluation Dashboard, from benchmarking through final implementation.',
    topics: ['Redesign', 'Eval Dashboard'],
    color: '#8A3FFC',
  },
  {
    id: 3,
    title: 'Build & Test the Prototype',
    description: 'Build an interactive prototype and run usability testing sessions to validate design decisions before handoff.',
    topics: ['Prototype', 'Usability Testing'],
    color: '#009D9A',
  },
  {
    id: 4,
    title: 'Case Study Presentation',
    description: 'Synthesize internship work into a compelling case study presentation that communicates design impact and business value.',
    topics: ['Case Study', 'Presentation'],
    color: '#FF832B',
  },
];

export const INITIAL_TASKS: Task[] = [
  // High Priority
  {
    id: 't1',
    name: 'Eval Dashboard - [Redesign Benchmark pages]',
    goals: [2],
    status: 'Done',
    dueDate: '2025-07-15',
    notes: '',
    priority: 'high',
  },
  {
    id: 't2',
    name: 'Eval Dashboard - [Input designs into bob and code the pages out]',
    goals: [2],
    status: 'To Do',
    dueDate: '2025-07-15',
    notes: '',
    priority: 'high',
  },
  {
    id: 't3',
    name: 'Bob IDE Design System - [Bob task items], ask aggie for approval',
    goals: [2],
    status: 'Done',
    dueDate: '2025-07-15',
    notes: '',
    priority: 'high',
  },
  // Low Priority
  {
    id: 't4',
    name: 'Anmol Garg interview',
    goals: [1],
    status: 'Done',
    dueDate: '2025-07-15',
    notes: '',
    priority: 'low',
  },
  {
    id: 't5',
    name: 'Connect Supabase backend for alumni database',
    goals: [2],
    status: 'Done',
    dueDate: '2025-07-15',
    notes: '',
    priority: 'low',
  },
  {
    id: 't6',
    name: 'Eval dashboard presentation slides structure',
    goals: [2],
    status: 'Done',
    dueDate: '2025-07-15',
    notes: '',
    priority: 'low',
  },
  {
    id: 't7',
    name: 'Eval dashboard user flow',
    goals: [2],
    status: 'Done',
    dueDate: '2025-07-15',
    notes: '',
    priority: 'low',
  },
  {
    id: 't8',
    name: 'Build and migrate to internship tracker',
    goals: [2],
    status: 'To Do',
    dueDate: '2025-07-15',
    notes: '',
    priority: 'low',
  },
  {
    id: 't9',
    name: 'Cybersecurity YourLearning',
    goals: [1],
    status: 'Done',
    dueDate: '2025-07-15',
    notes: '',
    priority: 'low',
  },
  {
    id: 't10',
    name: 'Slides for YourLearning',
    goals: [1],
    status: 'To Do',
    dueDate: '2025-07-10',
    notes: '',
    priority: 'low',
  },
];

export const INITIAL_CONTACTS: NetworkContact[] = [];

export const INITIAL_NOTES: Note[] = [
  {
    id: 'note1',
    title: 'Onboarding Reflections',
    body: 'First week at IBM was incredible. The culture of innovation is palpable. Key takeaway: IBM Design Thinking is deeply embedded in every team workflow. Need to revisit the Design Thinking Field Guide.',
    date: '2025-06-06',
    goalTag: 1,
  },
  {
    id: 'note2',
    title: 'Dashboard Redesign Insights',
    body: 'After reviewing the current Bob Evaluation Dashboard, identified 3 core pain points: (1) information overload on main screen, (2) unclear status indicators, (3) no quick-action shortcuts. Proposed card-based layout to manager.',
    date: '2025-06-13',
    goalTag: 2,
  },
  {
    id: 'note3',
    title: 'Prototype Testing Notes',
    body: 'Completed 3 of 5 usability sessions. Common themes: users want keyboard shortcuts, darker contrast on hover states, and collapsible sidebar. Will iterate wireframes before next round.',
    date: '2025-06-22',
    goalTag: 3,
  },
  {
    id: 'note4',
    title: 'Elevator Pitch Draft',
    body: 'Opening hook: "What if every IBM intern could visualize their impact in real time?" Core message: internship tracker as a product, not just a tool. Closing with measurable outcomes and business value proposition.',
    date: '2025-06-28',
    goalTag: 4,
  },
];
