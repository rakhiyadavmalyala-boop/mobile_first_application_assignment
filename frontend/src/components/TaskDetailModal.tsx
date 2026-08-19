'use client';

import React from 'react';
import { Task, TaskStatus, TaskPriority } from '../types';
import { WeatherWidget } from './WeatherWidget';
import {
  X,
  Calendar,
  Clock,
  MapPin,
  Paperclip,
  CheckCircle2,
  Trash2,
  Edit,
  ExternalLink,
  Download,
  FileText,
  AlertTriangle,
} from 'lucide-react';
import { format, parseISO } from 'date-fns';
import confetti from 'canvas-confetti';

interface TaskDetailModalProps {
  task: Task | null;
  isOpen: boolean;
  onClose: () => void;
  onEdit: (task: Task) => void;
  onDelete: (taskId: string) => void;
  onStatusChange: (task: Task, newStatus: TaskStatus) => void;
}

export const TaskDetailModal: React.FC<TaskDetailModalProps> = ({
  task,
  isOpen,
  onClose,
  onEdit,
  onDelete,
  onStatusChange,
}) => {
  if (!isOpen || !task) return null;

  const isCompleted = task.status === 'COMPLETED';

  const handleToggleComplete = () => {
    const nextStatus: TaskStatus = isCompleted ? 'PENDING' : 'COMPLETED';
    if (nextStatus === 'COMPLETED') {
      confetti({ particleCount: 60, spread: 70, origin: { y: 0.7 } });
    }
    onStatusChange(task, nextStatus);
  };

  const priorityStyles: Record<TaskPriority, { bg: string; text: string; label: string }> = {
    URGENT: { bg: 'bg-rose-500/20 text-rose-300 border-rose-500/30', text: 'text-rose-400', label: 'Urgent Priority' },
    HIGH: { bg: 'bg-amber-500/20 text-amber-300 border-amber-500/30', text: 'text-amber-400', label: 'High Priority' },
    MEDIUM: { bg: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30', text: 'text-indigo-400', label: 'Medium Priority' },
    LOW: { bg: 'bg-slate-500/20 text-slate-300 border-slate-500/30', text: 'text-slate-400', label: 'Low Priority' },
  };

  const priorityInfo = priorityStyles[task.priority] || priorityStyles.MEDIUM;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm overflow-y-auto">
      <div className="relative w-full max-w-2xl rounded-3xl glass-panel border border-slate-700/80 bg-[#0f172a]/95 shadow-2xl p-6 my-8 text-slate-100 animate-in fade-in zoom-in-95 duration-200">
        {/* Top bar with status & actions */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <span
              className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${priorityInfo.bg}`}
            >
              {priorityInfo.label}
            </span>

            <select
              value={task.status}
              onChange={(e) => onStatusChange(task, e.target.value as TaskStatus)}
              className="px-2.5 py-1 rounded-full bg-slate-800 border border-slate-700 text-xs font-semibold text-slate-200 outline-none cursor-pointer"
            >
              <option value="PENDING">Pending</option>
              <option value="IN_PROGRESS">In Progress</option>
              <option value="COMPLETED">Completed</option>
              <option value="CANCELLED">Cancelled</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                onClose();
                onEdit(task);
              }}
              className="p-2 rounded-xl text-slate-400 hover:text-indigo-300 hover:bg-indigo-500/10 transition-colors"
              title="Edit Task"
            >
              <Edit className="w-4 h-4" />
            </button>
            <button
              onClick={() => {
                onClose();
                onDelete(task.id);
              }}
              className="p-2 rounded-xl text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
              title="Delete Task"
            >
              <Trash2 className="w-4 h-4" />
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-xl text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Task Title */}
        <div className="mt-5">
          <h1
            className={`text-xl font-bold ${
              isCompleted ? 'text-slate-400 line-through' : 'text-white'
            }`}
          >
            {task.title}
          </h1>
        </div>

        {/* Live Weather Widget Section */}
        {task.location && (
          <div className="mt-4">
            <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-sky-400" />
              Location & Real-Time Weather Context
            </h4>
            <WeatherWidget weather={task.weather} location={task.location} />
          </div>
        )}

        {/* Description */}
        <div className="mt-5">
          <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
            Description
          </h4>
          {task.description ? (
            <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 text-sm text-slate-300 whitespace-pre-wrap leading-relaxed">
              {task.description}
            </div>
          ) : (
            <p className="text-xs text-slate-500 italic">No description provided.</p>
          )}
        </div>

        {/* Attachments Section */}
        {task.attachments && task.attachments.length > 0 && (
          <div className="mt-5">
            <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <Paperclip className="w-3.5 h-3.5 text-indigo-400" />
              Attached Files ({task.attachments.length})
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {task.attachments.map((file, idx) => {
                const isImage =
                  file.mimeType?.startsWith('image/') ||
                  file.url.match(/\.(jpeg|jpg|gif|png|webp)$/i);
                return (
                  <div
                    key={idx}
                    className="flex items-center justify-between p-3 rounded-xl bg-slate-900/80 border border-slate-800 hover:border-slate-700 transition-all"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      {isImage ? (
                        <img
                          src={file.url}
                          alt={file.originalName}
                          className="w-10 h-10 rounded-lg object-cover border border-slate-700 flex-shrink-0"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-lg bg-indigo-500/20 flex items-center justify-center flex-shrink-0">
                          <FileText className="w-5 h-5 text-indigo-400" />
                        </div>
                      )}
                      <div className="min-w-0">
                        <span className="text-xs font-semibold text-slate-200 truncate block">
                          {file.originalName}
                        </span>
                        <span className="text-[10px] text-slate-400">Attached asset</span>
                      </div>
                    </div>

                    <a
                      href={file.url}
                      target="_blank"
                      rel="noreferrer"
                      className="p-2 rounded-lg bg-slate-800 hover:bg-indigo-600 hover:text-white text-slate-400 transition-colors"
                      title="Open attachment"
                    >
                      <Download className="w-3.5 h-3.5" />
                    </a>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Tags */}
        {task.tags && task.tags.length > 0 && (
          <div className="mt-5">
            <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Tags
            </h4>
            <div className="flex flex-wrap gap-1.5">
              {task.tags.map((tag, idx) => (
                <span
                  key={idx}
                  className="px-2.5 py-1 rounded-lg bg-indigo-500/15 text-indigo-300 border border-indigo-500/25 text-xs font-medium"
                >
                  #{tag}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Metadata Footer */}
        <div className="mt-6 pt-4 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-400">
          <div className="space-y-1">
            {task.dueDate && (
              <div className="flex items-center gap-1.5 text-slate-300">
                <Calendar className="w-3.5 h-3.5 text-indigo-400" />
                <span>Due: {format(parseISO(task.dueDate), 'PPP')}</span>
              </div>
            )}
            <div className="flex items-center gap-1.5 text-slate-500 text-[11px]">
              <Clock className="w-3.5 h-3.5" />
              <span>Created {format(parseISO(task.createdAt), 'PPP p')}</span>
            </div>
          </div>

          <button
            onClick={handleToggleComplete}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
              isCompleted
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 hover:bg-emerald-500/30'
                : 'bg-indigo-600 text-white hover:bg-indigo-500 shadow-md shadow-indigo-600/20'
            }`}
          >
            <CheckCircle2 className="w-4 h-4" />
            {isCompleted ? 'Completed ✓ (Click to reopen)' : 'Mark as Completed'}
          </button>
        </div>
      </div>
    </div>
  );
};
