'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import type { Traits } from '../lib/types';
import { decide as decideApi } from '../lib/api';

export default function SiteLanding({ siteId }: { siteId: string }) {
  const [marketing, setMarketing] = useState(true);
  const [country, setCountry] = useState('GB');
  const [deviceType, setDeviceType] = useState<'desktop' | 'mobile'>('desktop');

  const traits: Traits = useMemo(
    () => ({
      country,
      deviceType,
      language: 'en',
      referrerDomain: 'example.com',
      visitorId: 'visitor-123',
      loyaltyTier: 'gold',
    }),
    [country, deviceType],
  );

  const decideMutation = useMutation({
    mutationFn: async () =>
      decideApi({
        siteId,
        url: `/${siteId}`,
        consent: { marketing },
        traits,
      }),
  });

  useEffect(() => {
    decideMutation.mutate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [siteId, marketing, country, deviceType]);

  return (
    <main className="min-h-screen p-8 max-w-3xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <Link href="/" className="text-sm underline">
          ← All sites
        </Link>
        <Link href={`/admin/${siteId}`}>Admin</Link>
                </div>

      <h1 className="text-2xl font-bold mb-2">Landing Page</h1>
      <p className="text-sm text-gray-600 mb-6">
        Site: <span className="font-mono">{siteId}</span>
      </p>

      <div className="grid sm:grid-cols-3 gap-4 mb-6">
        <div className="rounded border p-4">
          <label className="block text-sm font-medium mb-2">
            Marketing consent
          </label>
          <button
            className="px-3 py-2 rounded border w-full"
            onClick={() => setMarketing((v) => !v)}
          >
            {marketing ? 'true' : 'false'}
          </button>
        </div>

        <div className="rounded border p-4">
          <label className="block text-sm font-medium mb-2">Country</label>
          <select
            className="px-3 py-2 rounded border w-full"
            value={country}
            onChange={(e) => setCountry(e.target.value)}
          >
            <option value="GB">GB</option>
            <option value="US">US</option>
            <option value="FR">FR</option>
            <option value="EG">EG</option>
          </select>
        </div>

        <div className="rounded border p-4">
          <label className="block text-sm font-medium mb-2">Device</label>
          <select
            className="px-3 py-2 rounded border w-full"
            value={deviceType}
            onChange={(e) =>
              setDeviceType(e.target.value as 'desktop' | 'mobile')
            }
          >
            <option value="desktop">desktop</option>
            <option value="mobile">mobile</option>
          </select>
        </div>
      </div>

      <section className="rounded border p-6">
        {decideMutation.isPending && <p>Loading decision…</p>}
        {decideMutation.isError && (
          <p className="text-red-600">
            Decision failed: {(decideMutation.error as Error).message}
          </p>
        )}
        {decideMutation.data && (
          <>
            <p className="text-sm text-gray-500 mb-2">
              variant: <span className="font-mono">{decideMutation.data.variantId}</span>{' '}
              | config v{decideMutation.data.configVersion}
            </p>
            <h2 className="text-xl font-semibold">{decideMutation.data.headline}</h2>
          </>
        )}
      </section>
    </main>
  );
}