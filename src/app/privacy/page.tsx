import Link from 'next/link';

export default function PrivacyPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center">
      {/* DRAFT, not legal advice. Review before relying on it. */}
      <h1 className="text-4xl font-bold text-accent mb-4">Privacy Policy</h1>
      <h2 className="text-2xl font-bold mb-6">Coming soon</h2>
      <p className="text-gray-400 mb-8 max-w-lg">
        The privacy policy detailing tracking and analytics is currently being drafted. Basic visit analytics will be collected respectfully.
      </p>
      <Link href="/" className="px-6 py-3 bg-accent text-white rounded font-medium hover:bg-blue-600 transition-colors">
        Return Home
      </Link>
    </div>
  );
}
