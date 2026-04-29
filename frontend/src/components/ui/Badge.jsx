const variants = {
  active: 'badge-success',
  paused: 'badge-warning',
  completed: 'bg-gray-100 text-gray-600 badge',
  CONVERSIONS: 'badge-primary',
  AWARENESS: 'bg-purple-50 text-purple-700 badge',
  APP_INSTALLS: 'bg-indigo-50 text-indigo-700 badge',
  LEAD_GENERATION: 'bg-teal-50 text-teal-700 badge',
  TRAFFIC: 'bg-cyan-50 text-cyan-700 badge',
  default: 'badge-primary',
};

const labels = {
  active: 'Active',
  paused: 'Paused',
  completed: 'Completed',
  CONVERSIONS: 'Conversions',
  AWARENESS: 'Awareness',
  APP_INSTALLS: 'App Installs',
  LEAD_GENERATION: 'Lead Gen',
  TRAFFIC: 'Traffic',
};

export default function Badge({ value, children }) {
  const key = value || children;
  const cls = variants[key] || variants.default;
  const label = labels[key] || key;
  return <span className={cls}>{label}</span>;
}
