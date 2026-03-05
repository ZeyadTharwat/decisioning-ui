
export type Consent = { marketing: boolean };

export type DeviceType = 'mobile' | 'desktop';

export type Traits = {
  visitorId?: string;
  country?: string;
  language?: string;
  deviceType?: DeviceType;
  referrerDomain?: string;
  loyaltyTier?: 'bronze' | 'silver' | 'gold' | 'platinum';
};

export type DecideRequest = {
  siteId: string;
  url: string;
  consent: Consent;
  traits: Traits;
};

export type DecideResponse = {
  variantId: string;
  headline: string;
  flags: Record<string, boolean | number | string | null>;
  configVersion: number;
};


export type FlagMap = Record<string, boolean | number | string | null>;

export type CountryRule = {
  type: 'country';
  equals: string;
  variantId: string;
  headline: string;
  flags?: FlagMap;
};

export type DeviceRule = {
  type: 'deviceType';
  equals: DeviceType;
  variantId: string;
  headline: string;
  flags?: FlagMap;
};

export type Rule = CountryRule | DeviceRule;

export type Fallback = {
  variantId: string;
  headline: string;
  flags?: FlagMap;
};

export type Ruleset = {
  rules: Rule[];
  fallback: Fallback;
};

export type SiteConfigResponse = {
  siteId: string;
  configVersion: number;
  rules: Ruleset;
};

export type UpsertConfigRequest = {
  configVersion?: number;
  rules: Ruleset;
};


export type AllowedClaim = { id: string; text: string };

export type CopyAssistantRequest = {
  productName: string;
  audience: string;
  tone: 'friendly' | 'professional' | 'playful';
};

export type CopyAssistantResponse = {
  headline1: string;
  headline2: string;
  usedClaimIds: string[];
};

export type SiteSummary = {
    siteId: string;
    configVersion: number;
    updatedAt: string;
  };