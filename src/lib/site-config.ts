import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { load } from 'js-yaml';
import {
  experienceConfigSchema,
  profileConfigSchema,
  resumeConfigSchema,
  siteConfigSchema,
  socialsSupportConfigSchema,
  tagArtConfigSchema,
  techLogosConfigSchema,
  usesConfigSchema,
} from './schemas';

function loadYaml<T>(filename: string, schema: { parse: (value: unknown) => T }): T {
  const contents = readFileSync(resolve(process.cwd(), 'src/data', filename), 'utf8');
  return schema.parse(load(contents));
}

export const siteConfig = loadYaml('site.yaml', siteConfigSchema);
export const profileConfig = loadYaml('profile.yaml', profileConfigSchema);
export const experienceConfig = loadYaml('experience.yaml', experienceConfigSchema);
export const usesConfig = loadYaml('uses.yaml', usesConfigSchema);
export const socialsSupportConfig = loadYaml('socials-support.yaml', socialsSupportConfigSchema);
export const resumeConfig = loadYaml('resume.yaml', resumeConfigSchema);
export const tagArtConfig = loadYaml('tag-art.yaml', tagArtConfigSchema);
export const techLogosConfig = loadYaml('tech-logos.yaml', techLogosConfigSchema);
