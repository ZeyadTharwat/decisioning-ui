import { NextResponse } from 'next/server';
import type { CopyAssistantRequest } from '../../lib/types';
import { fallbackCopy, generateCopyStrict, getAllowedClaims, validateUsedClaimIds } from '../../lib/copyAssistant';
export async function GET() {
  return NextResponse.json({ allowedClaims: getAllowedClaims() });
}

const LIVE_HEADERS = { 'X-LLM-Mode': 'live' };
const FALLBACK_HEADERS = { 'X-LLM-Mode': 'fallback' };

export async function POST(request: Request) {
    console.log('/api/copy POST hit');
  
    console.log('OPENAI_API_KEY present?', !!process.env.OPENAI_API_KEY);
  
    if (!process.env.OPENAI_API_KEY) {
      console.error('Missing OPENAI_API_KEY');
      return NextResponse.json(
        { error: 'OPENAI_API_KEY is not set on the server.' },
        { status: 500 },
      );
    }
  
    const allowedClaims = getAllowedClaims();
  
    let body: CopyAssistantRequest;
  
    try {
      body = (await request.json()) as CopyAssistantRequest;
    } catch (err) {
      console.error('Failed to parse body:', err);
      return NextResponse.json({ error: 'Invalid JSON body.' }, { status: 400 });
    }
  
    try {
      console.log('Attempt 1: calling OpenAI');
      const out1 = await generateCopyStrict(body, allowedClaims);
      console.log('Attempt 1 success:', out1);
  
      if (validateUsedClaimIds(out1.usedClaimIds, allowedClaims)) {
        console.log('Attempt 1 passed validation');
        return NextResponse.json(out1, { headers: LIVE_HEADERS });      }
  
      console.log('Attempt 1 failed claim validation');
    } catch (err) {
      console.error('Attempt 1 failed:', err);
    }
  
    try {
      console.log('Attempt 2: calling OpenAI');
      const out2 = await generateCopyStrict(body, allowedClaims);
      console.log('Attempt 2 success:', out2);
  
      if (validateUsedClaimIds(out2.usedClaimIds, allowedClaims)) {
        console.log('Attempt 2 passed validation');
        return NextResponse.json(out2);
      }
  
      console.log('Attempt 2 failed claim validation');
    } catch (err) {
      console.error('Attempt 2 failed:', err);
    }
  
    console.log('Returning fallback');
    return NextResponse.json(fallbackCopy(), { headers: FALLBACK_HEADERS });
  }