'use client';

import { useEffect } from 'react';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center">
      <h2 className="text-2xl font-bold mb-4 text-red-500">Something went wrong!</h2>
      <p className="text-gray-400 mb-8 max-w-md">An unexpected error occurred while loading this page.</p>
      <button
        onClick={() => reset()}
        className="px-6 py-3 border border-gray-600 rounded hover:border-gray-400 transition-colors"
      >
        Try again
      </button>
    </div>
  );
}
