export default function LoadingSpinner({ message = 'Loading...' }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 gap-3">
      <div className="w-8 h-8 border-3 border-gray-200 border-t-primary-600 rounded-full animate-spin" style={{ borderWidth: 3 }} />
      <p className="text-sm text-gray-500">{message}</p>
    </div>
  );
}

export function InlineSpinner({ className = 'w-4 h-4' }) {
  return (
    <div
      className={`${className} border-2 border-white border-t-transparent rounded-full animate-spin`}
    />
  );
}
