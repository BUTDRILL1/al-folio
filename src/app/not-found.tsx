import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center">
      <h1 className="text-6xl font-bold text-accent mb-4">404</h1>
      <h2 className="text-2xl font-bold mb-6">Page Not Found</h2>
      <p className="text-gray-400 mb-8">The page you are looking for doesn&apos;t exist or has been moved.</p>
      <Link href="/" className="px-6 py-3 bg-accent text-white rounded font-medium hover:bg-blue-600 transition-colors">
        Return Home
      </Link>
    </div>
  );
}
