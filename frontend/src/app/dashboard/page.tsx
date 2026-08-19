'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useRouter } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api, getApiErrorMessage } from '../../lib/api';
import { Task, TasksResponse, TaskStats, TaskStatus, TaskPriority } from '../../types';
import { Navbar } from '../../components/Navbar';
import { TaskStatsCards } from '../../components/TaskStatsCards';
import { FilterBar } from '../../components/FilterBar';
import { KanbanBoard } from '../../components/KanbanBoard';
import { TaskListView } from '../../components/TaskListView';
import { AnalyticsView } from '../../components/AnalyticsView';
import { TaskModal } from '../../components/TaskModal';
import { TaskDetailModal } from '../../components/TaskDetailModal';
import { Loader2, Plus, RefreshCw } from 'lucide-react';

export default function DashboardPage() {
  const { user, isAuthenticated, isLoading: isAuthLoading } = useAuth();
  const router = useRouter();
  const queryClient = useQueryClient();

  // Tab & View state
  const [activeTab, setActiveTab] = useState<'board' | 'list' | 'analytics'>('board');

  // Filter & Pagination state
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [priority, setPriority] = useState('');
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  // Modal states
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [selectedTaskForEdit, setSelectedTaskForEdit] = useState<Task | null>(null);
  const [selectedTaskForDetail, setSelectedTaskForDetail] = useState<Task | null>(null);
  const [defaultStatusForNewTask, setDefaultStatusForNewTask] = useState<TaskStatus>('PENDING');

  // Redirect if unauthenticated
  useEffect(() => {
    if (!isAuthLoading && !isAuthenticated) {
      router.push('/login');
    }
  }, [isAuthenticated, isAuthLoading, router]);

  // Reset page when filters change
  useEffect(() => {
    setPage(1);
  }, [search, status, priority, sortBy, sortOrder]);

  // 1. Fetch Tasks Query
  const {
    data: tasksResponse,
    isLoading: isTasksLoading,
    isFetching: isTasksFetching,
    refetch: refetchTasks,
  } = useQuery<TasksResponse>({
    queryKey: ['tasks', page, search, status, priority, sortBy, sortOrder],
    queryFn: async () => {
      const params: any = {
        page,
        limit: activeTab === 'board' ? 50 : 10,
        sortBy,
        sortOrder,
      };
      if (search.trim()) params.search = search.trim();
      if (status) params.status = status;
      if (priority) params.priority = priority;

      const res = await api.get('/tasks', { params });
      return res.data;
    },
    enabled: isAuthenticated,
  });

  // 2. Fetch Stats Summary Query
  const { data: statsData, isLoading: isStatsLoading, refetch: refetchStats } = useQuery<TaskStats>({
    queryKey: ['taskStats'],
    queryFn: async () => {
      const res = await api.get('/tasks/stats/summary');
      return res.data;
    },
    enabled: isAuthenticated,
  });

  // 3. Create Task Mutation
  const createTaskMutation = useMutation({
    mutationFn: async (newTaskData: any) => {
      const res = await api.post('/tasks', newTaskData);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      queryClient.invalidateQueries({ queryKey: ['taskStats'] });
    },
  });

  // 4. Update Task Mutation
  const updateTaskMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: any }) => {
      const res = await api.patch(`/tasks/${id}`, data);
      return res.data;
    },
    onSuccess: (updatedTask) => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      queryClient.invalidateQueries({ queryKey: ['taskStats'] });
      if (selectedTaskForDetail?.id === updatedTask.id) {
        setSelectedTaskForDetail(updatedTask);
      }
    },
  });

  // 5. Delete Task Mutation
  const deleteTaskMutation = useMutation({
    mutationFn: async (taskId: string) => {
      await api.delete(`/tasks/${taskId}`);
      return taskId;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      queryClient.invalidateQueries({ queryKey: ['taskStats'] });
      setSelectedTaskForDetail(null);
    },
  });

  if (isAuthLoading || !isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#0b0f19] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
      </div>
    );
  }

  const tasks = tasksResponse?.data || [];
  const meta = tasksResponse?.meta || null;

  // Handlers
  const handleOpenCreateModal = (defaultColStatus?: TaskStatus) => {
    setSelectedTaskForEdit(null);
    setDefaultStatusForNewTask(defaultColStatus || 'PENDING');
    setIsCreateModalOpen(true);
  };

  const handleOpenEditModal = (task: Task) => {
    setSelectedTaskForEdit(task);
    setIsCreateModalOpen(true);
  };

  const handleSaveTask = async (taskData: any) => {
    if (selectedTaskForEdit) {
      await updateTaskMutation.mutateAsync({
        id: selectedTaskForEdit.id,
        data: taskData,
      });
    } else {
      await createTaskMutation.mutateAsync({
        ...taskData,
        status: taskData.status || defaultStatusForNewTask,
      });
    }
  };

  const handleStatusChange = async (task: Task, newStatus: TaskStatus) => {
    await updateTaskMutation.mutateAsync({
      id: task.id,
      data: { status: newStatus },
    });
  };

  const handleDeleteTask = async (taskId: string) => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      await deleteTaskMutation.mutateAsync(taskId);
    }
  };

  const handleResetFilters = () => {
    setSearch('');
    setStatus('');
    setPriority('');
    setSortBy('createdAt');
    setSortOrder('desc');
  };

  return (
    <div className="min-h-screen bg-[#0b0f19] text-slate-100 flex flex-col selection:bg-indigo-500 selection:text-white">
      {/* Navigation */}
      <Navbar
        onOpenCreateModal={() => handleOpenCreateModal()}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
      />

      <main className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 flex-1 space-y-8">
        {/* Top Stats Overview */}
        <TaskStatsCards stats={statsData} isLoading={isStatsLoading} />

        {/* Filters & Actions Bar (visible on Board and List view) */}
        {activeTab !== 'analytics' && (
          <div className="flex flex-col gap-4">
            <FilterBar
              search={search}
              setSearch={setSearch}
              status={status}
              setStatus={setStatus}
              priority={priority}
              setPriority={setPriority}
              sortBy={sortBy}
              setSortBy={setSortBy}
              sortOrder={sortOrder}
              setSortOrder={setSortOrder}
              onReset={handleResetFilters}
            />
          </div>
        )}

        {/* Main Content Views */}
        {isTasksLoading ? (
          <div className="py-24 flex flex-col items-center justify-center gap-3">
            <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
            <span className="text-xs text-slate-400 font-medium">
              Loading your tasks and real-time weather context...
            </span>
          </div>
        ) : (
          <>
            {activeTab === 'board' && (
              <KanbanBoard
                tasks={tasks}
                onEdit={handleOpenEditModal}
                onDelete={handleDeleteTask}
                onStatusChange={handleStatusChange}
                onSelect={setSelectedTaskForDetail}
                onOpenCreateModal={handleOpenCreateModal}
              />
            )}

            {activeTab === 'list' && (
              <TaskListView
                tasks={tasks}
                meta={meta}
                page={page}
                setPage={setPage}
                onEdit={handleOpenEditModal}
                onDelete={handleDeleteTask}
                onStatusChange={handleStatusChange}
                onSelect={setSelectedTaskForDetail}
              />
            )}

            {activeTab === 'analytics' && (
              <AnalyticsView stats={statsData} isLoading={isStatsLoading} />
            )}
          </>
        )}
      </main>

      {/* Task Create / Edit Modal */}
      <TaskModal
        isOpen={isCreateModalOpen}
        onClose={() => {
          setIsCreateModalOpen(false);
          setSelectedTaskForEdit(null);
        }}
        onSave={handleSaveTask}
        task={selectedTaskForEdit}
      />

      {/* Task Detail Modal */}
      <TaskDetailModal
        isOpen={!!selectedTaskForDetail}
        task={selectedTaskForDetail}
        onClose={() => setSelectedTaskForDetail(null)}
        onEdit={(task) => {
          setSelectedTaskForDetail(null);
          handleOpenEditModal(task);
        }}
        onDelete={handleDeleteTask}
        onStatusChange={handleStatusChange}
      />
    </div>
  );
}
