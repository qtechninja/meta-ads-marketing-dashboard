import { TrendingUp, TrendingDown } from 'lucide-react';

export default function StatCard({ title, value, sub, icon: Icon, iconBg = 'bg-primary-50', iconColor = 'text-primary-600', trend }) {
  return (
    <div className="card card-body flex items-start gap-4">
      <div className={`flex items-center justify-center w-11 h-11 rounded-xl ${iconBg} shrink-0`}>
        <Icon className={`w-5 h-5 ${iconColor}`} />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">{title}</p>
        <p className="text-2xl font-bold text-gray-900 mt-0.5 truncate">{value}</p>
        {sub && <p className="text-xs text-gray-500 mt-0.5">{sub}</p>}
        {trend !== undefined && (
          <div className={`flex items-center gap-1 mt-1 text-xs font-medium ${trend >= 0 ? 'text-emerald-600' : 'text-red-500'}`}>
            {trend >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
            {Math.abs(trend)}% vs last period
          </div>
        )}
      </div>
    </div>
  );
}
