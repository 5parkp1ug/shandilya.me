import { tagArtConfig, techLogosConfig } from './site-config';

export function resolveTagArt(tag: string, domain?: string): string {
  return (
    tagArtConfig.tags[tag] ??
    (domain ? tagArtConfig.domains[domain] : undefined) ??
    tagArtConfig.fallback
  );
}

export function resolveTechLogo(key: string): string | undefined {
  return techLogosConfig.logos[key];
}
