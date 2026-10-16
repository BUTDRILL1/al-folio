import Link from 'next/link';

export default function PrivacyPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 max-w-3xl mx-auto text-gray-200">
      {/* DRAFT, not legal advice. Review before relying on it. */}
      <h1 className="text-4xl font-bold text-accent mb-8">Privacy Policy</h1>
      
      <div className="text-left space-y-6 w-full leading-relaxed">
        <p>This privacy policy details how visitor analytics are collected on this portfolio.</p>
        
        <section>
          <h2 className="text-2xl font-bold mb-3 text-white">Collected Data</h2>
          <p className="mb-3">We do not store your raw IP address. Instead, we store a truncated one-way hash (HMAC-SHA256) of your IP address and the current UTC date. This means the visitor hash rotates daily and cannot be traced back to your original IP.</p>
          <p className="mb-2">The following fields are collected on visits and resume downloads:</p>
          <ul className="list-disc list-inside space-y-1 ml-4 text-sm text-gray-300">
            <li><strong>timestamp</strong>: When the visit or download occurred</li>
            <li><strong>visitorId</strong>: A daily-rotating, anonymized hash of your IP</li>
            <li><strong>path</strong>: The page visited or download requested (e.g., <code>/</code>, <code>/resume</code>, <code>/resume/download</code>)</li>
            <li><strong>referrer</strong>: The referring external hostname (e.g., google.com)</li>
            <li><strong>country</strong>, <strong>city</strong>, <strong>region</strong>: Approximate location based on Vercel headers</li>
            <li><strong>browser</strong>, <strong>os</strong>, <strong>device</strong>: Anonymized device and user-agent category</li>
            <li><strong>recruiterId</strong>: An anonymized campaign identifier, if accessed via a special recruiter link</li>
          </ul>
        </section>

        <section>
          <h2 className="text-2xl font-bold mb-3 text-white">Data Processors</h2>
          <p className="mb-2">Data is processed through the following services:</p>
          <ul className="list-disc list-inside space-y-1 ml-4 text-sm text-gray-300">
            <li><strong>Vercel</strong>: Hosting provider, provides approximate geolocation headers.</li>
            <li><strong>Google Sheets / Apps Script</strong>: Used to store the visitor analytics.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-2xl font-bold mb-3 text-white">Cookies & Local Storage</h2>
          <p>This site <strong>does not use cookies</strong>, localStorage, sessionStorage, or browser fingerprinting for tracking purposes.</p>
        </section>

        <section>
          <h2 className="text-2xl font-bold mb-3 text-white">Do Not Track (DNT) & Global Privacy Control (GPC)</h2>
          <p>We respect Do Not Track (DNT) and Global Privacy Control (GPC) signals. If your browser sends a <code>DNT: 1</code> or <code>Sec-GPC: 1</code> header, tracking is completely bypassed.</p>
        </section>

        <section>
          <h2 className="text-2xl font-bold mb-3 text-white">Data Retention</h2>
          <p>Analytics records are automatically purged from our database after 90 days.</p>
        </section>
      </div>

      <Link href="/" className="mt-12 px-6 py-3 bg-accent text-white rounded font-medium hover:bg-blue-600 transition-colors">
        Return Home
      </Link>
    </div>
  );
}
