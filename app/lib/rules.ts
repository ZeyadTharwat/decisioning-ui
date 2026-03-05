import type { Ruleset } from './types';

export type NewSiteRuleInputs = {
  countryRuleEquals: string;
  countryHeadline: string;
  mobileHeadline: string;
  fallbackHeadline: string;
};

export function buildRulesetFromNewSiteInputs(inputs: NewSiteRuleInputs): Ruleset {
  const { countryRuleEquals, countryHeadline, mobileHeadline, fallbackHeadline } = inputs;

  return {
    rules: [
      {
        type: 'country',
        equals: countryRuleEquals.toUpperCase(),
        variantId: 'country',
        headline: countryHeadline,
        flags: { showPromo: true },
      },
      {
        type: 'deviceType',
        equals: 'mobile',
        variantId: 'mobile',
        headline: mobileHeadline,
        flags: { compact: true },
      },
    ],
    fallback: {
      variantId: 'control',
      headline: fallbackHeadline,
      flags: {},
    },
  };
}

