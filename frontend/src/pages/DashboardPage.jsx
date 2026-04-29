import { useState, useEffect, useCallback } from 'react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from 'recharts';
import {
  DollarSign, Eye, MousePointer, TrendingUp, CreditCard, BarChart2, Megaphone,
} from 'lucide-react';
import { api } from '../lib/api';
import Layout from '../components/Layout';
import StatCard from '../components/ui/StatCard';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import ErrorState from '../components/ui/ErrorState';
import EmptyState from '../components/ui/EmptyState';

const today = '2026-04-29';
const thirtyDaysAgo = '2026-03-31';

function fmt$(n) {
  if (n === null || n === undefined) return '—';
  if (n >= 1000) return `$${(n / 1000).toFixed(1)}k`;
  return `$${Number(n).toFixed(2)}`;
}

function fmtNum(n) {
  if (n === null || n === undefined) return '—';
  if (n >= 1000000) return `${(n / 1000000).toFixed(1)}M`;
  if (n >= 1000) return `${(n / 1000).toFixed(1)}k`;
  return String(n);
}

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-gray-200 rounded-lg shadow-lg p-3 text-sm">
      <p className="font-medium text-gray-700 mb-1">{label}</p>
      {payload.map(p => (
        <div key={p.dataKey} className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full" style={{ background: p.color }} />
          <span className="text-gray-600">{p.name}:</span>
          <span className="font-semibold text-gray-900">
            {p.dataKey === 'spend' ? `$${Number(p.value).toFixed(0)}` : p.value}
          </span>
        </div>
      ))}
    </div>
  );
};

export default function DashboardPage() {
  const [from, setFrom] = useState(thirtyDaysAgo);
  const [to, setTo] = useState(today);
  const [appliedFrom, setAppliedFrom] = useState(thirtyDaysAgo);
  const [appliedTo, setAppliedTo] = useState(today);

  const [summary, setSummary] = useState(null);
  const [trends, setTrends] = useState([]);
  const [summaryLoading, setSummaryLoading] = useState(true);
  const [trendsLoading, setTrendsLoading] = useState(true);
  const [summaryError, setSummaryError] = useState(null);
  const [trendsError, setTrendsError] = useState(null);

  const fetchSummary = useCallback(() => {
    setSummaryLoading(true);
    setSummaryError(null);
    api.get(`/metrics/summary?from=${appliedFrom}&to=${appliedTo}`)
      .then(res => setSummary(res.data))
      .catch(err => setSummaryError(err.message))
      .finally(() => setSummaryLoading(false));
  }, [appliedFrom, appliedTo]);

  const fetchTrends = useCallback(() => {
    setTrendsLoading(true);
    setTrendsError(null);
    api.get(`/metrics/trends?from=${appliedFrom}&to=${appliedTo}`)
      .then(res => setTrends(res.data))
      .catch(err => setTrendsError(err.message))
      .finally(() => setTrendsLoading(false));
  }, [appliedFrom, appliedTo]);

  useEffect(() => { fetchSummary(); }, [fetchSummary]);
  useEffect(() => { fetchTrends(); }, [fetchTrends]);

  const applyFilter = () => {
    setAppliedFrom(from);
    setAppliedTo(to);
  };

  const chartData = trends.map(d => ({
    ...d,
    date: d.date.slice(5),
  }));

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Overview</h1>
            <p className="text-sm text-gray-500 mt-0.5">Meta Ads performance at a glance</p>
          </div>

          {/* Date filter */}
          <div className="flex items-center gap-2 flex-wrap">
            <input
              type="date"
              value={from}
              max={to}
              onChange={e => setFrom(e.target.value)}
              className="input-field w-auto text-sm"
            />
            <span className="text-gray-400 text-sm">to</span>
            <input
              type="date"
              value={to}
              min={from}
              onChange={e => setTo(e.target.value)}
              className="input-field w-auto text-sm"
            />
            <button onClick={applyFilter} className="btn-primary">
              Apply
            </button>
          </div>
        </div>

        {/* KPI Cards */}
        {summaryLoading ? (
          <LoadingSpinner message="Loading metrics…" />
        ) : summaryError ? (
          <ErrorState message={summaryError} onRetry={fetchSummary} />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <StatCard
              title="Total Spend"
              value={fmt$(summary?.totalSpend)}
              sub={`${fmtNum(summary?.totalImpressions)} impressions`}
              icon={DollarSign}
              iconBg="bg-blue-50"
              iconColor="text-blue-600"
            />
            <StatCard
              title="Impressions"
              value={fmtNum(summary?.totalImpressions)}
              sub={`${fmtNum(summary?.totalClicks)} clicks`}
              icon={Eye}
              iconBg="bg-purple-50"
              iconColor="text-purple-600"
            />
            <StatCard
              title="Clicks"
              value={fmtNum(summary?.totalClicks)}
              sub={`${fmtNum(summary?.totalConversions)} conversions`}
              icon={MousePointer}
              iconBg="bg-indigo-50"
              iconColor="text-indigo-600"
            />
            <StatCard
              title="CTR"
              value={summary?.ctr != null ? `${summary.ctr}%` : '—'}
              sub="Click-through rate"
              icon={TrendingUp}
              iconBg="bg-amber-50"
              iconColor="text-amber-600"
            />
            <StatCard
              title="CPC"
              value={fmt$(summary?.cpc)}
              sub="Cost per click"
              icon={CreditCard}
              iconBg="bg-orange-50"
              iconColor="text-orange-600"
            />
            <StatCard
              title="ROAS"
              value={summary?.roas != null ? `${summary.roas}x` : '—'}
              sub={`${summary?.activeCampaigns ?? 0} active campaigns`}
              icon={BarChart2}
              iconBg="bg-emerald-50"
              iconColor="text-emerald-600"
            />
          </div>
        )}

        {/* Trend Chart */}
        <div className="card">
          <div className="card-body">
            <div className="flex items-center gap-2 mb-6">
              <Megaphone className="w-5 h-5 text-gray-400" />
              <h2 className="text-lg font-semibold text-gray-900">Performance Trend</h2>
              <span className="text-sm text-gray-400 ml-auto">
                {appliedFrom} — {appliedTo}
              </span>
            </div>

            {trendsLoading ? (
              <LoadingSpinner message="Loading trend data…" />
            ) : trendsError ? (
              <ErrorState message={trendsError} onRetry={fetchTrends} />
            ) : chartData.length === 0 ? (
              <EmptyState title="No data in this date range" message="Try adjusting the date filter above." />
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={chartData} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
                  <defs>
                    <linearGradient id="spendGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.15} />
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="convGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.15} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" vertical={false} />
                  <XAxis
                    dataKey="date"
                    tick={{ fontSize: 11, fill: '#9ca3af' }}
                    axisLine={false}
                    tickLine={false}
                    interval="preserveStartEnd"
                  />
                  <YAxis
                    yAxisId="spend"
                    orientation="left"
                    tick={{ fontSize: 11, fill: '#9ca3af' }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={v => `$${v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v}`}
                  />
                  <YAxis
                    yAxisId="conv"
                    orientation="right"
                    tick={{ fontSize: 11, fill: '#9ca3af' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend
                    wrapperStyle={{ fontSize: 12, paddingTop: 12 }}
                    formatter={v => v === 'spend' ? 'Daily Spend ($)' : 'Conversions'}
                  />
                  <Area
                    yAxisId="spend"
                    type="monotone"
                    dataKey="spend"
                    stroke="#3b82f6"
                    strokeWidth={2}
                    fill="url(#spendGradient)"
                    dot={false}
                    activeDot={{ r: 4 }}
                    name="spend"
                  />
                  <Area
                    yAxisId="conv"
                    type="monotone"
                    dataKey="conversions"
                    stroke="#10b981"
                    strokeWidth={2}
                    fill="url(#convGradient)"
                    dot={false}
                    activeDot={{ r: 4 }}
                    name="conversions"
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}
