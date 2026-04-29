import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, ChevronUp, ChevronDown, ChevronsUpDown, Layers } from 'lucide-react';
import { api } from '../lib/api';
import Layout from '../components/Layout';
import Badge from '../components/ui/Badge';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import ErrorState from '../components/ui/ErrorState';
import EmptyState from '../components/ui/EmptyState';

function fmt$(n) {
  if (n === null || n === undefined) return '—';
  return `$${Number(n).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
}
function fmtNum(n) {
  if (n === null || n === undefined) return '—';
  if (n >= 1000000) return `${(n / 1000000).toFixed(1)}M`;
  if (n >= 1000) return `${(n / 1000).toFixed(1)}k`;
  return String(n);
}

const COLUMNS = [
  { key: 'name', label: 'Campaign', sortable: true },
  { key: 'status', label: 'Status', sortable: true },
  { key: 'objective', label: 'Objective', sortable: true },
  { key: 'budget', label: 'Budget', sortable: true, align: 'right' },
  { key: 'spend', label: 'Spend', sortable: true, align: 'right' },
  { key: 'impressions', label: 'Impressions', sortable: true, align: 'right' },
  { key: 'clicks', label: 'Clicks', sortable: true, align: 'right' },
  { key: 'ctr', label: 'CTR', sortable: true, align: 'right' },
  { key: 'cpc', label: 'CPC', sortable: true, align: 'right' },
  { key: 'conversions', label: 'Conv.', sortable: true, align: 'right' },
  { key: 'roas', label: 'ROAS', sortable: true, align: 'right' },
];

function SortIcon({ column, sortKey, sortDir }) {
  if (sortKey !== column) return <ChevronsUpDown className="w-3.5 h-3.5 text-gray-300" />;
  return sortDir === 'asc'
    ? <ChevronUp className="w-3.5 h-3.5 text-primary-600" />
    : <ChevronDown className="w-3.5 h-3.5 text-primary-600" />;
}

export default function CampaignsPage() {
  const navigate = useNavigate();
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortKey, setSortKey] = useState('spend');
  const [sortDir, setSortDir] = useState('desc');

  const fetchCampaigns = useCallback(() => {
    setLoading(true);
    setError(null);
    api.get('/campaigns')
      .then(res => setCampaigns(res.data))
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { fetchCampaigns(); }, [fetchCampaigns]);

  const handleSort = (key) => {
    if (sortKey === key) {
      setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    } else {
      setSortKey(key);
      setSortDir('desc');
    }
  };

  const filtered = campaigns
    .filter(c => {
      const matchSearch = c.name.toLowerCase().includes(search.toLowerCase());
      const matchStatus = statusFilter === 'all' || c.status === statusFilter;
      return matchSearch && matchStatus;
    })
    .sort((a, b) => {
      const av = a[sortKey] ?? 0;
      const bv = b[sortKey] ?? 0;
      const cmp = typeof av === 'string' ? av.localeCompare(bv) : av - bv;
      return sortDir === 'asc' ? cmp : -cmp;
    });

  const cellValue = (c, key) => {
    switch (key) {
      case 'status': return <Badge value={c.status} />;
      case 'objective': return <Badge value={c.objective} />;
      case 'budget': return fmt$(c.budget);
      case 'spend': return fmt$(c.spend);
      case 'impressions': return fmtNum(c.impressions);
      case 'clicks': return fmtNum(c.clicks);
      case 'ctr': return c.ctr != null ? `${c.ctr}%` : '—';
      case 'cpc': return c.cpc != null ? `$${c.cpc}` : '—';
      case 'conversions': return fmtNum(c.conversions);
      case 'roas': return c.roas != null ? `${c.roas}x` : '—';
      default: return c[key];
    }
  };

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Campaigns</h1>
            <p className="text-sm text-gray-500 mt-0.5">
              {loading ? '…' : `${campaigns.length} campaigns total`}
            </p>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search campaigns…"
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="input-field pl-9"
            />
          </div>
          <select
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
            className="input-field w-auto"
          >
            <option value="all">All Statuses</option>
            <option value="active">Active</option>
            <option value="paused">Paused</option>
            <option value="completed">Completed</option>
          </select>
        </div>

        {/* Table */}
        {loading ? (
          <LoadingSpinner message="Loading campaigns…" />
        ) : error ? (
          <ErrorState message={error} onRetry={fetchCampaigns} />
        ) : filtered.length === 0 ? (
          <EmptyState
            title="No campaigns found"
            message={search || statusFilter !== 'all' ? 'Try adjusting your filters.' : 'No campaigns yet.'}
          />
        ) : (
          <div className="card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100 bg-gray-50">
                    {COLUMNS.map(col => (
                      <th
                        key={col.key}
                        onClick={() => col.sortable && handleSort(col.key)}
                        className={`px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap ${
                          col.align === 'right' ? 'text-right' : 'text-left'
                        } ${col.sortable ? 'cursor-pointer hover:text-gray-700 select-none' : ''}`}
                      >
                        <span className="inline-flex items-center gap-1">
                          {col.label}
                          {col.sortable && (
                            <SortIcon column={col.key} sortKey={sortKey} sortDir={sortDir} />
                          )}
                        </span>
                      </th>
                    ))}
                    <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                      Ad Sets
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {filtered.map(c => (
                    <tr
                      key={c.id}
                      onClick={() => navigate(`/campaigns/${c.id}/adsets`)}
                      className="hover:bg-gray-50 cursor-pointer transition-colors duration-100 group"
                    >
                      {COLUMNS.map(col => (
                        <td
                          key={col.key}
                          className={`px-4 py-3.5 text-gray-700 whitespace-nowrap ${
                            col.align === 'right' ? 'text-right font-mono' : ''
                          } ${col.key === 'name' ? 'font-medium text-gray-900 max-w-[200px] truncate' : ''}`}
                        >
                          {cellValue(c, col.key)}
                        </td>
                      ))}
                      <td className="px-4 py-3.5">
                        <span className="inline-flex items-center gap-1 text-primary-600 text-xs font-medium group-hover:underline">
                          <Layers className="w-3.5 h-3.5" />
                          View
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="px-4 py-3 border-t border-gray-100 bg-gray-50 text-xs text-gray-500">
              Showing {filtered.length} of {campaigns.length} campaigns · Click a row to view ad sets
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
