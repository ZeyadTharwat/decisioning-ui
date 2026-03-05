# Q2 – Frontend Architecture & Design Documentation

This document explains the architecture, technical decisions, and reasoning behind the Q2 implementation (Next.js + TailwindCSS + React Query + React Hook Form + Zod + OpenAI integration).

---


# Logging / Trace + Safety

- Attach a `requestId` (or reuse an incoming one) to every request and include it in logs for `/config`, `/decide`, and `/api/copy` to enable end-to-end tracing.
- Log high-level decision events (siteId, configVersion, matched rule type/index) but **never log raw visitor identifiers or full traits** when `marketing=false` (PII minimization).
- For the LLM copy assistant, log the mode (`X-LLM-Mode: live|fallback`), validation failures (schema/subset), and retry/fallback outcome—avoid logging prompts/responses in production.
- Add basic rate limiting and request size limits to protect `/decide` and `/api/copy` from abuse; fail safely with fallbacks.
- Emit lightweight metrics (success rate, latency, cache hit via 304s, LLM fallback rate) to monitor reliability and cost.

