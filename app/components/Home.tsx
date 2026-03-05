'use client';

import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { listSites } from '../lib/api';

export default function Home() {
    const sitesQuery = useQuery({
        queryKey: ['sites'],
        queryFn: () => listSites(),
    });
      
    
    return (
        <main className="min-h-screen p-8 max-w-3xl mx-auto">
            <div className="flex items-center justify-between mb-6">
                <h1 className="text-2xl font-bold">Sites</h1>
                <div className="flex gap-3">
                    <Link href="/admin/new-site" className="text-sm underline">
                        + New site
                    </Link>
                    <Link href="/admin/demo" className="text-sm underline">
                        Admin (demo)
                    </Link>
                </div>
            </div>

            {sitesQuery.isLoading && <p>Loading sites…</p>}

            {sitesQuery.isError && (
                <p className="text-red-600">
                    Failed to load sites. {(sitesQuery.error as Error).message}
                </p>
            )}

            {sitesQuery.data && sitesQuery.data.length === 0 && (
                <p className="text-gray-600">
                    No sites found. Seed the database or create a config using
                    <span className="font-mono"> PUT /config/:siteId</span>.
                </p>
            )}

            <div className="flex flex-col gap-3">
                {sitesQuery.data?.map((s) => (
                    <Link
                        key={s.siteId}
                        href={`/${encodeURIComponent(s.siteId)}`}
                        className="rounded border p-4 hover:bg-gray-50"
                    >
                        <div className="flex items-center justify-between">
                            <span className="font-mono">{s.siteId}</span>
                            <span className="text-sm text-gray-500">
                                v{s.configVersion}
                            </span>
                        </div>
                        <div className="text-xs text-gray-500 mt-1">
                            updatedAt: {new Date(s.updatedAt).toLocaleString()}
                        </div>
                    </Link>
                ))}
            </div>
        </main>
    );
}