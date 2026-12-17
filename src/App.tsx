import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Plus,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
  CheckCircle2,
  ArrowUpDown,
} from 'lucide-react';
import { createInitialTodos } from './data/initialTodos';
import { ProgressRing } from './components/ProgressRing';
import { TaskRow } from './components/TaskRow';
import { TaskSheetModal } from './components/TaskSheetModal';
import {
  CATEGORIES,
  DUE_OPTIONS,
  TodoCategory,
  TodoDue,
  TodoItem,
  TodoPriority,
  TodoSort,
  TodoStatusFilter,
} from './types/todo';

const STORAGE_KEY = 'nocturne_prototype_todos_v1';

const PRIORITY_RANK: Record<TodoPriority, number> = {
  high: 0,
  medium: 1,
  low: 2,
};

function loadStoredTodos(): TodoItem[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialTodos();
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed;
    }
  } catch {
    // Fallback to starter data if storage is unavailable
  }
  return createInitialTodos();
}

export default function App() {
  const [todos, setTodos] = useState<TodoItem[]>(loadStoredTodos);
  const [statusFilter, setStatusFilter] = useState<TodoStatusFilter>('all');
  const [categoryFilter, setCategoryFilter] = useState<TodoCategory | 'All'>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<TodoSort>('newest');

  // Desktop inline composer state
  const [desktopTitle, setDesktopTitle] = useState('');
  const [desktopCategory, setDesktopCategory] = useState<TodoCategory>('Work');
  const [desktopPriority, setDesktopPriority] = useState<TodoPriority>('medium');
  const [desktopDue, setDesktopDue] = useState<TodoDue>('Today');

  // Mobile thumb-bar quick input state
  const [mobileTitle, setMobileTitle] = useState('');

  // Modal / Mobile Bottom Sheet state
  const [sheetOpen, setSheetOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<TodoItem | null>(null);
  const [sheetSeedTitle, setSheetSeedTitle] = useState('');

  // Undo deletion toast
  const [recentlyDeleted, setRecentlyDeleted] = useState<{
    task: TodoItem;
    index: number;
  } | null>(null);
  const undoTimerRef = useRef<number | null>(null);

  const searchInputRef = useRef<HTMLInputElement>(null);
  const desktopInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
    } catch {
      // Ignore storage quota errors in prototype mode
    }
  }, [todos]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.tagName === 'SELECT';
      if (isTyping) return;

      if (e.key === '/') {
        e.preventDefault();
        searchInputRef.current?.focus();
      } else if (e.key.toLowerCase() === 'n' && !e.metaKey && !e.ctrlKey) {
        e.preventDefault();
        if (window.innerWidth >= 1024) {
          desktopInputRef.current?.focus();
        } else {
          setEditingTask(null);
          setSheetSeedTitle('');
          setSheetOpen(true);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const stats = useMemo(() => {
    const total = todos.length;
    const completed = todos.filter((t) => t.completed).length;
    const active = total - completed;
    return { total, completed, active };
  }, [todos]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { All: todos.length };
    for (const cat of CATEGORIES) {
      counts[cat] = todos.filter((t) => t.category === cat).length;
    }
    return counts;
  }, [todos]);

  const filteredTodos = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const list = todos.filter((task) => {
      if (statusFilter === 'active' && task.completed) return false;
      if (statusFilter === 'completed' && !task.completed) return false;
      if (categoryFilter !== 'All' && task.category !== categoryFilter) return false;
      if (query) {
        const matchesTitle = task.title.toLowerCase().includes(query);
        const matchesNotes = task.notes?.toLowerCase().includes(query) ?? false;
        const matchesCat = task.category.toLowerCase().includes(query);
        if (!matchesTitle && !matchesNotes && !matchesCat) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      // Keep active tasks above completed when viewing "All"
      if (statusFilter === 'all' && a.completed !== b.completed) {
        return a.completed ? 1 : -1;
      }
      if (sortBy === 'priority') {
        const diff = PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority];
        if (diff !== 0) return diff;
      }
      if (sortBy === 'alphabetical') {
        return a.title.localeCompare(b.title);
      }
      return b.createdAt - a.createdAt;
    });
  }, [todos, statusFilter, categoryFilter, searchQuery, sortBy]);

  const formattedToday = useMemo(() => {
    return new Intl.DateTimeFormat('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    }).format(new Date());
  }, []);

  const addTask = (payload: {
    title: string;
    notes?: string;
    category: TodoCategory;
    priority: TodoPriority;
    due: TodoDue;
  }) => {
    const newTask: TodoItem = {
      id: `todo-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title: payload.title.trim(),
      notes: payload.notes?.trim() || undefined,
      category: payload.category,
      priority: payload.priority,
      due: payload.due,
      completed: false,
      createdAt: Date.now(),
    };
    setTodos((prev) => [newTask, ...prev]);
    if (statusFilter === 'completed') {
      setStatusFilter('all');
    }
    if (categoryFilter !== 'All' && categoryFilter !== payload.category) {
      setCategoryFilter('All');
    }
  };

  const handleDesktopSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = desktopTitle.trim();
    if (!trimmed) {
      desktopInputRef.current?.focus();
      return;
    }
    addTask({
      title: trimmed,
      category: desktopCategory,
      priority: desktopPriority,
      due: desktopDue,
    });
    setDesktopTitle('');
  };

  const handleMobileQuickSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = mobileTitle.trim();
    if (!trimmed) {
      setEditingTask(null);
      setSheetSeedTitle('');
      setSheetOpen(true);
      return;
    }
    addTask({
      title: trimmed,
      category: categoryFilter === 'All' ? 'Personal' : categoryFilter,
      priority: 'medium',
      due: 'Today',
    });
    setMobileTitle('');
  };

  const handleToggleTask = (id: string) => {
    setTodos((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, completed: !item.completed } : item
      )
    );
  };

  const handleDeleteTask = (task: TodoItem) => {
    const index = todos.findIndex((t) => t.id === task.id);
    setTodos((prev) => prev.filter((t) => t.id !== task.id));
    setRecentlyDeleted({ task, index: index < 0 ? 0 : index });

    if (undoTimerRef.current) {
      window.clearTimeout(undoTimerRef.current);
    }
    undoTimerRef.current = window.setTimeout(() => {
      setRecentlyDeleted(null);
    }, 4500);
  };

  const handleUndoDelete = () => {
    if (!recentlyDeleted) return;
    if (undoTimerRef.current) {
      window.clearTimeout(undoTimerRef.current);
    }
    const { task, index } = recentlyDeleted;
    setTodos((prev) => {
      const copy = [...prev];
      copy.splice(Math.min(index, copy.length), 0, task);
      return copy;
    });
    setRecentlyDeleted(null);
  };

  const handleOpenEdit = (task: TodoItem) => {
    setEditingTask(task);
    setSheetSeedTitle('');
    setSheetOpen(true);
  };

  const handleSaveFromSheet = (payload: {
    id?: string;
    title: string;
    notes: string;
    category: TodoCategory;
    priority: TodoPriority;
    due: TodoDue;
  }) => {
    if (payload.id) {
      setTodos((prev) =>
        prev.map((item) =>
          item.id === payload.id
            ? {
                ...item,
                title: payload.title,
                notes: payload.notes || undefined,
                category: payload.category,
                priority: payload.priority,
                due: payload.due,
              }
            : item
        )
      );
    } else {
      addTask(payload);
      setMobileTitle('');
    }
  };

  const handleClearCompleted = () => {
    setTodos((prev) => prev.filter((t) => !t.completed));
  };

  const handleResetDemo = () => {
    setTodos(createInitialTodos());
    setStatusFilter('all');
    setCategoryFilter('All');
    setSearchQuery('');
  };

  const hasActiveFilters =
    statusFilter !== 'all' || categoryFilter !== 'All' || searchQuery.trim().length > 0;

  return (
    <div className="min-h-dvh bg-[#070709] text-[#F4F4F6] flex flex-col">
      {/* Clean 3-Zone Top Header Bar (non-sticky on mobile so sticky stays <= 15%) */}
      <header className="border-b border-white/[0.08] bg-[#070709]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-4 sm:gap-8">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setCategoryFilter('All');
              setStatusFilter('all');
              setSearchQuery('');
            }}
            className="font-display text-xl sm:text-[22px] font-semibold tracking-tight text-white whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40 rounded-lg"
          >
            Shivek's Task
          </a>

          <div className="hidden md:flex items-center gap-6 text-sm text-zinc-400">
            <button
              type="button"
              onClick={() => setStatusFilter('all')}
              className={`whitespace-nowrap shrink-0 transition-colors hover:text-white ${
                statusFilter === 'all' ? 'text-white font-medium' : ''
              }`}
            >
              All Tasks
            </button>
            <button
              type="button"
              onClick={() => setStatusFilter('active')}
              className={`whitespace-nowrap shrink-0 transition-colors hover:text-white ${
                statusFilter === 'active' ? 'text-white font-medium' : ''
              }`}
            >
              Active
            </button>
            <button
              type="button"
              onClick={() => setStatusFilter('completed')}
              className={`whitespace-nowrap shrink-0 transition-colors hover:text-white ${
                statusFilter === 'completed' ? 'text-white font-medium' : ''
              }`}
            >
              Completed
            </button>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span className="hidden sm:inline font-mono text-xs text-zinc-400 tabular-nums whitespace-nowrap">
              {formattedToday}
            </span>
            <button
              type="button"
              onClick={() => {
                setEditingTask(null);
                setSheetSeedTitle('');
                setSheetOpen(true);
              }}
              className="min-h-[40px] sm:min-h-[40px] px-3.5 sm:px-4 rounded-xl bg-white text-[#070709] text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 hover:bg-zinc-200 active:scale-[0.98] transition-all whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50"
            >
              <Plus className="w-4 h-4 stroke-[2.25]" />
              <span>New Task</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <main
        id="top"
        className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 pt-5 sm:pt-8 pb-28 lg:pb-14"
      >
        {/* Mobile & Tablet Summary Strip */}
        <section
          aria-label="Task progress summary"
          className="lg:hidden mb-5 bg-[#0F0F13] border border-white/[0.08] rounded-2xl p-4 flex items-center justify-between gap-4"
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <ProgressRing completed={stats.completed} total={stats.total} size={52} />
            <div className="min-w-0">
              <h1 className="font-display text-lg font-semibold text-white tracking-tight truncate">
                {categoryFilter === 'All' ? 'Today’s Tasks' : categoryFilter}
              </h1>
              <p className="text-xs text-zinc-400 font-mono tabular-nums mt-0.5">
                {stats.active} active · {stats.completed} done
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleResetDemo}
            aria-label="Reset sample tasks"
            title="Reset sample tasks"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-zinc-400 hover:text-white hover:bg-white/[0.06] transition-colors shrink-0"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </section>

        {/* Desktop 2-Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-[330px_1fr] gap-6 lg:gap-10 items-start">
          {/* Left Rail (Desktop) */}
          <aside className="hidden lg:flex flex-col gap-5 sticky top-6">
            {/* Desktop Task Composer */}
            <section
              aria-label="Create a task"
              className="bg-[#0F0F13] border border-white/[0.08] rounded-2xl p-5"
            >
              <h2 className="font-display text-base font-semibold text-white mb-3.5">
                Quick Add
              </h2>
              <form onSubmit={handleDesktopSubmit} className="space-y-3.5">
                <div>
                  <label htmlFor="desktop-task-input" className="sr-only">
                    New task title
                  </label>
                  <input
                    ref={desktopInputRef}
                    id="desktop-task-input"
                    type="text"
                    value={desktopTitle}
                    onChange={(e) => setDesktopTitle(e.target.value)}
                    placeholder="Add a task and press Enter..."
                    className="w-full min-h-[44px] px-3.5 rounded-xl bg-[#070709] border border-white/[0.1] text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-white/40 transition-colors"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label
                      htmlFor="desktop-category"
                      className="block text-[11px] text-zinc-400 mb-1"
                    >
                      Category
                    </label>
                    <select
                      id="desktop-category"
                      value={desktopCategory}
                      onChange={(e) => setDesktopCategory(e.target.value as TodoCategory)}
                      className="w-full min-h-[40px] px-2.5 rounded-xl bg-[#070709] border border-white/[0.09] text-xs font-medium text-zinc-200 focus:outline-none focus:border-white/40"
                    >
                      {CATEGORIES.map((c) => (
                        <option key={c} value={c} className="bg-[#0F0F13]">
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="desktop-priority"
                      className="block text-[11px] text-zinc-400 mb-1"
                    >
                      Priority
                    </label>
                    <select
                      id="desktop-priority"
                      value={desktopPriority}
                      onChange={(e) => setDesktopPriority(e.target.value as TodoPriority)}
                      className="w-full min-h-[40px] px-2.5 rounded-xl bg-[#070709] border border-white/[0.09] text-xs font-medium text-zinc-200 focus:outline-none focus:border-white/40"
                    >
                      <option value="high" className="bg-[#0F0F13]">
                        High
                      </option>
                      <option value="medium" className="bg-[#0F0F13]">
                        Medium
                      </option>
                      <option value="low" className="bg-[#0F0F13]">
                        Low
                      </option>
                    </select>
                  </div>
                </div>

                <div>
                  <span className="block text-[11px] text-zinc-400 mb-1.5">
                    Schedule
                  </span>
                  <div className="grid grid-cols-2 gap-1.5">
                    {DUE_OPTIONS.map((option) => (
                      <button
                        key={option}
                        type="button"
                        onClick={() => setDesktopDue(option)}
                        className={`min-h-[36px] px-2.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors border ${
                          desktopDue === option
                            ? 'bg-white/[0.12] text-white border-white/25'
                            : 'bg-transparent text-zinc-400 border-white/[0.06] hover:text-zinc-200'
                        }`}
                      >
                        {option}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full min-h-[44px] rounded-xl bg-white text-[#070709] text-sm font-semibold hover:bg-zinc-200 active:scale-[0.98] transition-all inline-flex items-center justify-center gap-2"
                >
                  <Plus className="w-4 h-4 stroke-[2.25]" />
                  <span>Add Task</span>
                </button>
              </form>
            </section>

            {/* Desktop Progress Overview */}
            <section
              aria-label="Progress overview"
              className="bg-[#0F0F13] border border-white/[0.08] rounded-2xl p-5"
            >
              <div className="flex items-center gap-4">
                <ProgressRing completed={stats.completed} total={stats.total} size={58} />
                <div>
                  <p className="text-sm font-medium text-white">Daily Momentum</p>
                  <p className="text-xs text-zinc-400 mt-0.5">
                    {stats.active === 0 && stats.total > 0
                      ? 'Everything checked off'
                      : `${stats.active} ${stats.active === 1 ? 'task' : 'tasks'} left`}
                  </p>
                </div>
              </div>

              <div className="mt-4 pt-4 border-t border-white/[0.07] grid grid-cols-3 divide-x divide-white/[0.07] text-center">
                <div>
                  <p className="font-mono text-lg font-medium text-white tabular-nums">
                    {stats.total}
                  </p>
                  <p className="text-[11px] text-zinc-400">Total</p>
                </div>
                <div>
                  <p className="font-mono text-lg font-medium text-white tabular-nums">
                    {stats.active}
                  </p>
                  <p className="text-[11px] text-zinc-400">Active</p>
                </div>
                <div>
                  <p className="font-mono text-lg font-medium text-emerald-400 tabular-nums">
                    {stats.completed}
                  </p>
                  <p className="text-[11px] text-zinc-400">Done</p>
                </div>
              </div>
            </section>

            {/* Desktop Category Filter List */}
            <nav
              aria-label="Filter by category"
              className="bg-[#0F0F13] border border-white/[0.08] rounded-2xl p-2"
            >
              {(['All', ...CATEGORIES] as const).map((cat) => {
                const active = categoryFilter === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategoryFilter(cat)}
                    className={`w-full min-h-[42px] px-3.5 rounded-xl flex items-center justify-between text-sm transition-colors ${
                      active
                        ? 'bg-white/[0.09] text-white font-medium'
                        : 'text-zinc-400 hover:text-zinc-100 hover:bg-white/[0.04]'
                    }`}
                  >
                    <span className="truncate">{cat === 'All' ? 'All Categories' : cat}</span>
                    <span className="font-mono text-xs tabular-nums text-zinc-400">
                      {categoryCounts[cat] ?? 0}
                    </span>
                  </button>
                );
              })}
            </nav>
          </aside>

          {/* Right Main Task Stream */}
          <section aria-label="Task list" className="min-w-0">
            {/* Desktop Heading */}
            <div className="hidden lg:flex items-end justify-between gap-4 mb-5">
              <div>
                <h1 className="font-display text-3xl font-semibold text-white tracking-tight text-balance">
                  {categoryFilter === 'All' ? 'Workspace Tasks' : `${categoryFilter} Tasks`}
                </h1>
                <p className="text-sm text-zinc-400 mt-1 font-mono tabular-nums">
                  {filteredTodos.length} shown · {stats.active} active
                </p>
              </div>
              <div className="flex items-center gap-3">
                {stats.completed > 0 && (
                  <button
                    type="button"
                    onClick={handleClearCompleted}
                    className="min-h-[40px] px-3 rounded-xl text-xs font-medium text-zinc-400 hover:text-white hover:bg-white/[0.06] transition-colors whitespace-nowrap"
                  >
                    Clear completed
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleResetDemo}
                  className="min-h-[40px] px-3 rounded-xl text-xs font-medium text-zinc-400 hover:text-white hover:bg-white/[0.06] transition-colors inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset sample</span>
                </button>
              </div>
            </div>

            {/* Search, Status Segmented Control, and Sort Controls */}
            <div className="space-y-3 mb-4">
              <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
                {/* Search input */}
                <div className="relative flex-1 min-w-0">
                  <Search
                    className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    ref={searchInputRef}
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search tasks..."
                    aria-label="Search tasks"
                    className="w-full min-h-[44px] pl-10 pr-10 rounded-xl bg-[#0F0F13] border border-white/[0.08] text-base sm:text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-white/35 transition-colors"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      aria-label="Clear search"
                      className="min-h-[40px] min-w-[40px] absolute right-0.5 top-1/2 -translate-y-1/2 flex items-center justify-center text-zinc-400 hover:text-white"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>

                {/* Status Filter + Sort */}
                <div className="flex items-center gap-2 justify-between sm:justify-end">
                  <div
                    role="tablist"
                    aria-label="Filter by completion status"
                    className="flex items-center p-1 bg-[#0F0F13] border border-white/[0.08] rounded-xl flex-1 sm:flex-initial"
                  >
                    {(['all', 'active', 'completed'] as const).map((tab) => {
                      const active = statusFilter === tab;
                      const label =
                        tab === 'all' ? 'All' : tab === 'active' ? 'Active' : 'Done';
                      return (
                        <button
                          key={tab}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => setStatusFilter(tab)}
                          className={`flex-1 sm:flex-initial min-h-[36px] px-3 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                            active
                              ? 'bg-white text-[#070709]'
                              : 'text-zinc-400 hover:text-white'
                          }`}
                        >
                          {label}
                        </button>
                      );
                    })}
                  </div>

                  <div className="relative shrink-0">
                    <ArrowUpDown
                      className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                      aria-hidden="true"
                    />
                    <select
                      aria-label="Sort tasks"
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value as TodoSort)}
                      className="min-h-[44px] pl-8 pr-3 rounded-xl bg-[#0F0F13] border border-white/[0.08] text-xs font-medium text-zinc-200 focus:outline-none focus:border-white/35 appearance-none cursor-pointer"
                    >
                      <option value="newest" className="bg-[#0F0F13]">
                        Newest
                      </option>
                      <option value="priority" className="bg-[#0F0F13]">
                        Priority
                      </option>
                      <option value="alphabetical" className="bg-[#0F0F13]">
                        A–Z
                      </option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Mobile Horizontal Category Scroller */}
              <div
                aria-label="Filter by category"
                className="flex lg:hidden items-center gap-2 overflow-x-auto no-scrollbar pb-0.5"
              >
                {(['All', ...CATEGORIES] as const).map((cat) => {
                  const active = categoryFilter === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategoryFilter(cat)}
                      className={`min-h-[40px] px-3.5 rounded-xl text-xs font-medium whitespace-nowrap shrink-0 border transition-colors ${
                        active
                          ? 'bg-white text-[#070709] border-white'
                          : 'bg-[#0F0F13] text-zinc-300 border-white/[0.08] hover:border-white/20'
                      }`}
                    >
                      {cat} ({categoryCounts[cat] ?? 0})
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Task List Container */}
            <div className="bg-[#0D0D11] border border-white/[0.08] rounded-2xl overflow-hidden divide-y divide-white/[0.06]">
              {filteredTodos.length > 0 ? (
                filteredTodos.map((task) => (
                  <TaskRow
                    key={task.id}
                    task={task}
                    onToggle={handleToggleTask}
                    onEdit={handleOpenEdit}
                    onDelete={handleDeleteTask}
                  />
                ))
              ) : (
                <div className="px-6 py-14 text-center">
                  <div className="w-11 h-11 rounded-2xl bg-white/[0.05] border border-white/[0.08] flex items-center justify-center mx-auto mb-3.5 text-zinc-400">
                    <CheckCircle2 className="w-5 h-5" />
                  </div>
                  <p className="font-display text-base font-medium text-white">
                    {hasActiveFilters
                      ? 'No matching tasks'
                      : 'Your task list is clear'}
                  </p>
                  <p className="text-sm text-zinc-400 mt-1 max-w-xs mx-auto">
                    {hasActiveFilters
                      ? 'Try clearing your search or switching category filters.'
                      : 'Add a task below to start organizing your day.'}
                  </p>
                  <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                    {hasActiveFilters ? (
                      <button
                        type="button"
                        onClick={() => {
                          setStatusFilter('all');
                          setCategoryFilter('All');
                          setSearchQuery('');
                        }}
                        className="min-h-[44px] px-4 rounded-xl bg-white text-[#070709] text-sm font-semibold hover:bg-zinc-200 transition-colors whitespace-nowrap"
                      >
                        Reset Filters
                      </button>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingTask(null);
                            setSheetSeedTitle('');
                            setSheetOpen(true);
                          }}
                          className="min-h-[44px] px-4 rounded-xl bg-white text-[#070709] text-sm font-semibold hover:bg-zinc-200 transition-colors whitespace-nowrap"
                        >
                          Add First Task
                        </button>
                        <button
                          type="button"
                          onClick={handleResetDemo}
                          className="min-h-[44px] px-4 rounded-xl border border-white/[0.1] text-sm font-medium text-zinc-300 hover:text-white hover:bg-white/[0.05] transition-colors whitespace-nowrap"
                        >
                          Load Sample Tasks
                        </button>
                      </>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Mobile secondary footer action for clearing completed */}
            {stats.completed > 0 && (
              <div className="mt-3 flex lg:hidden justify-end">
                <button
                  type="button"
                  onClick={handleClearCompleted}
                  className="min-h-[44px] px-3 text-xs font-medium text-zinc-400 hover:text-white transition-colors"
                >
                  Clear {stats.completed} completed
                </button>
              </div>
            )}
          </section>
        </div>
      </main>

      {/* Undo Delete Toast */}
      {recentlyDeleted && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 lg:bottom-6 left-4 right-4 sm:left-auto sm:right-6 sm:w-80 z-40 bg-[#18181F] border border-white/[0.14] rounded-2xl px-4 py-3 shadow-2xl flex items-center justify-between gap-3"
        >
          <p className="text-xs sm:text-sm text-zinc-200 truncate">
            Deleted “{recentlyDeleted.task.title}”
          </p>
          <button
            type="button"
            onClick={handleUndoDelete}
            className="min-h-[36px] px-3 rounded-lg bg-white text-[#070709] text-xs font-semibold hover:bg-zinc-200 shrink-0 whitespace-nowrap"
          >
            Undo
          </button>
        </div>
      )}

      {/* Mobile Sticky Bottom Quick-Add Bar (Thumb Zone) */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-[#0A0A0D]/95 backdrop-blur-xl border-t border-white/[0.1] px-3 pt-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))]">
        <form
          onSubmit={handleMobileQuickSubmit}
          className="flex items-center gap-2 max-w-xl mx-auto"
        >
          <label htmlFor="mobile-quick-task" className="sr-only">
            Add a new task
          </label>
          <input
            id="mobile-quick-task"
            type="text"
            value={mobileTitle}
            onChange={(e) => setMobileTitle(e.target.value)}
            placeholder="Add a task..."
            className="flex-1 min-w-0 min-h-[44px] px-3.5 rounded-xl bg-[#15151B] border border-white/[0.1] text-base text-white placeholder:text-zinc-500 focus:outline-none focus:border-white/40"
          />
          <button
            type="button"
            onClick={() => {
              setEditingTask(null);
              setSheetSeedTitle(mobileTitle);
              setSheetOpen(true);
            }}
            aria-label="Add task with category and priority options"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-[#15151B] border border-white/[0.1] text-zinc-300 hover:text-white active:scale-95 transition-all shrink-0"
          >
            <SlidersHorizontal className="w-4 h-4" />
          </button>
          <button
            type="submit"
            aria-label="Add task"
            className="min-h-[44px] px-4 rounded-xl bg-white text-[#070709] text-sm font-semibold hover:bg-zinc-200 active:scale-95 transition-all whitespace-nowrap shrink-0"
          >
            Add
          </button>
        </form>
      </div>

      {/* Add / Edit Bottom Sheet (Mobile) & Dialog (Desktop) */}
      <TaskSheetModal
        isOpen={sheetOpen}
        editingTask={editingTask}
        initialTitle={sheetSeedTitle}
        defaultCategory={categoryFilter === 'All' ? 'Work' : categoryFilter}
        onClose={() => {
          setSheetOpen(false);
          setEditingTask(null);
        }}
        onSave={handleSaveFromSheet}
      />
    </div>
  );
}
