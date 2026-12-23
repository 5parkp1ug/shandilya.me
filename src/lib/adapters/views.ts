export interface UmamiEnvironment {
  UMAMI_API_URL?: unknown;
  UMAMI_WEBSITE_ID?: unknown;
  UMAMI_API_KEY?: unknown;
}

export function getUmamiConfig(env: UmamiEnvironment): {
  apiUrl: string;
  websiteId: string;
  apiKey: string;
} | undefined {
  if (
    typeof env.UMAMI_API_URL !== 'string' ||
    typeof env.UMAMI_WEBSITE_ID !== 'string' ||
    typeof env.UMAMI_API_KEY !== 'string'
  ) {
    return undefined;
  }
  return {
    apiUrl: env.UMAMI_API_URL,
    websiteId: env.UMAMI_WEBSITE_ID,
    apiKey: env.UMAMI_API_KEY,
  };
}
