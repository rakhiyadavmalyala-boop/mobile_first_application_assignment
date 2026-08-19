'use client';

import React from 'react';
import { Task, TaskStatus, TaskPriority, PaginationMeta } from '../types';
import { WeatherWidget } from './WeatherWidget';
import {
  Calendar,
  CheckCircle2,
  Circle,
  MoreVertical,
  Paperclip,
  Trash2,
  Edit2,
  ChevronLeft,
  ChevronRight,
  ArrowUpDown,
  Tag,
  AlertTriangle,
} from 'lucide-react';
import { format, parseISO, isPast, isToday } from 'date-fns';
import confetti from 'canvas-confetti';

interface TaskListViewProps {
  tasks: Task[];
  meta: PaginationMeta | null;
  page: number;
  setPage: (p: number) => void;
  onEdit: (task: Task) => void;
  onDelete: (taskId: string) => void;
  onStatusChange: (task: Task, newStatus: TaskStatus) => void;
  onSelect: (task: Task) => void;
}

export const TaskListView: React.FC<TaskListViewProps> = ({
  tasks,
  meta,
  page,
  setPage,
  onEdit,
  onDelete,
  onStatusChange,
  onSelect,
}) => {
  const priorityBadges: Record<TaskPriority, { bg: string; text: string; label: string }> = {
    URGENT: { bg: 'bg-rose-500/15 border-rose-500/30 text-rose-400', text: 'text-rose-400', label: 'Urgent' },
    HIGH: { bg: 'bg-amber-500/15 border-amber-500/30 text-amber-400', text: 'text-amber-400', label: 'High' },
    MEDIUM: { bg: 'bg-indigo-500/15 border-indigo-500/30 text-indigo-400', text: 'text-indigo-400', label: 'Medium' },
    LOW: { bg: 'bg-slate-500/15 border-slate-500/30 text-slate-400', text: 'text-slate-400', label: 'Low' },
  };

  const statusBadges: Record<TaskStatus, { bg: string; text: string; label: string }> = {
    PENDING: { bg: 'bg-slate-800 text-slate-300 border-slate-700', text: 'text-slate-300', label: 'Pending' },
    IN_PROGRESS: { bg: 'bg-amber-500/15 text-amber-300 border-amber-500/30', text: 'text-amber-300', label: 'In Progress' },
    COMPLETED: { bg: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30', text: 'text-emerald-300', label: 'Completed' },
    CANCELLED: { bg: 'bg-rose-500/15 text-rose-300 border-rose-500/30', text: 'text-rose-300', label: 'Cancelled' },
  };

  if (tasks.length === 0) {
    return (
      <div className="py-16 text-center rounded-3xl glass-panel border border-slate-800">
        <div className="w-12 h-12 rounded-2xl bg-slate-800/80 text-slate-400 flex items-center justify-center mx-auto mb-3">
          <CheckCircle2 className="w-6 h-6" />
        </div>
        <h3 className="font-semibold text-slate-200">No tasks found</h3>
        <p className="text-xs text-slate-400 mt-1">
          Try adjusting your search or filters, or create a new task.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="overflow-x-auto rounded-3xl glass-panel border border-slate-800/80">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-slate-800 bg-slate-900/60 text-slate-400 font-semibold uppercase tracking-wider">
              <th className="py-3.5 px-4 w-10"></th>
              <th className="py-3.5 px-4">Task Details</th>
              <th className="py-3.5 px-4">Status</th>
              <th className="py-3.5 px-4">Priority</th>
              <th className="py-3.5 px-4">Due Date</th>
              <th className="py-3.5 px-4">Weather / Location</th>
              <th className="py-3.5 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60">
            {tasks.map((task) => {
              const isCompleted = task.status === 'COMPLETED';
              const priorityInfo = priorityBadges[task.priority] || priorityBadges.MEDIUM;
              const statusInfo = statusBadges[task.status] || statusBadges.PENDING;

              return (
                <tr
                  key={task.id}
                  onClick={() => onSelect(task)}
                  className="hover:bg-slate-800/40 cursor-pointer transition-colors group"
                >
                  {/* Complete Checkbox */}
                  <td
                    className="py-3.5 px-4"
                    onClick={(e) => {
                      e.stopPropagation();
                      const next = isCompleted ? 'PENDING' : 'COMPLETED';
                      if (next === 'COMPLETED') confetti({ particleCount: 40, spread: 60 });
                      onStatusChange(task, next);
                    }}
                  >
                    <button className="text-slate-400 hover:text-indigo-400">
                      {isCompleted ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                      ) : (
                        <Circle className="w-5 h-5 hover:text-indigo-400" />
                      )}
                    </button>
                  </td>

                  {/* Title & Description & Tags */}
                  <td className="py-3.5 px-4">
                    <div className="font-semibold text-sm text-slate-100 group-hover:text-indigo-300 transition-colors">
                      <span className={isCompleted ? 'line-through text-slate-500' : ''}>
                        {task.title}
                      </span>
                    </div>
                    {task.description && (
                      <p className="text-[11px] text-slate-400 line-clamp-1 mt-0.5 max-w-md">
                        {task.description}
                      </p>
                    )}
                    {task.tags && task.tags.length > 0 && (
                      <div className="flex gap-1 mt-1.5">
                        {task.tags.map((t, idx) => (
                          <span
                            key={idx}
                            className="px-1.5 py-0.2 rounded bg-slate-800 text-[10px] text-slate-400"
                          >
                            #{t}
                          </span>
                        ))}
                      </div>
                    )}
                  </td>

                  {/* Status Dropdown */}
                  <td className="py-3.5 px-4" onClick={(e) => e.stopPropagation()}>
                    <select
                      value={task.status}
                      onChange={(e) => onStatusChange(task, e.target.value as TaskStatus)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-semibold border ${statusInfo.bg} bg-transparent outline-none cursor-pointer`}
                    >
                      <option value="PENDING" className="bg-slate-900 text-white">Pending</option>
                      <option value="IN_PROGRESS" className="bg-slate-900 text-white">In Progress</option>
                      <option value="COMPLETED" className="bg-slate-900 text-white">Completed</option>
                      <option value="CANCELLED" className="bg-slate-900 text-white">Cancelled</option>
                    </select>
                  </td>

                  {/* Priority */}
                  <td className="py-3.5 px-4">
                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold border ${priorityInfo.bg}`}
                    >
                      {priorityInfo.label}
                    </span>
                  </td>

                  {/* Due Date */}
                  <td className="py-3.5 px-4 text-slate-300">
                    {task.dueDate ? (
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        {format(parseISO(task.dueDate), 'MMM d, yyyy')}
                      </span>
                    ) : (
                      <span className="text-slate-500 italic">No date</span>
                    )}
                  </td>

                  {/* Weather Context */}
                  <td className="py-3.5 px-4">
                    <WeatherWidget weather={task.weather} location={task.location} compact />
                  </td>

                  {/* Action buttons */}
                  <td className="py-3.5 px-4 text-right" onClick={(e) => e.stopPropagation()}>
                    <div className="flex items-center justify-end gap-1">
                      <button
                        onClick={() => onEdit(task)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-300 hover:bg-indigo-500/10"
                        title="Edit task"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => onDelete(task.id)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10"
                        title="Delete task"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      {meta && meta.totalPages > 1 && (
        <div className="flex items-center justify-between px-2 pt-2 text-xs text-slate-400">
          <div>
            Showing <span className="font-semibold text-white">{tasks.length}</span> of{' '}
            <span className="font-semibold text-white">{meta.total}</span> tasks
          </div>

          <div className="flex items-center gap-2">
            <button
              disabled={!meta.hasPrevPage}
              onClick={() => setPage(page - 1)}
              className="p-2 rounded-xl bg-slate-900/80 border border-slate-800 text-slate-300 hover:text-white disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-xs font-semibold px-2">
              Page {meta.page} of {meta.totalPages}
            </span>
            <button
              disabled={!meta.hasNextPage}
              onClick={() => setPage(page + 1)}
              className="p-2 rounded-xl bg-slate-900/80 border border-slate-800 text-slate-300 hover:text-white disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
