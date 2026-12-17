import { Check, Pencil, Trash2, AlertCircle } from 'lucide-react';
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
        task.completed ? 'bg-white/[0.01]' : 'hover:bg-white/[0.025]'
      }`}
    >
      {/* 44x44 accessible touch hitbox for completion toggle */}
      <button
        type="button"
        onClick={() => onToggle(task.id)}
        aria-label={task.completed ? `Mark "${task.title}" as active` : `Mark "${task.title}" as completed`}
        aria-pressed={task.completed}
        className="min-h-[44px] min-w-[44px] -ml-1 flex items-center justify-center rounded-xl shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40 active:scale-95 transition-transform duration-150"
      >
        <span
          className={`w-[22px] h-[22px] rounded-full border flex items-center justify-center transition-all duration-150 ${
            task.completed
              ? 'bg-emerald-500 border-emerald-500 text-[#070709]'
              : task.priority === 'high'
              ? 'border-amber-400/75 group-hover:border-amber-300 bg-transparent'
              : 'border-zinc-600 group-hover:border-zinc-300 bg-transparent'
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
            task.completed ? 'line-through text-zinc-500' : 'text-zinc-100'
          }`}
        >
          {task.title}
        </p>

        {task.notes && (
          <p
            className={`mt-1 text-xs sm:text-[13px] leading-relaxed break-words ${
              task.completed ? 'text-zinc-600' : 'text-zinc-400'
            }`}
          >
            {task.notes}
          </p>
        )}

        {/* Unboxed inline metadata with typographic separators */}
        <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-zinc-400">
          <span className={task.completed ? 'text-zinc-600' : 'text-zinc-300'}>
            {task.category}
          </span>
          <span aria-hidden="true" className="text-zinc-600">
            ·
          </span>
          <span className={`font-mono tabular-nums ${task.completed ? 'text-zinc-600' : 'text-zinc-400'}`}>
            {task.due}
          </span>
          <span aria-hidden="true" className="text-zinc-600">
            ·
          </span>
          <span
            className={`inline-flex items-center gap-1 ${
              task.completed
                ? 'text-zinc-600'
                : task.priority === 'high'
                ? 'text-amber-300'
                : 'text-zinc-400'
            }`}
          >
            {task.priority === 'high' && !task.completed && (
              <AlertCircle className="w-3 h-3 shrink-0" aria-hidden="true" />
            )}
            <span>{PRIORITY_TEXT[task.priority]}</span>
          </span>
          {task.completed && (
            <>
              <span aria-hidden="true" className="text-zinc-600">
                ·
              </span>
              <span className="text-emerald-400/90">Done</span>
            </>
          )}
        </div>
      </div>

      {/* Action buttons — always reachable on mobile, subtle opacity reveal on desktop hover */}
      <div className="flex items-center shrink-0 -mr-1 sm:opacity-70 sm:group-hover:opacity-100 focus-within:opacity-100 transition-opacity duration-150">
        <button
          type="button"
          onClick={() => onEdit(task)}
          aria-label={`Edit "${task.title}"`}
          className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-zinc-400 hover:text-zinc-100 hover:bg-white/[0.06] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40 transition-colors"
        >
          <Pencil className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => onDelete(task)}
          aria-label={`Delete "${task.title}"`}
          className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-zinc-400 hover:text-rose-400 hover:bg-rose-500/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40 transition-colors"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
