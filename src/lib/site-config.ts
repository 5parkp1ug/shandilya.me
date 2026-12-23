import { load } from 'js-yaml';
import siteRaw from '../data/site.yaml?raw';
import profileRaw from '../data/profile.yaml?raw';
import experienceRaw from '../data/experience.yaml?raw';
import usesRaw from '../data/uses.yaml?raw';
import socialsSupportRaw from '../data/socials-support.yaml?raw';
import resumeRaw from '../data/resume.yaml?raw';
import tagArtRaw from '../data/tag-art.yaml?raw';
import techLogosRaw from '../data/tech-logos.yaml?raw';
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

function loadYaml<T>(contents: string, schema: { parse: (value: unknown) => T }): T {
  return schema.parse(load(contents));
}

export const siteConfig = loadYaml(siteRaw, siteConfigSchema);
export const profileConfig = loadYaml(profileRaw, profileConfigSchema);
export const experienceConfig = loadYaml(experienceRaw, experienceConfigSchema);
export const usesConfig = loadYaml(usesRaw, usesConfigSchema);
export const socialsSupportConfig = loadYaml(socialsSupportRaw, socialsSupportConfigSchema);
export const resumeConfig = loadYaml(resumeRaw, resumeConfigSchema);
export const tagArtConfig = loadYaml(tagArtRaw, tagArtConfigSchema);
export const techLogosConfig = loadYaml(techLogosRaw, techLogosConfigSchema);
