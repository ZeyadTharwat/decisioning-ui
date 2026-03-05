import OpenAI from 'openai';
import type { AllowedClaim, CopyAssistantRequest, CopyAssistantResponse } from './types';
import { CopySchema } from './validation';
const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export function getAllowedClaims(): AllowedClaim[] {
  return [
    { id: 'c1', text: 'Free shipping on orders over $50.' },
    { id: 'c2', text: 'Cancel anytime.' },
    { id: 'c3', text: '24/7 customer support.' },
  ];
}

export function validateUsedClaimIds(usedClaimIds: string[], allowedClaims: AllowedClaim[]): boolean {
  const allowed = new Set(allowedClaims.map((c) => c.id));
  return usedClaimIds.every((id) => allowed.has(id));
}


export function fallbackCopy(): CopyAssistantResponse {
  return { headline1: 'Welcome', headline2: 'Discover what’s new', usedClaimIds: [] };
}

export async function generateCopyStrict(
  req: CopyAssistantRequest,
  allowedClaims: AllowedClaim[],
): Promise<CopyAssistantResponse> {
  const response = await client.responses.create({
    model: 'gpt-4o-mini',
    text: { format: { type: 'json_object' } },
    input: [
      {
        role: 'system',
        content:
          'You are a copy assistant. ' +
          'Return ONLY valid JSON with the following shape: ' +
          '{ "headline1": string, "headline2": string, "usedClaimIds": string[] }. ' +
          'Do NOT include any explanation text.',
      },
      {
        role: 'user',
        content: JSON.stringify({
          task: 'Generate two marketing headlines.',
          input: req,
          allowedClaims,
          constraints: [
            'Headlines should be short (<= 60 characters).',
            'If you reference a claim, include its id in usedClaimIds.',
            'Do not invent claim ids.',
          ],
        }),
      },
    ],
  });

  console.log('Calling OpenAI with payload:', req);
  console.log('OpenAI raw response:', response);

  const text = response.output_text;
  const parsed = JSON.parse(text) as unknown;

  const data = CopySchema.parse(parsed);

  return data;
}

