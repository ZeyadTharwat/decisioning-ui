import { api } from './axios';
import type {
  DecideResponse,
  Ruleset,
  SiteConfigResponse,
  SiteSummary,
  Traits,
  UpsertConfigRequest,
} from './types';

// ---- Config / sites ----

export async function fetchSiteConfig(siteId: string): Promise<SiteConfigResponse> {
  const res = await api.get<SiteConfigResponse>(`/config/${siteId}`);
  return res.data;
}

export async function upsertSiteConfig(
  siteId: string,
  body: UpsertConfigRequest,
): Promise<SiteConfigResponse> {
  const res = await api.put<SiteConfigResponse>(`/config/${siteId}`, body);
  return res.data;
}

export async function upsertSiteConfigFromRuleset(
  siteId: string,
  rules: Ruleset,
): Promise<SiteConfigResponse> {
  const body: UpsertConfigRequest = { rules };
  return upsertSiteConfig(siteId, body);
}


export async function listSites(): Promise<SiteSummary[]> {
  console.log('listSites called');
  const res = await api.get<SiteSummary[]>('/config/sites');
  return res.data;
}

// ---- Decisions ----

export async function decide(
  params: {
    siteId: string;
    url: string;
    consent: { marketing: boolean };
    traits: Traits;
  },
): Promise<DecideResponse> {
  const res = await api.post<DecideResponse>('/decide', params);
  return res.data;
}

