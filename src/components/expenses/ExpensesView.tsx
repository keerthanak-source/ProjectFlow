import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Receipt,
  Plus,
  Search,
} from 'lucide-react';

interface ExpensesViewProps {
  approvalsOnly?: boolean;
}

export const ExpensesView: React.FC<ExpensesViewProps> = ({
  approvalsOnly = false,
}) => {
  const {
    expenses,
    approveExpense,
    rejectExpense,
    setIsNewExpenseOpen,
  } = useApp();

  const [activeTab, setActiveTab] = useState<'all' | 'approvals'>(
    approvalsOnly ? 'approvals' : 'all'
  );

  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');

  const pendingCount = expenses.filter(
    e => e.status === 'Pending'
  ).length;

  const approvedTotal = expenses
    .filter(e => e.status === 'Approved')
    .reduce((sum, e) => sum + e.amount, 0);

  const displayedExpenses = expenses.filter(exp => {
    const matchesTab =
      activeTab === 'approvals'
        ? exp.status === 'Pending'
        : true;

    const matchesSearch =
      exp.title
        .toLowerCase()
        .includes(searchQuery.toLowerCase()) ||
      exp.projectName
        .toLowerCase()
        .includes(searchQuery.toLowerCase()) ||
      exp.submittedBy.name
        .toLowerCase()
        .includes(searchQuery.toLowerCase());

    const matchesCat =
      categoryFilter === 'All' ||
      exp.category === categoryFilter;

    return (
      matchesTab &&
      matchesSearch &&
      matchesCat
    );
  });

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">

      {/* =====================================================
          TOP BANNER
      ===================================================== */}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 flex items-center gap-2.5">
            <Receipt className="w-6 h-6 text-blue-500" />

            <span>
              {activeTab === 'approvals'
                ? 'Expense Approvals'
                : 'Financial Expenses'}
            </span>

            {pendingCount > 0 && (
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-amber-500/10 text-amber-500">
                {pendingCount} Pending Review
              </span>
            )}
          </h1>

          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
            Review workspace transactions, approve budget requests,
            and audit receipts.
          </p>
        </div>

        <div className="flex items-center gap-3">

          {/* TAB SWITCHER */}
          <div className="flex items-center gap-1 border border-zinc-200 dark:border-zinc-800 p-0.5 rounded-xl bg-zinc-50 dark:bg-zinc-900">

            <button
              onClick={() => setActiveTab('all')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                activeTab === 'all'
                  ? 'bg-white dark:bg-zinc-800 text-blue-600 dark:text-blue-400 shadow-sm'
                  : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200'
              }`}
            >
              All Expenses
            </button>

            <button
              onClick={() => setActiveTab('approvals')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5 ${
                activeTab === 'approvals'
                  ? 'bg-white dark:bg-zinc-800 text-blue-600 dark:text-blue-400 shadow-sm'
                  : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200'
              }`}
            >
              <span>Approvals</span>

              {pendingCount > 0 && (
                <span className="px-1.5 py-0.2 text-[10px] rounded-full bg-amber-500 text-white font-bold">
                  {pendingCount}
                </span>
              )}
            </button>
          </div>

          {/* NEW EXPENSE */}
          <button
            id="btn-create-expense-trigger"
            onClick={() => setIsNewExpenseOpen(true)}
            className="flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-xl shadow-md shadow-blue-500/20 active:scale-98 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>New Expense</span>
          </button>
        </div>
      </div>

      {/* =====================================================
          SUMMARY STAT CARDS
      ===================================================== */}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">

        {/* APPROVED SPEND */}
        <div className="p-4 rounded-2xl bg-white dark:bg-[#111622] border border-zinc-200 dark:border-zinc-800/80 shadow-sm">

          <span className="text-xs text-zinc-500">
            Approved Spend
          </span>

          <div className="text-2xl font-bold text-zinc-900 dark:text-zinc-100 mt-1">
            ₹{approvedTotal.toLocaleString('en-IN')}
          </div>

          <span className="text-[10px] text-emerald-500 font-semibold mt-1 block">
            Active quarter sum
          </span>
        </div>

        {/* PENDING APPROVALS */}
        <div className="p-4 rounded-2xl bg-white dark:bg-[#111622] border border-zinc-200 dark:border-zinc-800/80 shadow-sm">

          <span className="text-xs text-zinc-500">
            Pending Approvals
          </span>

          <div className="text-2xl font-bold text-amber-500 mt-1">
            {pendingCount} Items
          </div>

          <span className="text-[10px] text-zinc-400 mt-1 block">
            Requires finance sign-off
          </span>
        </div>

        {/* TOTAL CLAIM RECORDS */}
        <div className="p-4 rounded-2xl bg-white dark:bg-[#111622] border border-zinc-200 dark:border-zinc-800/80 shadow-sm">

          <span className="text-xs text-zinc-500">
            Total Claim Records
          </span>

          <div className="text-2xl font-bold text-zinc-900 dark:text-zinc-100 mt-1">
            {expenses.length}
          </div>

          <span className="text-[10px] text-zinc-400 mt-1 block">
            Workspace history
          </span>
        </div>
      </div>

      {/* =====================================================
          FILTER CONTROLS
      ===================================================== */}

      <div className="p-4 rounded-2xl bg-white dark:bg-[#111622] border border-zinc-200 dark:border-zinc-800/80 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">

        {/* SEARCH */}
        <div className="relative flex-1 w-full max-w-md">

          <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-2.5" />

          <input
            type="text"
            value={searchQuery}
            onChange={e =>
              setSearchQuery(e.target.value)
            }
            placeholder="Search by title, project, submitter..."
            className="w-full pl-9 pr-3 py-2 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-zinc-900 dark:text-zinc-100"
          />
        </div>

        {/* CATEGORY FILTER */}
        <select
          value={categoryFilter}
          onChange={e =>
            setCategoryFilter(e.target.value)
          }
          className="px-3 py-2 font-medium bg-zinc-50 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 w-full sm:w-auto"
        >
          <option value="All">
            All Categories
          </option>

          <option value="Software">
            Software
          </option>

          <option value="Hardware">
            Hardware
          </option>

          <option value="Travel">
            Travel
          </option>

          <option value="Design Sprint">
            Design Sprint
          </option>

          <option value="Marketing">
            Marketing
          </option>

          <option value="Consulting">
            Consulting
          </option>
        </select>
      </div>

      {/* =====================================================
          EXPENSE TABLE
      ===================================================== */}

      <div className="rounded-2xl bg-white dark:bg-[#111622] border border-zinc-200 dark:border-zinc-800/80 shadow-sm overflow-hidden">

        {displayedExpenses.length === 0 ? (

          <div className="text-center py-16 text-xs text-zinc-500">
            No expenses found matching the current criteria.
          </div>

        ) : (

          <div className="overflow-x-auto">

            <table className="w-full text-left text-xs">

              <thead className="bg-zinc-50 dark:bg-zinc-900/60 text-zinc-500 dark:text-zinc-400 uppercase tracking-wider font-semibold border-b border-zinc-200 dark:border-zinc-800">

                <tr>
                  <th className="p-4">
                    Expense Title / Project
                  </th>

                  <th className="p-4">
                    Category
                  </th>

                  <th className="p-4">
                    Submitted By
                  </th>

                  <th className="p-4">
                    Amount
                  </th>

                  <th className="p-4">
                    Status
                  </th>

                  <th className="p-4 text-right">
                    Actions
                  </th>
                </tr>

              </thead>

              <tbody className="divide-y border-zinc-200 dark:divide-zinc-800/60 text-zinc-800 dark:text-zinc-200">

                {displayedExpenses.map(exp => (

                  <tr
                    key={exp.id}
                    className="hover:bg-zinc-50/80 dark:hover:bg-zinc-800/40 transition-colors"
                  >

                    {/* TITLE */}
                    <td className="p-4">

                      <div className="font-bold text-zinc-900 dark:text-zinc-100">
                        {exp.title}
                      </div>

                      <div className="text-[11px] text-blue-500 font-medium">
                        {exp.projectName}
                      </div>

                    </td>

                    {/* CATEGORY */}
                    <td className="p-4">

                      <span className="px-2.5 py-1 rounded-md bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 font-medium text-[11px]">
                        {exp.category}
                      </span>

                    </td>

                    {/* SUBMITTED BY */}
                    <td className="p-4">

                      <div className="flex items-center gap-2">

                        <div className="w-6 h-6 rounded-full bg-zinc-800 text-white font-bold text-[9px] flex items-center justify-center">
                          {exp.submittedBy.initials}
                        </div>

                        <div>

                          <div className="font-medium text-xs">
                            {exp.submittedBy.name}
                          </div>

                          <div className="text-[10px] text-zinc-400">
                            {exp.submittedDate}
                          </div>

                        </div>

                      </div>

                    </td>

                    {/* AMOUNT */}
                    <td className="p-4 font-mono font-bold text-sm text-zinc-900 dark:text-zinc-100">
                      ₹{exp.amount.toLocaleString('en-IN')}
                    </td>

                    {/* STATUS */}
                    <td className="p-4">

                      <span
                        className={`px-2.5 py-0.5 text-[10px] font-bold rounded-full ${
                          exp.status === 'Approved'
                            ? 'bg-emerald-500/10 text-emerald-500'
                            : exp.status === 'Rejected'
                            ? 'bg-rose-500/10 text-rose-500'
                            : 'bg-amber-500/10 text-amber-500'
                        }`}
                      >
                        {exp.status}
                      </span>

                    </td>

                    {/* ACTIONS */}
                    <td className="p-4 text-right space-x-2">

                      {exp.status === 'Pending' ? (

                        <>
                          <button
                            id={`btn-approve-${exp.id}`}
                            onClick={() =>
                              approveExpense(exp.id)
                            }
                            className="px-3 py-1.5 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-500 rounded-lg shadow-sm"
                          >
                            Approve
                          </button>

                          <button
                            id={`btn-reject-${exp.id}`}
                            onClick={() =>
                              rejectExpense(exp.id)
                            }
                            className="px-3 py-1.5 text-xs font-semibold text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/50 hover:bg-rose-100 rounded-lg"
                          >
                            Reject
                          </button>
                        </>

                      ) : (

                        <span className="text-[11px] text-zinc-400 italic">
                          No action required
                        </span>

                      )}

                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

        )}

      </div>

    </div>
  );
};