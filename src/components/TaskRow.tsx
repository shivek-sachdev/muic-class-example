import { AlertCircle, Check, Pencil, Trash2 } from 'lucide-react';
import { TodoItem } from '../types/todo';

interface TaskRowProps {
  task: TodoItem;
  onToggle: (id: string) => void;
  onEdit: (task: TodoItem) => void;
  onDelete: (task: TodoItem) => void;
}

const PRIORITY_TEXT: Record<TodoItem['priority'], string> = {
  high: 'High priority',
  medium: 'Medium priority',
  low: 'Low priority',
};

export function TaskRow({ task, onToggle, onEdit, onDelete }: TaskRowProps) {
  return (
    <div
      className={`group flex items-start gap-2 sm:gap-3 px-2 sm:px-4 py-2.5 sm:py-3.5 transition-colors duration-150 ${
        task.completed
          ? 'bg-[var(--bg-surface-muted)]'
          : 'hover:bg-[var(--bg-surface-hover)]'
      }`}
    >
      {/* 44x44 accessible touch hitbox for completion toggle */}
      <button
        type="button"
        onClick={() => onToggle(task.id)}
        aria-label={
          task.completed
            ? `Mark "${task.title}" as active`
            : `Mark "${task.title}" as completed`
        }
        aria-pressed={task.completed}
        className="min-h-[44px] min-w-[44px] -ml-1 flex items-center justify-center rounded-xl shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--border-strong)] active:scale-95 transition-transform duration-150"
      >
        <span
          className={`w-[22px] h-[22px] rounded-full border flex items-center justify-center transition-all duration-150 ${
            task.completed
              ? 'bg-emerald-600 dark:bg-emerald-500 border-emerald-600 dark:border-emerald-500 text-white dark:text-[#070709]'
              : task.priority === 'high'
              ? 'border-amber-600 dark:border-amber-400/75 group-hover:border-amber-700 dark:group-hover:border-amber-300 bg-transparent'
              : 'border-zinc-400 dark:border-zinc-600 group-hover:border-zinc-700 dark:group-hover:border-zinc-300 bg-transparent'
          }`}
        >
          {task.completed && <Check className="w-3.5 h-3.5 stroke-[2.75]" />}
        </span>
      </button>

      {/* Main task content */}
      <div
        className="flex-1 min-w-0 py-1.5 cursor-pointer"
        onClick={() => onToggle(task.id)}
      >
        <p
          className={`text-[15px] sm:text-base font-medium leading-snug break-words transition-colors duration-150 ${
            task.completed
              ? 'line-through text-[var(--text-muted)]'
              : 'text-[var(--text-primary)]'
          }`}
        >
          {task.title}
        </p>

        {task.notes && (
          <p
            className={`mt-1 text-xs sm:text-[13px] leading-relaxed break-words ${
              task.completed
                ? 'text-[var(--text-muted)] opacity-75'
                : 'text-[var(--text-secondary)]'
            }`}
          >
            {task.notes}
          </p>
        )}

        {/* Unboxed inline metadata with typographic separators */}
        <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[var(--text-secondary)]">
          <span
            className={
              task.completed ? 'text-[var(--text-muted)]' : 'text-[var(--text-primary)]'
            }
          >
            {task.category}
          </span>
          <span aria-hidden="true" className="text-[var(--text-muted)]">
            ·
          </span>
          <span
            className={`font-mono tabular-nums ${
              task.completed ? 'text-[var(--text-muted)]' : 'text-[var(--text-secondary)]'
            }`}
          >
            {task.due}
          </span>
          <span aria-hidden="true" className="text-[var(--text-muted)]">
            ·
          </span>
          <span
            className={`inline-flex items-center gap-1 ${
              task.completed
                ? 'text-[var(--text-muted)]'
                : task.priority === 'high'
                ? 'text-amber-700 dark:text-amber-300 font-medium'
                : 'text-[var(--text-secondary)]'
            }`}
          >
            {task.priority === 'high' && !task.completed && (
              <AlertCircle className="w-3 h-3 shrink-0" aria-hidden="true" />
            )}
            <span>{PRIORITY_TEXT[task.priority]}</span>
          </span>
          {task.completed && (
            <>
              <span aria-hidden="true" className="text-[var(--text-muted)]">
                ·
              </span>
              <span className="text-emerald-700 dark:text-emerald-400 font-medium">
                Done
              </span>
            </>
          )}
        </div>
      </div>

      {/* Action buttons */}
      <div className="flex items-center shrink-0 -mr-1 sm:opacity-75 sm:group-hover:opacity-100 focus-within:opacity-100 transition-opacity duration-150">
        <button
          type="button"
          onClick={() => onEdit(task)}
          aria-label={`Edit "${task.title}"`}
          className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--border-strong)] transition-colors"
        >
          <Pencil className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => onDelete(task)}
          aria-label={`Delete "${task.title}"`}
          className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[var(--text-secondary)] hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-500/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--border-strong)] transition-colors"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
