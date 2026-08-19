'use client';

import React from 'react';
import { TaskStats } from '../types';
import {
  CheckCircle2,
  Clock,
  AlertTriangle,
  Layers,
  TrendingUp,
} from 'lucide-react';

interface TaskStatsCardsProps {
  stats: TaskStats | null | undefined;
  isLoading?: boolean;
}

export const TaskStatsCards: React.FC<TaskStatsCardsProps> = ({ stats, isLoading }) => {
  if (isLoading || !stats) {
    return (
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {[...Array(5)].map((_, i) => (
          <div
            key={i}
            className="h-24 rounded-2xl bg-slate-900/60 border border-slate-800 animate-pulse"
          />
        ))}
      </div>
    );
  }

  const items = [
    {
      title: 'Total Tasks',
      value: stats.total,
      icon: Layers,
      color: 'from-indigo-500/20 to-blue-500/10 text-indigo-400 border-indigo-500/20',
      iconBg: 'bg-indigo-500/20 text-indigo-400',
    },
    {
      title: 'In Progress',
      value: stats.statusBreakdown.inProgress,
      icon: Clock,
      color: 'from-amber-500/20 to-orange-500/10 text-amber-400 border-amber-500/20',
      iconBg: 'bg-amber-500/20 text-amber-400',
    },
    {
      title: 'Completed',
      value: stats.statusBreakdown.completed,
      icon: CheckCircle2,
      color: 'from-emerald-500/20 to-teal-500/10 text-emerald-400 border-emerald-500/20',
      iconBg: 'bg-emerald-500/20 text-emerald-400',
    },
    {
      title: 'Overdue',
      value: stats.overdue,
      icon: AlertTriangle,
      color: 'from-rose-500/20 to-red-500/10 text-rose-400 border-rose-500/20',
      iconBg: 'bg-rose-500/20 text-rose-400',
    },
    {
      title: 'Completion Rate',
      value: `${stats.completionRate}%`,
      icon: TrendingUp,
      color: 'from-purple-500/20 to-pink-500/10 text-purple-400 border-purple-500/20',
      iconBg: 'bg-purple-500/20 text-purple-400',
    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
      {items.map((item, idx) => {
        const Icon = item.icon;
        return (
          <div
            key={idx}
            className={`relative overflow-hidden rounded-2xl bg-gradient-to-br ${item.color} border p-4 backdrop-blur-sm transition-all hover:scale-[1.02]`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-400">{item.title}</span>
              <div className={`w-7 h-7 rounded-lg ${item.iconBg} flex items-center justify-center`}>
                <Icon className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-2 flex items-baseline gap-1">
              <span className="text-2xl font-bold text-white tracking-tight">
                {item.value}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
};
