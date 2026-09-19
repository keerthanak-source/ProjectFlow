import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { X, Receipt } from 'lucide-react';

export const NewExpenseModal: React.FC = () => {
  const {
    isNewExpenseOpen,
    setIsNewExpenseOpen,
    addExpense,
    projects,
  } = useApp();

  const [title, setTitle] = useState('');

  const [category, setCategory] = useState<
    | 'Software'
    | 'Hardware'
    | 'Travel'
    | 'Design Sprint'
    | 'Marketing'
    | 'Consulting'
  >('Software');

  const [amount, setAmount] = useState('2500');

  const [projectId, setProjectId] = useState(
    projects[0]?.id || ''
  );

  const [notes, setNotes] = useState('');

  if (!isNewExpenseOpen) {
    return null;
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim()) {
      return;
    }

    const proj =
      projects.find(
        p => p.id === projectId
      ) || projects[0];

    addExpense({
      title,
      category,
      amount: parseFloat(amount) || 0,
      projectId: proj
        ? proj.id
        : 'proj-1',
      projectName: proj
        ? proj.name
        : 'General Project',
      notes,
    });

    setIsNewExpenseOpen(false);

    setTitle('');
    setNotes('');
    setAmount('2500');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">

      <div className="w-full max-w-lg bg-white dark:bg-[#111622] border border-zinc-200 dark:border-zinc-800 rounded-3xl shadow-2xl overflow-hidden">

        {/* =====================================================
            HEADER
        ===================================================== */}

        <div className="p-6 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between">

          <div className="flex items-center gap-3">

            <div className="w-9 h-9 rounded-xl bg-blue-600/10 text-blue-500 flex items-center justify-center">
              <Receipt className="w-5 h-5" />
            </div>

            <div>

              <h2 className="text-base font-bold text-zinc-900 dark:text-zinc-100">
                Submit New Expense
              </h2>

              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Request reimbursement or budget allocation
              </p>

            </div>

          </div>

          <button
            type="button"
            onClick={() =>
              setIsNewExpenseOpen(false)
            }
            className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>

        </div>

        {/* =====================================================
            FORM
        ===================================================== */}

        <form
          onSubmit={handleSubmit}
          className="p-6 space-y-4 text-xs"
        >

          {/* EXPENSE TITLE */}

          <div>

            <label className="block font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
              Expense Item Title *
            </label>

            <input
              type="text"
              required
              value={title}
              onChange={e =>
                setTitle(e.target.value)
              }
              placeholder="e.g. AWS Cloud Infra Scale Reservation"
              className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-zinc-900 dark:text-zinc-100"
            />

          </div>

          {/* CATEGORY + AMOUNT */}

          <div className="grid grid-cols-2 gap-3">

            {/* CATEGORY */}

            <div>

              <label className="block font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                Category
              </label>

              <select
                value={category}
                onChange={e =>
                  setCategory(
                    e.target.value as
                      | 'Software'
                      | 'Hardware'
                      | 'Travel'
                      | 'Design Sprint'
                      | 'Marketing'
                      | 'Consulting'
                  )
                }
                className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-zinc-900 dark:text-zinc-100"
              >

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

            {/* AMOUNT */}

            <div>

              <label className="block font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                Amount (₹)
              </label>

              <div className="relative">

                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500 font-semibold">
                  ₹
                </span>

                <input
                  type="number"
                  min="1"
                  required
                  value={amount}
                  onChange={e =>
                    setAmount(e.target.value)
                  }
                  className="w-full pl-8 pr-3 py-2 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-zinc-900 dark:text-zinc-100 font-mono"
                />

              </div>

            </div>

          </div>

          {/* PROJECT */}

          <div>

            <label className="block font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
              Project Charge
            </label>

            <select
              value={projectId}
              onChange={e =>
                setProjectId(e.target.value)
              }
              className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-zinc-900 dark:text-zinc-100"
            >

              {projects.map(p => (

                <option
                  key={p.id}
                  value={p.id}
                >
                  {p.name} ({p.code})
                </option>

              ))}

            </select>

          </div>

          {/* NOTES */}

          <div>

            <label className="block font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
              Justification & Notes
            </label>

            <textarea
              rows={3}
              value={notes}
              onChange={e =>
                setNotes(e.target.value)
              }
              placeholder="Provide reason or invoice reference..."
              className="w-full px-3 py-2 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-zinc-900 dark:text-zinc-100 resize-none"
            />

          </div>

          {/* BUTTONS */}

          <div className="pt-4 flex items-center justify-end gap-3 border-t border-zinc-100 dark:border-zinc-800/80">

            <button
              type="button"
              onClick={() =>
                setIsNewExpenseOpen(false)
              }
              className="px-4 py-2 rounded-xl border border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 font-semibold"
            >
              Cancel
            </button>

            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold shadow-md shadow-blue-500/20"
            >
              Submit Expense
            </button>

          </div>

        </form>

      </div>

    </div>
  );
};