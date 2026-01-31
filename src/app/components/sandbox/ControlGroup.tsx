import React from 'react';

interface ControlGroupProps {
  label: string;
  children: React.ReactNode;
}

export const ControlGroup: React.FC<ControlGroupProps> = ({ label, children }) => (
  <div className="space-y-3 pb-4 border-b border-slate-200 dark:border-slate-800/50">
    <h3 className="text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider">
      {label}
    </h3>
    {children}
  </div>
);
