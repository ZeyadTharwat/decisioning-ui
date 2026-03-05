'use client';

import { useMutation } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

import { upsertSiteConfigFromRuleset } from '../../lib/api';
import { buildRulesetFromNewSiteInputs } from '../../lib/rules';
import { NewSiteForm, newSiteSchema } from '../../lib/validation';

export default function NewSitePage() {
    const router = useRouter();

    const form = useForm<NewSiteForm>({
        resolver: zodResolver(newSiteSchema),
        defaultValues: {
            siteId: '',
            countryRuleEquals: 'EG',
            countryHeadline: 'Hello EG visitors',
            mobileHeadline: 'Welcome mobile visitor',
            fallbackHeadline: 'Welcome',
        },
    });

    const mutation = useMutation({
        mutationFn: async (values: NewSiteForm) => {
            const ruleset = buildRulesetFromNewSiteInputs(values);
            return upsertSiteConfigFromRuleset(values.siteId, ruleset);
        },
        onSuccess: (data) => {
            router.push(`/admin/${data.siteId}`);
        },
    });

    const onSubmit = (values: NewSiteForm) => {
        mutation.mutate(values);
    };

    return (
        <main className="min-h-screen p-8 max-w-xl mx-auto">
            <div className="flex items-center justify-between mb-6">
                <Link href="/" className="text-sm underline">
                    All sites
                </Link>
                <Link href="/admin/demo" className="text-sm underline">
                    Admin (demo)
                </Link>
            </div>

            <h1 className="text-2xl font-bold mb-2">Create New Site</h1>
            <p className="text-sm text-gray-600 mb-6">
                This will call <span className="font-mono">PUT /config/:siteId</span> with an initial ruleset.
            </p>

            <form
                onSubmit={form.handleSubmit(onSubmit)}
                className="space-y-4 rounded border p-6"
            >
                <div>
                    <label className="block text-sm font-medium mb-1" htmlFor="siteId">
                        Site ID
                    </label>
                    <input
                        id="siteId"
                        className="w-full border rounded px-3 py-2"
                        placeholder="e.g. demo, shop, landing-1"
                        {...form.register('siteId')}
                    />
                    {form.formState.errors.siteId && (
                        <p className="text-sm text-red-600 mt-1">
                            {form.formState.errors.siteId.message}
                        </p>
                    )}
                </div>

                <hr className="my-4" />

                <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                        <label
                            className="block text-sm font-medium mb-1"
                            htmlFor="countryRuleEquals"
                        >
                            Country rule equals
                        </label>
                        <input
                            id="countryRuleEquals"
                            className="w-full border rounded px-3 py-2"
                            maxLength={2}
                            {...form.register('countryRuleEquals')}
                        />
                        {form.formState.errors.countryRuleEquals && (
                            <p className="text-sm text-red-600 mt-1">
                                {form.formState.errors.countryRuleEquals.message}
                            </p>
                        )}
                    </div>

                    <div>
                        <label
                            className="block text-sm font-medium mb-1"
                            htmlFor="countryHeadline"
                        >
                            Country headline
                        </label>
                        <input
                            id="countryHeadline"
                            className="w-full border rounded px-3 py-2"
                            {...form.register('countryHeadline')}
                        />
                        {form.formState.errors.countryHeadline && (
                            <p className="text-sm text-red-600 mt-1">
                                {form.formState.errors.countryHeadline.message}
                            </p>
                        )}
                    </div>
                </div>

                <div>
                    <label
                        className="block text-sm font-medium mb-1"
                        htmlFor="mobileHeadline"
                    >
                        Mobile headline (deviceType = &quot;mobile&quot;)
                    </label>
                    <input
                        id="mobileHeadline"
                        className="w-full border rounded px-3 py-2"
                        {...form.register('mobileHeadline')}
                    />
                    {form.formState.errors.mobileHeadline && (
                        <p className="text-sm text-red-600 mt-1">
                            {form.formState.errors.mobileHeadline.message}
                        </p>
                    )}
                </div>

                <div>
                    <label
                        className="block text-sm font-medium mb-1"
                        htmlFor="fallbackHeadline"
                    >
                        Fallback headline
                    </label>
                    <input
                        id="fallbackHeadline"
                        className="w-full border rounded px-3 py-2"
                        {...form.register('fallbackHeadline')}
                    />
                    {form.formState.errors.fallbackHeadline && (
                        <p className="text-sm text-red-600 mt-1">
                            {form.formState.errors.fallbackHeadline.message}
                        </p>
                    )}
                </div>

                <button
                    type="submit"
                    disabled={mutation.isPending}
                    className="mt-4 px-4 py-2 rounded bg-black text-white disabled:opacity-50"
                >
                    {mutation.isPending ? 'Creating…' : 'Create Site'}
                </button>

                {mutation.isError && (
                    <p className="text-sm text-red-600 mt-2">
                        Failed to create site: {(mutation.error as Error).message}
                    </p>
                )}
            </form>
        </main>
    );
}