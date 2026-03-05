'use client';

import { useEffect, useMemo, useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import type {
    AllowedClaim,
    CopyAssistantRequest,
    CopyAssistantResponse,
    Ruleset,
    Traits,
} from '../lib/types';
import { decide, fetchSiteConfig, upsertSiteConfigFromRuleset } from '../lib/api';

type VisitorPreset = {
    name: string;
    traits: Traits;
};

const visitorPresets: VisitorPreset[] = [
    {
        name: 'UK desktop',
        traits: {
            country: 'GB',
            deviceType: 'desktop',
            language: 'en',
            referrerDomain: 'example.com',
            visitorId: 'A',
        },
    },
    {
        name: 'US mobile',
        traits: {
            country: 'US',
            deviceType: 'mobile',
            language: 'en',
            referrerDomain: 'google.com',
            visitorId: 'B',
        },
    },
    {
        name: 'FR desktop',
        traits: {
            country: 'FR',
            deviceType: 'desktop',
            language: 'fr',
            referrerDomain: 'bing.com',
            visitorId: 'C',
        },
    },
];

function cloneRuleset(ruleset: Ruleset): Ruleset {
    try {
        return structuredClone(ruleset);
    } catch {
        return JSON.parse(JSON.stringify(ruleset)) as Ruleset;
    }
}

export default function Admin({ siteId }: { siteId: string }) {
    const cfgQuery = useQuery({
        queryKey: ['config', siteId],
        queryFn: () => fetchSiteConfig(siteId),
    });

    const [draft, setDraft] = useState<Ruleset | null>(null);

    useEffect(() => {
        if (!cfgQuery.data) return;
        const rules = cfgQuery.data.rules;
        const id = setTimeout(() => {
            setDraft((prev) => prev ?? rules);
        }, 0);
        return () => clearTimeout(id);
    }, [cfgQuery.data]);

    const saveCfg = useMutation({
        mutationFn: async () => {
            if (!draft) throw new Error('Draft is not loaded');
            return upsertSiteConfigFromRuleset(siteId, draft);
        },
        onSuccess: async () => {
            await cfgQuery.refetch();
        },
    });

    const decideMutation = useMutation({
        mutationFn: async (traits: Traits) =>
            decide({
                siteId,
                url: '/admin-preview',
                consent: { marketing: true },
                traits,
            }),
    });

    const claimsQuery = useQuery({
        queryKey: ['allowedClaims'],
        queryFn: async () => {
            const res = await fetch('/api/copy', { method: 'GET' });
            if (!res.ok) throw new Error('Failed to load allowed claims');
            return (await res.json()) as { allowedClaims: AllowedClaim[] };
        },
    });

    type CopyResult = {
        data: CopyAssistantResponse;
        llmMode: 'live' | 'fallback' | 'unknown';
    };

    const copyMutation = useMutation({
        mutationFn: async (payload: CopyAssistantRequest): Promise<CopyResult> => {
            const res = await fetch('/api/copy', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            });

            const llmHeader = res.headers.get('x-llm-mode');
            const llmMode: CopyResult['llmMode'] =
                llmHeader === 'live' || llmHeader === 'fallback' ? llmHeader : 'unknown';

            const data = (await res.json()) as CopyAssistantResponse;
            return { data, llmMode };
        },
    });
    const [copyForm, setCopyForm] = useState<CopyAssistantRequest>({
        productName: 'Demo Product',
        audience: 'New visitors',
        tone: 'friendly',
    });

    const allowedClaimsText = useMemo(() => {
        const claims = claimsQuery.data?.allowedClaims ?? [];
        return claims.map((c) => `${c.id}: ${c.text}`).join('\n');
    }, [claimsQuery.data]);

    if (cfgQuery.isLoading) return <div className="p-8">Loading config…</div>;
    if (cfgQuery.isError) return <div className="p-8 text-red-600">Failed to load config.</div>;

    return (
        <main className="min-h-screen p-8 max-w-5xl mx-auto">
            <h1 className="text-2xl font-bold mb-2">Admin / Preview</h1>
            <p className="text-sm text-gray-600 mb-6">
                Edit 2–3 rule values and preview different visitors. Also try the constrained Copy Assistant.
            </p>

            <div className="grid lg:grid-cols-2 gap-6">
                <section className="rounded border p-5">
                    <h2 className="font-semibold mb-3">Rule Editor</h2>
                    <p className="text-sm text-gray-600 mb-2">
                        Example: tweak the country rule target and the mobile headline.
                    </p>

                    {!draft ? (
                        <p className="text-sm text-gray-600">Loading draft…</p>
                    ) : (
                        <>
                            <label className="block text-sm font-medium mt-3">Rule 1 country equals</label>
                            <input
                                className="w-full border rounded px-3 py-2"
                                value={draft.rules[0]?.type === 'country' ? draft.rules[0].equals : ''}
                                onChange={(e) => {
                                    const next = cloneRuleset(draft);
                                    if (next.rules[0]?.type === 'country') {
                                        next.rules[0].equals = e.target.value;
                                        setDraft(next);
                                    }
                                }}
                            />

                            <label className="block text-sm font-medium mt-3">Rule 1 headline</label>
                            <input
                                className="w-full border rounded px-3 py-2"
                                value={draft.rules[0]?.headline ?? ''}
                                onChange={(e) => {
                                    const next = cloneRuleset(draft);
                                    if (next.rules[0]) {
                                        next.rules[0].headline = e.target.value;
                                        setDraft(next);
                                    }
                                }}
                            />

                            <label className="block text-sm font-medium mt-3">Rule 2 (mobile) headline</label>
                            <input
                                className="w-full border rounded px-3 py-2"
                                value={draft.rules[1]?.headline ?? ''}
                                onChange={(e) => {
                                    const next = cloneRuleset(draft);
                                    if (next.rules[1]) {
                                        next.rules[1].headline = e.target.value;
                                        setDraft(next);
                                    }
                                }}
                            />

                            <button
                                className="mt-4 px-4 py-2 rounded bg-black text-white disabled:opacity-50"
                                onClick={() => saveCfg.mutate()}
                                disabled={saveCfg.isPending || !draft}
                            >
                                {saveCfg.isPending ? 'Saving…' : 'Save Config'}
                            </button>

                            {saveCfg.isError && (
                                <p className="text-sm text-red-600 mt-2">
                                    Failed to save config. {(saveCfg.error as Error).message}
                                </p>
                            )}

                            <p className="text-xs text-gray-500 mt-3">
                                Current configVersion: {cfgQuery.data?.configVersion}
                            </p>
                        </>
                    )}
                </section>

                <section className="rounded border p-5">
                    <h2 className="font-semibold mb-3">Preview Visitors</h2>

                    <div className="flex flex-col gap-2">
                        {visitorPresets.map((v) => (
                            <button
                                key={v.name}
                                className="px-4 py-2 rounded border text-left hover:bg-gray-50"
                                onClick={() => decideMutation.mutate(v.traits)}
                            >
                                {v.name}
                            </button>
                        ))}
                    </div>

                    <div className="mt-4 rounded border p-4">
                        {decideMutation.isPending && <p>Running decision…</p>}
                        {decideMutation.isError && <p className="text-red-600">Decision failed.</p>}
                        {decideMutation.data && (
                            <>
                                <p className="text-sm text-gray-500 mb-2">
                                    variant: <span className="font-mono">{decideMutation.data.variantId}</span> | config v
                                    {decideMutation.data.configVersion}
                                </p>
                                <p className="text-lg font-semibold">{decideMutation.data.headline}</p>
                            </>
                        )}
                    </div>
                </section>

                <section className="rounded border p-5 lg:col-span-2">
                    <h2 className="font-semibold mb-3">Copy Assistant (Constrained)</h2>
                    <p className="text-sm text-gray-600 mb-4">
                        This generates two headlines and returns <span className="font-mono">usedClaimIds</span> that must be a
                        subset of the server-provided <span className="font-mono">allowedClaims</span>. The server validates, retries
                        once, and falls back if needed.
                    </p>

                    <div className="grid md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-medium">Product name</label>
                            <input
                                className="w-full border rounded px-3 py-2"
                                value={copyForm.productName}
                                onChange={(e) => setCopyForm((p) => ({ ...p, productName: e.target.value }))}
                            />

                            <label className="block text-sm font-medium mt-3">Audience</label>
                            <input
                                className="w-full border rounded px-3 py-2"
                                value={copyForm.audience}
                                onChange={(e) => setCopyForm((p) => ({ ...p, audience: e.target.value }))}
                            />

                            <label className="block text-sm font-medium mt-3">Tone</label>
                            <select
                                className="w-full border rounded px-3 py-2"
                                value={copyForm.tone}
                                onChange={(e) =>
                                    setCopyForm((p) => ({ ...p, tone: e.target.value as CopyAssistantRequest['tone'] }))
                                }
                            >
                                <option value="friendly">friendly</option>
                                <option value="professional">professional</option>
                                <option value="playful">playful</option>
                            </select>
                            <div className="flex flex-col gap-5">
                                <button
                                    className="mt-4 px-4 py-2 rounded bg-black text-white disabled:opacity-50"
                                    onClick={() => copyMutation.mutate(copyForm)}
                                    disabled={copyMutation.isPending}
                                >
                                    {copyMutation.isPending ? 'Generating…' : 'Generate Headlines'}
                                </button>
                                {copyMutation.data && (
                                    <div className="mb-2 inline-flex items-center gap-2 text-xs">
                                        <span className="font-medium">LLM status:</span>
                                        <span
                                            className={`px-2 py-1 rounded border ${copyMutation.data.llmMode === 'live'
                                                ? 'bg-green-50'
                                                : copyMutation.data.llmMode === 'fallback'
                                                    ? 'bg-yellow-50'
                                                    : 'bg-gray-50'
                                                }`}
                                        >
                                            {copyMutation.data.llmMode === 'live'
                                                ? 'Live OpenAI'
                                                : copyMutation.data.llmMode === 'fallback'
                                                    ? 'Fallback'
                                                    : 'Unknown'}
                                        </span>
                                    </div>
                                )}

                            </div>
                            {copyMutation.isError && (
                                <p className="text-sm text-red-600 mt-2">
                                    Copy generation failed. {(copyMutation.error as Error).message}
                                </p>
                            )}
                        </div>

                        <div>
                            <h3 className="text-sm font-semibold mb-2">Allowed claims (server tool output)</h3>
                            <div className="rounded border p-3 bg-gray-50 text-sm whitespace-pre-wrap min-h-[120px]">
                                {claimsQuery.isLoading && 'Loading claims…'}
                                {claimsQuery.isError && 'Failed to load claims.'}
                                {claimsQuery.data && allowedClaimsText}
                            </div>

                            <h3 className="text-sm font-semibold mt-4 mb-2">Model output</h3>
                            <div className="rounded border p-3 text-sm min-h-[120px]">
                                {copyMutation.data && (
                                    <>
                                        <p className="font-medium">Headline 1:</p>
                                        <p className="mb-2">{copyMutation.data.data.headline1}</p>

                                        <p className="font-medium">Headline 2:</p>
                                        <p className="mb-2">{copyMutation.data.data.headline2}</p>

                                        <p className="font-medium">usedClaimIds:</p>
                                        <p className="font-mono">{JSON.stringify(copyMutation.data.data.usedClaimIds)}</p>
                                    </>
                                )}
                            </div>
                        </div>
                    </div>
                </section>
            </div>
        </main>
    );
}