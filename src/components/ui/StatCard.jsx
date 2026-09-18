import React from 'react';

/**
 * Metric summary card for clinical dashboard
 */
export const StatCard = ({
  title,
  value,
  subtitle,
  icon: Icon,
  iconBg = 'bg-blue-50 text-blue-700',
  badgeText = '',
  badgeVariant = 'neutral',
  onClick,
  className = ''
}) => {
  return (
    <div
      onClick={onClick}
      className={`bg-white border border-slate-200 rounded-lg p-5 shadow-sm transition-all ${
        onClick ? 'cursor-pointer hover:border-slate-300 hover:shadow' : ''
      } ${className}`}
    >
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          {title}
        </span>
        {Icon && (
          <div className={`p-2 rounded-md ${iconBg}`}>
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>

      <div className="mt-3 flex items-baseline gap-2">
        <span className="text-2xl font-bold tracking-tight text-slate-900">{value}</span>
        {badgeText && (
          <span
            className={`text-xs px-2 py-0.5 rounded font-medium ${
              badgeVariant === 'success'
                ? 'bg-emerald-50 text-emerald-700'
                : badgeVariant === 'warning'
                ? 'bg-amber-50 text-amber-700'
                : badgeVariant === 'danger'
                ? 'bg-rose-50 text-rose-700'
                : 'bg-slate-100 text-slate-700'
            }`}
          >
            {badgeText}
          </span>
        )}
      </div>

      {subtitle && <p className="mt-1 text-xs text-slate-500">{subtitle}</p>}
    </div>
  );
};

export default StatCard;
