'use client';

import React from 'react';
import { Task, TaskStatus, TaskPriority } from '../types';
import { WeatherWidget } from './WeatherWidget';
import {
  Calendar,
  CheckCircle2,
  Circle,
  Clock,
  MoreVertical,
  Paperclip,
  Trash2,
  Edit2,
  Tag,
  AlertCircle,
} from 'lucide-react';
import { format, isPast, isToday, isTomorrow, parseISO } from 'date-fns';
import confetti from 'canvas-confetti';

interface TaskCardProps {
  task: Task;
  onEdit: (task: Task) => void;
  onDelete: (taskId: string) => void;
  onStatusChange: (task: Task, newStatus: TaskStatus) => void;
  onSelect: (task: Task) => void;
}

export const TaskCard: React.FC<TaskCardProps> = ({
  task,
  onEdit,
  onDelete,
  onStatusChange,
  onSelect,
}) => {
  const isCompleted = task.status === 'COMPLETED';

  const handleToggleComplete = (e: React.MouseEvent) => {
    e.stopPropagation();
    const nextStatus: TaskStatus = isCompleted ? 'PENDING' : 'COMPLETED';
    if (nextStatus === 'COMPLETED') {
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.8 },
      });
    }
    onStatusChange(task, nextStatus);
  };

  const priorityStyles: Record<TaskPriority, { bg: string; text: string; dot: string; label: string }> = {
    URGENT: { bg: 'bg-rose-500/15 border-rose-500/30', text: 'text-rose-400', dot: 'bg-rose-500', label: 'Urgent' },
    HIGH: { bg: 'bg-amber-500/15 border-amber-500/30', text: 'text-amber-400', dot: 'bg-amber-500', label: 'High' },
    MEDIUM: { bg: 'bg-indigo-500/15 border-indigo-500/30', text: 'text-indigo-400', dot: 'bg-indigo-500', label: 'Medium' },
    LOW: { bg: 'bg-slate-500/15 border-slate-500/30', text: 'text-slate-400', dot: 'bg-slate-500', label: 'Low' },
  };

  const currentPriority = priorityStyles[task.priority] || priorityStyles.MEDIUM;

  const formatDueDate = (dateStr?: string | null) => {
    if (!dateStr) return null;
    try {
      const date = parseISO(dateStr);
      const overdue = isPast(date) && !isCompleted && !isToday(date);

      let text = format(date, 'MMM d');
      if (isToday(date)) text = 'Today';
      if (isTomorrow(date)) text = 'Tomorrow';

      return { text, overdue };
    } catch {
      return null;
    }
  };

  const dueInfo = formatDueDate(task.dueDate);

  return (
    <div
      onClick={() => onSelect(task)}
      className={`group relative rounded-2xl glass-panel p-4 glass-panel-hover cursor-pointer transition-all border ${
        isCompleted
          ? 'opacity-70 bg-slate-900/40 border-slate-800/50'
          : 'border-slate-800/80 hover:border-indigo-500/40'
      }`}
    >
      {/* Header: Priority & Quick Actions */}
      <div className="flex items-center justify-between gap-2 mb-2.5">
        <div className="flex items-center gap-2">
          {/* Priority Pill */}
          <span
            className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-semibold border ${currentPriority.bg} ${currentPriority.text}`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${currentPriority.dot}`} />
            {currentPriority.label}
          </span>

          {/* Due date badge */}
          {dueInfo && (
            <span
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium ${
                dueInfo.overdue
                  ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                  : 'bg-slate-800 text-slate-300 border border-slate-700/60'
              }`}
            >
              {dueInfo.overdue ? (
                <AlertCircle className="w-3 h-3 text-rose-400" />
              ) : (
                <Calendar className="w-3 h-3 text-slate-400" />
              )}
              {dueInfo.text}
            </span>
          )}
        </div>

        {/* Action icons */}
        <div className="flex items-center gap-1 opacity-80 group-hover:opacity-100 transition-opacity">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onEdit(task);
            }}
            title="Edit task"
            className="p-1 rounded-lg text-slate-400 hover:text-indigo-300 hover:bg-indigo-500/10 transition-colors"
          >
            <Edit2 className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDelete(task.id);
            }}
            title="Delete task"
            className="p-1 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Task Title & Completion toggle */}
      <div className="flex items-start gap-2.5 mb-2">
        <button
          onClick={handleToggleComplete}
          className="mt-0.5 text-slate-400 hover:text-indigo-400 transition-colors flex-shrink-0"
        >
          {isCompleted ? (
            <CheckCircle2 className="w-5 h-5 text-emerald-400 fill-emerald-400/20" />
          ) : (
            <Circle className="w-5 h-5 hover:text-indigo-400" />
          )}
        </button>

        <h3
          className={`font-semibold text-sm leading-snug ${
            isCompleted ? 'text-slate-400 line-through' : 'text-slate-100 group-hover:text-indigo-200'
          }`}
        >
          {task.title}
        </h3>
      </div>

      {/* Description excerpt */}
      {task.description && (
        <p className="text-xs text-slate-400 line-clamp-2 mb-3 pl-7">
          {task.description}
        </p>
      )}

      {/* Tags */}
      {task.tags && task.tags.length > 0 && (
        <div className="flex flex-wrap gap-1 mb-3 pl-7">
          {task.tags.map((tag, idx) => (
            <span
              key={idx}
              className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-slate-800/80 text-[10px] text-slate-400 border border-slate-700/50"
            >
              #{tag}
            </span>
          ))}
        </div>
      )}

      {/* Footer: Live Weather & Attachment pill */}
      <div className="pt-2 border-t border-slate-800/60 flex items-center justify-between gap-2 text-xs">
        {/* Weather context */}
        <div className="min-w-0">
          <WeatherWidget weather={task.weather} location={task.location} compact />
        </div>

        {/* Attachment count */}
        {task.attachments && task.attachments.length > 0 && (
          <div
            title={`${task.attachments.length} attached file(s)`}
            className="flex items-center gap-1 text-[11px] text-slate-400 bg-slate-800/60 px-2 py-0.5 rounded border border-slate-700/50 flex-shrink-0"
          >
            <Paperclip className="w-3 h-3 text-indigo-400" />
            <span>{task.attachments.length}</span>
          </div>
        )}
      </div>
    </div>
  );
};
