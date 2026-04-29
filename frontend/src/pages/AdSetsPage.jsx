import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Target, DollarSign, Eye, MousePointer, TrendingUp, CreditCard, Layers } from 'lucide-react';
import { api } from '../lib/api';
import Layout from '../components/Layout';
import Badge from '../components/ui/Badge';
import StatCard from '../components/ui/StatCard';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import ErrorState from '../components/ui/ErrorState';
import EmptyState from '../components/ui/EmptyState';

function fmt$(n) {
  if (n === null || n === undefined) return '—';
  return `$${Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}
function fmtNum(n) {
  if (n === null || n === undefined) return '—';
  if (n >= 1000000) return `${(n / 1000000).toFixed(1)}M`;
  if (n >= 1000) return `${(n / 1000).toFixed(1)}k`;
  return String(n);
}

export default function AdSetsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [campaign, setCampaign] = useState(null);
  const [adSets, setAdSets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchData = useCallback(() => {
    setLoading(true);
    setError(null);
    api.get(`/campaigns/${id}/adsets`)
      .then(res => {
        setCampaign(res.campaign);
        setAdSets(res.data);
      })
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => { fetchData(); }, [fetchData]);

  if (loading) {
    return (
      <Layout>
        <LoadingSpinner message="Loading ad sets…" />
      </Layout>
    );
  }

  if (error) {
    return (
      <Layout>
        <ErrorState message={error} onRetry={fetchData} />
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6">
        {/* Back link */}
        <button
          onClick={() => navigate('/campaigns')}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-gray-500 hover:text-gray-900 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Campaigns
        </button>

        {/* Campaign header */}
        {campaign && (
          <div className="card card-body">
            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="text-xl font-bold text-gray-900">{campaign.name}</h1>
                  <Badge value={campaign.status} />
                  <Badge value={campaign.objective} />
                </div>
                <p className="text-sm text-gray-500 mt-1">
                  Budget: <span className="font-medium text-gray-700">{fmt$(campaign.budget)}</span>
                  {' · '}Created {new Date(campaign.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 mt-5 pt-5 border-t border-gray-100">
              {[
                { label: 'Spend', value: fmt$(campaign.spend) },
                { label: 'Impressions', value: fmtNum(campaign.impressions) },
                { label: 'Clicks', value: fmtNum(campaign.clicks) },
                { label: 'CTR', value: campaign.ctr != null ? `${campaign.ctr}%` : '—' },
                { label: 'CPC', value: campaign.cpc != null ? `$${campaign.cpc}` : '—' },
                { label: 'ROAS', value: campaign.roas != null ? `${campaign.roas}x` : '—' },
              ].map(({ label, value }) => (
                <div key={label}>
                  <p className="text-xs font-medium text-gray-400 uppercase tracking-wider">{label}</p>
                  <p className="text-lg font-bold text-gray-900 mt-0.5">{value}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Ad Sets */}
        <div>
          <div className="flex items-center gap-2 mb-4">
            <Layers className="w-5 h-5 text-gray-400" />
            <h2 className="text-lg font-semibold text-gray-900">Ad Sets</h2>
            <span className="text-sm text-gray-400">({adSets.length})</span>
          </div>

          {adSets.length === 0 ? (
            <EmptyState
              title="No ad sets found"
              message="This campaign doesn't have any ad sets yet."
            />
          ) : (
            <div className="card overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-100 bg-gray-50">
                      {[
                        { label: 'Ad Set Name', align: 'left' },
                        { label: 'Targeting', align: 'left' },
                        { label: 'Spend', align: 'right' },
                        { label: 'Impressions', align: 'right' },
                        { label: 'Clicks', align: 'right' },
                        { label: 'CTR', align: 'right' },
                        { label: 'CPC', align: 'right' },
                      ].map(col => (
                        <th
                          key={col.label}
                          className={`px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wider ${
                            col.align === 'right' ? 'text-right' : 'text-left'
                          }`}
                        >
                          {col.label}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {adSets.map(as => (
                      <tr key={as.id} className="hover:bg-gray-50 transition-colors duration-100">
                        <td className="px-4 py-3.5 font-medium text-gray-900 whitespace-nowrap">
                          {as.name}
                        </td>
                        <td className="px-4 py-3.5 text-gray-500 max-w-xs">
                          <span className="line-clamp-2 text-xs">{as.targeting}</span>
                        </td>
                        <td className="px-4 py-3.5 text-right font-mono text-gray-700 whitespace-nowrap">
                          {fmt$(as.spend)}
                        </td>
                        <td className="px-4 py-3.5 text-right font-mono text-gray-700 whitespace-nowrap">
                          {fmtNum(as.impressions)}
                        </td>
                        <td className="px-4 py-3.5 text-right font-mono text-gray-700 whitespace-nowrap">
                          {fmtNum(as.clicks)}
                        </td>
                        <td className="px-4 py-3.5 text-right font-mono text-gray-700 whitespace-nowrap">
                          {as.ctr != null ? `${as.ctr}%` : '—'}
                        </td>
                        <td className="px-4 py-3.5 text-right font-mono text-gray-700 whitespace-nowrap">
                          {as.cpc != null ? `$${as.cpc}` : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="px-4 py-3 border-t border-gray-100 bg-gray-50 text-xs text-gray-500">
                {adSets.length} ad set{adSets.length !== 1 ? 's' : ''} in this campaign
              </div>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
