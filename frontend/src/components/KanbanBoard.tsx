'use client';

import React from 'react';
import { Task, TaskStatus } from '../types';
import { TaskCard } from './TaskCard';
import { Plus, Circle, Clock, CheckCircle2, XCircle } from 'lucide-react';

interface KanbanBoardProps {
  tasks: Task[];
  onEdit: (task: Task) => void;
  onDelete: (taskId: string) => void;
  onStatusChange: (task: Task, newStatus: TaskStatus) => void;
  onSelect: (task: Task) => void;
  onOpenCreateModal: (defaultStatus?: TaskStatus) => void;
}

interface ColumnConfig {
  status: TaskStatus;
  title: string;
  icon: React.ComponentType<any>;
  color: string;
  borderColor: string;
  badgeColor: string;
}

export const KanbanBoard: React.FC<KanbanBoardProps> = ({
  tasks,
  onEdit,
  onDelete,
  onStatusChange,
  onSelect,
  onOpenCreateModal,
}) => {
  const columns: ColumnConfig[] = [
    {
      status: 'PENDING',
      title: 'To Do',
      icon: Circle,
      color: 'text-slate-300',
      borderColor: 'border-slate-800',
      badgeColor: 'bg-slate-800 text-slate-300',
    },
    {
      status: 'IN_PROGRESS',
      title: 'In Progress',
      icon: Clock,
      color: 'text-amber-400',
      borderColor: 'border-amber-500/30',
      badgeColor: 'bg-amber-500/20 text-amber-300 border border-amber-500/30',
    },
    {
      status: 'COMPLETED',
      title: 'Completed',
      icon: CheckCircle2,
      color: 'text-emerald-400',
      borderColor: 'border-emerald-500/30',
      badgeColor: 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30',
    },
    {
      status: 'CANCELLED',
      title: 'Cancelled',
      icon: XCircle,
      color: 'text-rose-400',
      borderColor: 'border-rose-500/30',
      badgeColor: 'bg-rose-500/20 text-rose-300 border border-rose-500/30',
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
      {columns.map((col) => {
        const colTasks = tasks.filter((t) => t.status === col.status);
        const Icon = col.icon;

        return (
          <div
            key={col.status}
            className="flex flex-col rounded-3xl bg-slate-900/40 border border-slate-800/80 p-4 min-h-[500px]"
          >
            {/* Column Header */}
            <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-800/80">
              <div className="flex items-center gap-2">
                <Icon className={`w-4 h-4 ${col.color}`} />
                <h3 className="font-bold text-sm text-slate-200 tracking-tight">
                  {col.title}
                </h3>
                <span
                  className={`px-2 py-0.5 rounded-full text-xs font-semibold ${col.badgeColor}`}
                >
                  {colTasks.length}
                </span>
              </div>

              <button
                onClick={() => onOpenCreateModal(col.status)}
                title={`Add task to ${col.title}`}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            {/* Task list in column */}
            <div className="flex-1 space-y-3 overflow-y-auto max-h-[calc(100vh-320px)] pr-1">
              {colTasks.length === 0 ? (
                <div className="h-32 border-2 border-dashed border-slate-800/80 rounded-2xl flex flex-col items-center justify-center text-slate-500 text-xs p-4 text-center">
                  <span>No tasks in {col.title}</span>
                  <button
                    onClick={() => onOpenCreateModal(col.status)}
                    className="mt-2 text-indigo-400 hover:underline font-medium"
                  >
                    + Add a task
                  </button>
                </div>
              ) : (
                colTasks.map((task) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    onEdit={onEdit}
                    onDelete={onDelete}
                    onStatusChange={onStatusChange}
                    onSelect={onSelect}
                  />
                ))
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};
