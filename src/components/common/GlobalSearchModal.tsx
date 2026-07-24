import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Search, X, FolderKanban, CheckSquare, Receipt, User, ArrowRight } from 'lucide-react';

export const GlobalSearchModal: React.FC = () => {
  const {
    isSearchOpen,
    setIsSearchOpen,
    projects,
    tasks,
    expenses,
    team,
    setSelectedProjectId,
    setCurrentTab,
  } = useApp();

  const [query, setQuery] = useState('');

  if (!isSearchOpen) return null;

  const matchedProjects = query.trim()
    ? projects.filter(p =>
        p.name.toLowerCase().includes(query.toLowerCase()) ||
        p.code.toLowerCase().includes(query.toLowerCase())
      )
    : projects.slice(0, 3);

  const matchedTasks = query.trim()
    ? tasks.filter(t => t.title.toLowerCase().includes(query.toLowerCase()))
    : tasks.slice(0, 3);

  const matchedExpenses = query.trim()
    ? expenses.filter(e => e.title.toLowerCase().includes(query.toLowerCase()))
    : expenses.slice(0, 2);

  const matchedMembers = query.trim()
    ? team.filter(m => m.name.toLowerCase().includes(query.toLowerCase()))
    : team.slice(0, 2);

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="w-full max-w-2xl bg-white dark:bg-[#111622] border border-zinc-200 dark:border-zinc-800 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[80vh]">
        {/* Input Bar */}
        <div className="p-4 border-b border-zinc-200 dark:border-zinc-800 flex items-center gap-3">
          <Search className="w-5 h-5 text-zinc-400 ml-2" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Type to search projects, tasks, expenses, team..."
            className="w-full bg-transparent border-none text-sm font-medium text-zinc-900 dark:text-zinc-100 focus:outline-none placeholder-zinc-400"
          />
          <button
            onClick={() => setIsSearchOpen(false)}
            className="p-1 rounded-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Results */}
        <div className="p-4 overflow-y-auto space-y-4 text-xs">
          {/* Projects */}
          {matchedProjects.length > 0 && (
            <div>
              <div className="px-2 mb-2 text-[10px] font-bold text-zinc-400 uppercase tracking-wider flex items-center gap-1.5">
                <FolderKanban className="w-3.5 h-3.5 text-blue-500" /> Projects
              </div>
              <div className="space-y-1">
                {matchedProjects.map(p => (
                  <button
                    key={p.id}
                    onClick={() => {
                      setSelectedProjectId(p.id);
                      setIsSearchOpen(false);
                    }}
                    className="w-full text-left p-2.5 rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-800/60 flex items-center justify-between group transition-colors"
                  >
                    <div>
                      <span className="font-bold text-zinc-900 dark:text-zinc-100 group-hover:text-blue-500">{p.name}</span>
                      <span className="text-[10px] text-zinc-400 ml-2 font-mono">({p.code})</span>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-zinc-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Tasks */}
          {matchedTasks.length > 0 && (
            <div>
              <div className="px-2 mb-2 text-[10px] font-bold text-zinc-400 uppercase tracking-wider flex items-center gap-1.5">
                <CheckSquare className="w-3.5 h-3.5 text-emerald-500" /> Tasks
              </div>
              <div className="space-y-1">
                {matchedTasks.map(t => (
                  <button
                    key={t.id}
                    onClick={() => {
                      setCurrentTab('tasks');
                      setIsSearchOpen(false);
                    }}
                    className="w-full text-left p-2.5 rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-800/60 flex items-center justify-between group transition-colors"
                  >
                    <div>
                      <span className="font-semibold text-zinc-800 dark:text-zinc-200">{t.title}</span>
                      <span className="text-[10px] text-blue-400 ml-2">in {t.projectName}</span>
                    </div>
                    <span className="px-2 py-0.5 text-[9px] rounded bg-zinc-200 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300">
                      {t.status}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Expenses */}
          {matchedExpenses.length > 0 && (
            <div>
              <div className="px-2 mb-2 text-[10px] font-bold text-zinc-400 uppercase tracking-wider flex items-center gap-1.5">
                <Receipt className="w-3.5 h-3.5 text-amber-500" /> Expenses
              </div>
              <div className="space-y-1">
                {matchedExpenses.map(e => (
                  <button
                    key={e.id}
                    onClick={() => {
                      setCurrentTab('expenses');
                      setIsSearchOpen(false);
                    }}
                    className="w-full text-left p-2.5 rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-800/60 flex items-center justify-between group transition-colors"
                  >
                    <div>
                      <span className="font-semibold text-zinc-800 dark:text-zinc-200">{e.title}</span>
                      <span className="text-[10px] text-zinc-400 ml-2">${e.amount.toLocaleString()}</span>
                    </div>
                    <span className="text-[10px] text-zinc-400">{e.status}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
