'use client';

import React from 'react';
import { TaskStats } from '../types';
import {
  BarChart3,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Flame,
  Zap,
  Target,
  Sparkles,
} from 'lucide-react';

interface AnalyticsViewProps {
  stats: TaskStats | null | undefined;
  isLoading?: boolean;
}

export const AnalyticsView: React.FC<AnalyticsViewProps> = ({ stats, isLoading }) => {
  if (isLoading || !stats) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-48 rounded-3xl bg-slate-900/60 border border-slate-800" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="h-64 rounded-3xl bg-slate-900/60 border border-slate-800" />
          <div className="h-64 rounded-3xl bg-slate-900/60 border border-slate-800" />
        </div>
      </div>
    );
  }

  const { total, completionRate, statusBreakdown, priorityBreakdown, overdue } = stats;

  return (
    <div className="space-y-6">
      {/* Productivity Hero Score */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-950/60 via-purple-950/40 to-slate-900/80 border border-indigo-500/30 p-6 md:p-8 shadow-2xl">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5" />
              Productivity Overview
            </div>
            <h2 className="text-2xl md:text-3xl font-bold text-white tracking-tight">
              Task Velocity & Completion
            </h2>
            <p className="text-sm text-slate-300 max-w-xl">
              You have completed <span className="font-semibold text-emerald-400">{statusBreakdown.completed}</span> out of{' '}
              <span className="font-semibold text-white">{total}</span> total assigned tasks.
            </p>
          </div>

          <div className="flex items-center gap-4 bg-slate-900/80 border border-slate-800/80 p-5 rounded-2xl">
            <div className="text-center">
              <div className="text-4xl font-extrabold text-indigo-400 tracking-tight">
                {completionRate}%
              </div>
              <div className="text-xs text-slate-400 mt-0.5">Overall Done</div>
            </div>
            <div className="w-px h-12 bg-slate-800" />
            <div className="text-center">
              <div className="text-4xl font-extrabold text-amber-400 tracking-tight">
                {statusBreakdown.inProgress}
              </div>
              <div className="text-xs text-slate-400 mt-0.5">Active</div>
            </div>
          </div>
        </div>

        {/* Progress bar */}
        <div className="mt-6">
          <div className="flex justify-between text-xs text-slate-400 mb-2 font-medium">
            <span>Overall Progress</span>
            <span>{completionRate}%</span>
          </div>
          <div className="w-full h-3 rounded-full bg-slate-800/80 overflow-hidden p-0.5">
            <div
              className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-purple-500 to-emerald-500 transition-all duration-700 ease-out"
              style={{ width: `${Math.max(completionRate, 3)}%` }}
            />
          </div>
        </div>
      </div>

      {/* Grid: Status Distribution & Priority Distribution */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Status Distribution */}
        <div className="rounded-3xl glass-panel border border-slate-800 p-6 space-y-4">
          <h3 className="font-bold text-sm text-slate-200 flex items-center gap-2">
            <Target className="w-4 h-4 text-indigo-400" />
            Status Distribution
          </h3>

          <div className="space-y-3 pt-2">
            {[
              { label: 'Completed', count: statusBreakdown.completed, color: 'bg-emerald-500', text: 'text-emerald-400' },
              { label: 'In Progress', count: statusBreakdown.inProgress, color: 'bg-amber-500', text: 'text-amber-400' },
              { label: 'Pending', count: statusBreakdown.pending, color: 'bg-indigo-500', text: 'text-indigo-400' },
              { label: 'Cancelled', count: statusBreakdown.cancelled, color: 'bg-rose-500', text: 'text-rose-400' },
            ].map((item) => {
              const pct = total > 0 ? Math.round((item.count / total) * 100) : 0;
              return (
                <div key={item.label} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-300 font-medium">{item.label}</span>
                    <span className={item.text}>{item.count} ({pct}%)</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${item.color} transition-all duration-500`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Priority Breakdown */}
        <div className="rounded-3xl glass-panel border border-slate-800 p-6 space-y-4">
          <h3 className="font-bold text-sm text-slate-200 flex items-center gap-2">
            <Flame className="w-4 h-4 text-rose-400" />
            Priority Breakdown
          </h3>

          <div className="space-y-3 pt-2">
            {[
              { label: 'Urgent', count: priorityBreakdown.urgent, color: 'bg-rose-500', text: 'text-rose-400' },
              { label: 'High', count: priorityBreakdown.high, color: 'bg-amber-500', text: 'text-amber-400' },
              { label: 'Medium', count: priorityBreakdown.medium, color: 'bg-indigo-500', text: 'text-indigo-400' },
              { label: 'Low', count: priorityBreakdown.low, color: 'bg-slate-500', text: 'text-slate-400' },
            ].map((item) => {
              const pct = total > 0 ? Math.round((item.count / total) * 100) : 0;
              return (
                <div key={item.label} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-300 font-medium">{item.label}</span>
                    <span className={item.text}>{item.count} ({pct}%)</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${item.color} transition-all duration-500`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
