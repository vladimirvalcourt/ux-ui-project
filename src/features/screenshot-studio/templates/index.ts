import type { TemplatePreset } from '../store/types';
import { minimalClean } from './minimalClean';
import { boldFeature } from './boldFeature';
import { premiumEditorial } from './premiumEditorial';
import { darkSpotlight } from './darkSpotlight';
import { productStory } from './productStory';
import { cleanLaunch } from './cleanLaunch';

export const templates: TemplatePreset[] = [
  minimalClean,
  boldFeature,
  premiumEditorial,
  darkSpotlight,
  productStory,
  cleanLaunch,
];

export default templates;
