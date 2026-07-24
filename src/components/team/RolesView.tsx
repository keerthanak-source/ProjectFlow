import React from 'react';
import { ShieldCheck, Check, X } from 'lucide-react';

export const RolesView: React.FC = () => {
  const permissions = [
    { name: 'Create & Delete Projects', admin: true, lead: true, eng: false, finance: false, member: false },
    { name: 'Approve Expenses (> $1,000)', admin: true, lead: false, eng: false, finance: true, member: false },
    { name: 'Manage Team & Assign Roles', admin: true, lead: true, eng: false, finance: false, member: false },
    { name: 'Create & Move Tasks', admin: true, lead: true, eng: true, finance: true, member: true },
    { name: 'Submit Expenses & Claims', admin: true, lead: true, eng: true, finance: true, member: true },
    { name: 'Export Workspace Analytics', admin: true, lead: true, eng: false, finance: true, member: false },
    { name: 'Configure Security & SSO', admin: true, lead: false, eng: false, finance: false, member: false },
  ];

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 flex items-center gap-2.5">
          <ShieldCheck className="w-6 h-6 text-blue-500" />
          <span>Roles & Permissions</span>
        </h1>
        <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
          Access control policies and functional capability matrix across ProjectFlow workspace.
        </p>
      </div>

      <div className="p-5 rounded-2xl bg-white dark:bg-[#111622] border border-zinc-200 dark:border-zinc-800/80 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-zinc-50 dark:bg-zinc-900/60 text-zinc-500 dark:text-zinc-400 uppercase tracking-wider font-semibold border-b border-zinc-200 dark:border-zinc-800">
              <tr>
                <th className="p-4">Permission Scope</th>
                <th className="p-4 text-center">Admin</th>
                <th className="p-4 text-center">Project Lead</th>
                <th className="p-4 text-center">Senior Eng</th>
                <th className="p-4 text-center">Financial Analyst</th>
                <th className="p-4 text-center">Member</th>
              </tr>
            </thead>
            <tbody className="divide-y border-zinc-200 dark:divide-zinc-800/60 text-zinc-800 dark:text-zinc-200">
              {permissions.map((p, idx) => (
                <tr key={idx} className="hover:bg-zinc-50/80 dark:hover:bg-zinc-800/40">
                  <td className="p-4 font-semibold text-zinc-900 dark:text-zinc-100">{p.name}</td>
                  <td className="p-4 text-center">
                    {p.admin ? <Check className="w-4 h-4 text-emerald-500 mx-auto" /> : <X className="w-4 h-4 text-zinc-300 dark:text-zinc-700 mx-auto" />}
                  </td>
                  <td className="p-4 text-center">
                    {p.lead ? <Check className="w-4 h-4 text-emerald-500 mx-auto" /> : <X className="w-4 h-4 text-zinc-300 dark:text-zinc-700 mx-auto" />}
                  </td>
                  <td className="p-4 text-center">
                    {p.eng ? <Check className="w-4 h-4 text-emerald-500 mx-auto" /> : <X className="w-4 h-4 text-zinc-300 dark:text-zinc-700 mx-auto" />}
                  </td>
                  <td className="p-4 text-center">
                    {p.finance ? <Check className="w-4 h-4 text-emerald-500 mx-auto" /> : <X className="w-4 h-4 text-zinc-300 dark:text-zinc-700 mx-auto" />}
                  </td>
                  <td className="p-4 text-center">
                    {p.member ? <Check className="w-4 h-4 text-emerald-500 mx-auto" /> : <X className="w-4 h-4 text-zinc-300 dark:text-zinc-700 mx-auto" />}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
