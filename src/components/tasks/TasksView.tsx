import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Task, TaskStatus, TaskPriority } from '../../types';
import {
  CheckSquare,
  Columns,
  List,
  Plus,
  Search,
  CheckCircle2,
  Clock,
  User,
  Trash2,
  MoveRight,
  ChevronRight,
  AlertCircle,
} from 'lucide-react';

interface TasksViewProps {
  kanbanMode?: boolean;
}

export const TasksView: React.FC<TasksViewProps> = ({ kanbanMode = false }) => {
  const {
    tasks,
    updateTaskStatus,
    deleteTask,
    setIsNewTaskOpen,
    projects,
    team,
  } = useApp();

  const [activeTab, setActiveTab] = useState<'kanban' | 'list'>(kanbanMode ? 'kanban' : 'list');
  const [searchQuery, setSearchQuery] = useState('');
  const [priorityFilter, setPriorityFilter] = useState<string>('All');
  const [projectFilter, setProjectFilter] = useState<string>('All');

  const filteredTasks = tasks.filter(t => {
    const matchesSearch =
      t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.projectName.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesPriority = priorityFilter === 'All' || t.priority === priorityFilter;
    const matchesProject = projectFilter === 'All' || t.projectId === projectFilter;
    return matchesSearch && matchesPriority && matchesProject;
  });

  const columns: { status: TaskStatus; label: string; color: string }[] = [
    { status: 'To Do', label: 'To Do', color: 'border-zinc-400 text-zinc-400' },
    { status: 'In Progress', label: 'In Progress', color: 'border-blue-500 text-blue-500' },
    { status: 'In Review', label: 'In Review', color: 'border-amber-500 text-amber-500' },
    { status: 'Done', label: 'Done', color: 'border-emerald-500 text-emerald-500' },
  ];

  const handleDragStart = (e: React.DragEvent, id: string) => {
    e.dataTransfer.setData('taskId', id);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent, targetStatus: TaskStatus) => {
    e.preventDefault();
    const taskId = e.dataTransfer.getData('taskId');
    if (taskId) {
      updateTaskStatus(taskId, targetStatus);
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 flex items-center gap-2.5">
            {activeTab === 'kanban' ? (
              <Columns className="w-6 h-6 text-blue-500" />
            ) : (
              <CheckSquare className="w-6 h-6 text-blue-500" />
            )}
            <span>{activeTab === 'kanban' ? 'Kanban Board' : 'Task Workspace'}</span>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-500">
              {tasks.length} Total
            </span>
          </h1>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
            Organize task deliverables, assign leads, and monitor pipeline stages.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* View toggle */}
          <div className="flex items-center gap-1 border border-zinc-200 dark:border-zinc-800 p-0.5 rounded-xl bg-zinc-50 dark:bg-zinc-900">
            <button
              onClick={() => setActiveTab('kanban')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                activeTab === 'kanban'
                  ? 'bg-white dark:bg-zinc-800 text-blue-600 dark:text-blue-400 shadow-sm'
                  : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200'
              }`}
            >
              <Columns className="w-3.5 h-3.5" />
              <span>Kanban</span>
            </button>
            <button
              onClick={() => setActiveTab('list')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                activeTab === 'list'
                  ? 'bg-white dark:bg-zinc-800 text-blue-600 dark:text-blue-400 shadow-sm'
                  : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200'
              }`}
            >
              <List className="w-3.5 h-3.5" />
              <span>List</span>
            </button>
          </div>

          <button
            id="btn-create-task-trigger"
            onClick={() => setIsNewTaskOpen(true)}
            className="flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-xl shadow-md shadow-blue-500/20 active:scale-98 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>New Task</span>
          </button>
        </div>
      </div>

      {/* Filter Controls */}
      <div className="p-4 rounded-2xl bg-white dark:bg-[#111622] border border-zinc-200 dark:border-zinc-800/80 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
        <div className="relative flex-1 w-full max-w-md">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search tasks..."
            className="w-full pl-9 pr-3 py-2 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-zinc-900 dark:text-zinc-100"
          />
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          <select
            value={priorityFilter}
            onChange={e => setPriorityFilter(e.target.value)}
            className="px-3 py-2 font-medium bg-zinc-50 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="All">All Priorities</option>
            <option value="High">High Priority</option>
            <option value="Medium">Medium Priority</option>
            <option value="Low">Low Priority</option>
          </select>

          <select
            value={projectFilter}
            onChange={e => setProjectFilter(e.target.value)}
            className="px-3 py-2 font-medium bg-zinc-50 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="All">All Projects</option>
            {projects.map(p => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* KANBAN BOARD VIEW */}
      {activeTab === 'kanban' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-start">
          {columns.map(col => {
            const colTasks = filteredTasks.filter(t => t.status === col.status);

            return (
              <div
                key={col.status}
                onDragOver={handleDragOver}
                onDrop={e => handleDrop(e, col.status)}
                className="p-4 rounded-2xl bg-zinc-100/60 dark:bg-[#111622] border border-zinc-200 dark:border-zinc-800/80 min-h-[500px] flex flex-col gap-3"
              >
                {/* Column Header */}
                <div className="flex items-center justify-between pb-2 border-b border-zinc-200 dark:border-zinc-800">
                  <div className="flex items-center gap-2">
                    <span className={`w-2.5 h-2.5 rounded-full border-2 ${col.color}`} />
                    <h3 className="text-xs font-bold text-zinc-800 dark:text-zinc-200 uppercase tracking-wider">
                      {col.label}
                    </h3>
                  </div>
                  <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-zinc-200 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400">
                    {colTasks.length}
                  </span>
                </div>

                {/* Cards */}
                <div className="space-y-3 flex-1">
                  {colTasks.length === 0 ? (
                    <div className="text-center py-10 text-[11px] text-zinc-400 dark:text-zinc-600 border-2 border-dashed border-zinc-200 dark:border-zinc-800/60 rounded-xl">
                      Drop tasks here
                    </div>
                  ) : (
                    colTasks.map(task => (
                      <div
                        key={task.id}
                        draggable
                        onDragStart={e => handleDragStart(e, task.id)}
                        className="p-4 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-sm hover:border-blue-500/50 cursor-grab active:cursor-grabbing transition-all space-y-3 group"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <span className="text-[10px] font-semibold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/60 px-2 py-0.5 rounded">
                            {task.projectName}
                          </span>
                          <span
                            className={`px-2 py-0.5 text-[9px] font-bold rounded-full ${
                              task.priority === 'High'
                                ? 'bg-rose-500/10 text-rose-500'
                                : task.priority === 'Medium'
                                ? 'bg-amber-500/10 text-amber-500'
                                : 'bg-zinc-500/10 text-zinc-500'
                            }`}
                          >
                            {task.priority}
                          </span>
                        </div>

                        <h4 className="text-xs font-bold text-zinc-900 dark:text-zinc-100 group-hover:text-blue-500 transition-colors leading-snug">
                          {task.title}
                        </h4>

                        {task.description && (
                          <p className="text-[11px] text-zinc-500 dark:text-zinc-400 line-clamp-2 leading-relaxed">
                            {task.description}
                          </p>
                        )}

                        {/* Progress */}
                        <div className="space-y-1">
                          <div className="flex justify-between text-[10px] text-zinc-400">
                            <span>Progress</span>
                            <span>{task.progress}%</span>
                          </div>
                          <div className="w-full h-1.5 rounded-full bg-zinc-100 dark:bg-zinc-800 overflow-hidden">
                            <div
                              className="h-full bg-blue-500 rounded-full"
                              style={{ width: `${task.progress}%` }}
                            />
                          </div>
                        </div>

                        {/* Footer & Actions */}
                        <div className="pt-2 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between text-[10px] text-zinc-500">
                          <div className="flex items-center gap-1.5">
                            <div className="w-5 h-5 rounded-full bg-zinc-700 text-white font-bold text-[8px] flex items-center justify-center">
                              {task.assignee.initials}
                            </div>
                            <span className="truncate max-w-[80px]">{task.assignee.name}</span>
                          </div>

                          <div className="flex items-center gap-1">
                            <Clock className="w-3 h-3 text-zinc-400" />
                            <span>{task.dueDate}</span>
                          </div>
                        </div>

                        {/* Quick Status Move buttons */}
                        <div className="pt-1 flex items-center justify-between text-[10px] text-zinc-400">
                          <button
                            onClick={() => {
                              const nextMap: Record<TaskStatus, TaskStatus> = {
                                'To Do': 'In Progress',
                                'In Progress': 'In Review',
                                'In Review': 'Done',
                                'Done': 'To Do',
                              };
                              updateTaskStatus(task.id, nextMap[task.status]);
                            }}
                            className="text-blue-500 font-semibold hover:underline flex items-center gap-1"
                          >
                            <span>Move stage</span>
                            <MoveRight className="w-3 h-3" />
                          </button>

                          <button
                            onClick={() => deleteTask(task.id)}
                            className="text-rose-500 hover:text-rose-700 p-1"
                            title="Delete task"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* LIST VIEW */
        <div className="p-4 rounded-2xl bg-white dark:bg-[#111622] border border-zinc-200 dark:border-zinc-800/80 shadow-sm space-y-3">
          {filteredTasks.length === 0 ? (
            <div className="text-center py-12 text-xs text-zinc-500">No tasks match your filter.</div>
          ) : (
            filteredTasks.map(task => (
              <div
                key={task.id}
                className="p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/40 flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs hover:border-zinc-300 dark:hover:border-zinc-700 transition-all"
              >
                <div className="flex items-start gap-3">
                  <button
                    onClick={() => updateTaskStatus(task.id, task.status === 'Done' ? 'To Do' : 'Done')}
                    className={`w-5 h-5 rounded-md border flex items-center justify-center transition-colors mt-0.5 ${
                      task.status === 'Done'
                        ? 'bg-emerald-500 border-emerald-500 text-white'
                        : 'border-zinc-300 dark:border-zinc-700 text-transparent'
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 fill-current" />
                  </button>

                  <div>
                    <div className="flex items-center gap-2">
                      <h3
                        className={`font-bold text-sm text-zinc-900 dark:text-zinc-100 ${
                          task.status === 'Done' ? 'line-through text-zinc-400' : ''
                        }`}
                      >
                        {task.title}
                      </h3>
                      <span className="px-2 py-0.5 text-[10px] font-bold rounded bg-blue-50 dark:bg-blue-950 text-blue-500">
                        {task.projectName}
                      </span>
                    </div>
                    <p className="text-zinc-500 dark:text-zinc-400 mt-1">{task.description}</p>
                  </div>
                </div>

                <div className="flex items-center gap-4 self-end md:self-center">
                  <div className="flex items-center gap-2 text-zinc-500">
                    <div className="w-6 h-6 rounded-full bg-zinc-700 text-white font-bold text-[9px] flex items-center justify-center">
                      {task.assignee.initials}
                    </div>
                    <span className="font-medium">{task.assignee.name}</span>
                  </div>

                  <span
                    className={`px-2.5 py-0.5 text-[10px] font-bold rounded-full ${
                      task.priority === 'High'
                        ? 'bg-rose-500/10 text-rose-500'
                        : task.priority === 'Medium'
                        ? 'bg-amber-500/10 text-amber-500'
                        : 'bg-zinc-500/10 text-zinc-500'
                    }`}
                  >
                    {task.priority}
                  </span>

                  <span className="px-2.5 py-0.5 text-[10px] font-bold rounded-full bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300">
                    {task.status}
                  </span>

                  <button
                    onClick={() => deleteTask(task.id)}
                    className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};
