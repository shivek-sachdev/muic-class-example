import React, { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import {
  CATEGORIES,
  DUE_OPTIONS,
  PRIORITIES,
  TodoCategory,
  TodoDue,
  TodoItem,
  TodoPriority,
} from '../types/todo';

interface TaskSheetModalProps {
  isOpen: boolean;
  editingTask: TodoItem | null;
  initialTitle?: string;
  defaultCategory?: TodoCategory;
  onClose: () => void;
  onSave: (payload: {
    id?: string;
    title: string;
    notes: string;
    category: TodoCategory;
    priority: TodoPriority;
    due: TodoDue;
  }) => void;
}

export function TaskSheetModal({
  isOpen,
  editingTask,
  initialTitle = '',
  defaultCategory = 'Work',
  onClose,
  onSave,
}: TaskSheetModalProps) {
  const [title, setTitle] = useState('');
  const [notes, setNotes] = useState('');
  const [category, setCategory] = useState<TodoCategory>(defaultCategory);
  const [priority, setPriority] = useState<TodoPriority>('medium');
  const [due, setDue] = useState<TodoDue>('Today');
  const [error, setError] = useState('');
  const titleInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    if (editingTask) {
      setTitle(editingTask.title);
      setNotes(editingTask.notes ?? '');
      setCategory(editingTask.category);
      setPriority(editingTask.priority);
      setDue(editingTask.due);
    } else {
      setTitle(initialTitle);
      setNotes('');
      setCategory(defaultCategory);
      setPriority('medium');
      setDue('Today');
    }
    setError('');

    const timer = window.setTimeout(() => {
      titleInputRef.current?.focus();
    }, 60);

    return () => window.clearTimeout(timer);
  }, [isOpen, editingTask, initialTitle, defaultCategory]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) {
      setError('Please enter a task title.');
      titleInputRef.current?.focus();
      return;
    }
    onSave({
      id: editingTask?.id,
      title: trimmed,
      notes: notes.trim(),
      category,
      priority,
      due,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="task-sheet-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full sm:max-w-lg bg-[#111115] border-t sm:border border-white/[0.12] rounded-t-3xl sm:rounded-2xl shadow-2xl overflow-hidden max-h-[92dvh] flex flex-col">
        {/* Mobile grab handle */}
        <div className="sm:hidden pt-3 pb-1 flex justify-center" aria-hidden="true">
          <div className="w-10 h-1 rounded-full bg-zinc-700" />
        </div>

        {/* Sheet Header */}
        <div className="flex items-center justify-between px-5 pt-3 sm:pt-5 pb-3 border-b border-white/[0.08]">
          <h2
            id="task-sheet-title"
            className="font-display text-lg font-semibold text-white tracking-tight"
          >
            {editingTask ? 'Edit Task' : 'New Task'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="min-h-[44px] min-w-[44px] -mr-2 flex items-center justify-center rounded-xl text-zinc-400 hover:text-white hover:bg-white/[0.06] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-5 overflow-y-auto">
          <div>
            <label
              htmlFor="sheet-task-title"
              className="block text-xs font-medium text-zinc-400 mb-2"
            >
              Task title
            </label>
            <input
              ref={titleInputRef}
              id="sheet-task-title"
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (error) setError('');
              }}
              placeholder="What needs to get done?"
              className="w-full min-h-[48px] px-4 rounded-xl bg-[#09090C] border border-white/[0.1] text-base text-white placeholder:text-zinc-500 focus:outline-none focus:border-white/40 transition-colors"
            />
            {error && (
              <p className="mt-1.5 text-xs text-rose-400" role="alert">
                {error}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="sheet-task-notes"
              className="block text-xs font-medium text-zinc-400 mb-2"
            >
              Notes (optional)
            </label>
            <textarea
              id="sheet-task-notes"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Add details, links, or context..."
              className="w-full px-4 py-3 rounded-xl bg-[#09090C] border border-white/[0.1] text-base sm:text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-white/40 transition-colors resize-none"
            />
          </div>

          {/* Category */}
          <div>
            <span className="block text-xs font-medium text-zinc-400 mb-2">
              Category
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {CATEGORIES.map((item) => {
                const active = category === item;
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setCategory(item)}
                    className={`min-h-[44px] px-3 rounded-xl text-sm font-medium whitespace-nowrap shrink-0 border transition-all duration-150 ${
                      active
                        ? 'bg-white text-[#070709] border-white'
                        : 'bg-[#09090C] text-zinc-300 border-white/[0.08] hover:border-white/20'
                    }`}
                  >
                    {item}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Priority */}
          <div>
            <span className="block text-xs font-medium text-zinc-400 mb-2">
              Priority
            </span>
            <div className="grid grid-cols-3 gap-2">
              {PRIORITIES.map((item) => {
                const active = priority === item.value;
                return (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() => setPriority(item.value)}
                    className={`min-h-[44px] px-3 rounded-xl text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 border transition-all duration-150 ${
                      active
                        ? item.value === 'high'
                          ? 'bg-amber-400/15 text-amber-200 border-amber-400/60'
                          : 'bg-white text-[#070709] border-white'
                        : 'bg-[#09090C] text-zinc-300 border-white/[0.08] hover:border-white/20'
                    }`}
                  >
                    {item.value === 'high'
                      ? 'High'
                      : item.value === 'medium'
                      ? 'Medium'
                      : 'Low'}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Due timeframe */}
          <div>
            <span className="block text-xs font-medium text-zinc-400 mb-2">
              Schedule
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {DUE_OPTIONS.map((item) => {
                const active = due === item;
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setDue(item)}
                    className={`min-h-[44px] px-3 rounded-xl text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 border transition-all duration-150 ${
                      active
                        ? 'bg-white text-[#070709] border-white'
                        : 'bg-[#09090C] text-zinc-300 border-white/[0.08] hover:border-white/20'
                    }`}
                  >
                    {item}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-2 pb-[env(safe-area-inset-bottom)] flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 min-h-[48px] px-4 rounded-xl border border-white/[0.1] text-sm font-medium text-zinc-300 hover:text-white hover:bg-white/[0.04] transition-colors whitespace-nowrap"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-[1.5] min-h-[48px] px-4 rounded-xl bg-white text-[#070709] text-sm font-semibold hover:bg-zinc-200 active:scale-[0.98] transition-all whitespace-nowrap"
            >
              {editingTask ? 'Save Changes' : 'Add Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
