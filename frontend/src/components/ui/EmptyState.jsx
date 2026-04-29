import { Inbox } from 'lucide-react';

export default function EmptyState({ title = 'No data found', message, action }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 gap-4">
      <div className="flex items-center justify-center w-14 h-14 rounded-full bg-gray-100">
        <Inbox className="w-7 h-7 text-gray-400" />
      </div>
      <div className="text-center">
        <p className="text-base font-medium text-gray-900">{title}</p>
        {message && <p className="text-sm text-gray-500 mt-1">{message}</p>}
      </div>
      {action && <div>{action}</div>}
    </div>
  );
}
