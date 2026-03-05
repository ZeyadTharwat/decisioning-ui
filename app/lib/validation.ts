import { z } from 'zod';

export const newSiteSchema = z.object({
  siteId: z
    .string()
    .min(1, 'Site ID is required')
    .regex(/^[a-zA-Z0-9_-]+$/, 'Only letters, numbers, - and _ are allowed'),
  countryRuleEquals: z
    .string()
    .min(2, 'Country code must be 2 letters')
    .max(2, 'Country code must be 2 letters'),
  countryHeadline: z.string().min(1, 'Country rule headline is required'),
  mobileHeadline: z.string().min(1, 'Mobile rule headline is required'),
  fallbackHeadline: z.string().min(1, 'Fallback headline is required'),
});

export type NewSiteForm = z.infer<typeof newSiteSchema>;

export const CopySchema = z.object({
    headline1: z.string().min(1),
    headline2: z.string().min(1),
    usedClaimIds: z.array(z.string()).default([]),
  });
  

export type CopyAssistantResponse = z.infer<typeof CopySchema>;