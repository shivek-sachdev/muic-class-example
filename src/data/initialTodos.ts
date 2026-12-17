import { TodoItem } from '../types/todo';

export function createInitialTodos(): TodoItem[] {
  const now = Date.now();
  return [
    {
      id: 'todo-1',
      title: 'Finalize Q4 product roadmap presentation',
      notes: 'Include timeline milestones for mobile checkout and search speed.',
      category: 'Work',
      priority: 'high',
      due: 'Today',
      completed: false,
      createdAt: now - 1000 * 60 * 180,
    },
    {
      id: 'todo-2',
      title: 'Review dark-mode contrast ratios on mobile screens',
      notes: 'Verify readability outdoors and check touch target spacing.',
      category: 'Design',
      priority: 'high',
      due: 'Today',
      completed: false,
      createdAt: now - 1000 * 60 * 150,
    },
    {
      id: 'todo-3',
      title: 'Pick up fresh espresso beans and oat milk',
      category: 'Errands',
      priority: 'medium',
      due: 'Today',
      completed: false,
      createdAt: now - 1000 * 60 * 120,
    },
    {
      id: 'todo-4',
      title: 'Evening 5K run along the waterfront',
      notes: 'Stretch for 10 minutes afterward.',
      category: 'Personal',
      priority: 'medium',
      due: 'Tomorrow',
      completed: false,
      createdAt: now - 1000 * 60 * 90,
    },
    {
      id: 'todo-5',
      title: 'Send weekly engineering sync notes to team',
      category: 'Work',
      priority: 'low',
      due: 'This week',
      completed: false,
      createdAt: now - 1000 * 60 * 60,
    },
    {
      id: 'todo-6',
      title: 'Organize Figma component tokens for typography',
      category: 'Design',
      priority: 'medium',
      due: 'Today',
      completed: true,
      createdAt: now - 1000 * 60 * 300,
    },
    {
      id: 'todo-7',
      title: 'Book dental checkup appointment',
      category: 'Personal',
      priority: 'low',
      due: 'This week',
      completed: true,
      createdAt: now - 1000 * 60 * 420,
    },
  ];
}
