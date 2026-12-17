export type TodoCategory = 'Work' | 'Personal' | 'Design' | 'Errands';

export type TodoPriority = 'high' | 'medium' | 'low';

export type TodoDue = 'Today' | 'Tomorrow' | 'This week' | 'Anytime';

export type TodoStatusFilter = 'all' | 'active' | 'completed';

export type TodoSort = 'newest' | 'priority' | 'alphabetical';

export type ThemeMode = 'light' | 'dark' | 'snowing';

export interface TodoItem {
  id: string;
  title: string;
  notes?: string;
  category: TodoCategory;
  priority: TodoPriority;
  due: TodoDue;
  completed: boolean;
  createdAt: number;
}

export const CATEGORIES: TodoCategory[] = ['Work', 'Personal', 'Design', 'Errands'];

export const PRIORITIES: { value: TodoPriority; label: string }[] = [
  { value: 'high', label: 'High priority' },
  { value: 'medium', label: 'Medium priority' },
  { value: 'low', label: 'Low priority' },
];

export const DUE_OPTIONS: TodoDue[] = ['Today', 'Tomorrow', 'This week', 'Anytime'];
