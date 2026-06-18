import type { Slide } from '../store/types';

export const darkSpotlight = {
  id: 'dark-spotlight',
  name: 'Dark Spotlight',
  description: 'Dark charcoal background with subtle gradients',
  apply: (existingSlide?: Slide): Partial<Slide> => ({
    background: {
      type: 'gradient',
      color: '#1a1a1a',
      gradient: {
        start: '#262626',
        end: '#0a0a0a',
        angle: 135,
      },
    },
    frame: {
      type: existingSlide?.frame.type || 'iphone',
      color: '#000000',
      shadow: true,
    },
    textOverlays: [
      {
        id: 'headline-1',
        type: 'headline',
        text: 'Illuminated Design',
        position: { x: 50, y: 100 },
        style: {
          fontSize: 52,
          fontWeight: 600,
          color: '#ffffff',
          align: 'center',
          width: 700,
          padding: 0,
          letterSpacing: -0.8,
          lineHeight: 1.15,
        },
        visible: true,
      },
      {
        id: 'subheadline-1',
        type: 'subheadline',
        text: 'Stand out in the app store with premium visuals',
        position: { x: 50, y: 200 },
        style: {
          fontSize: 19,
          fontWeight: 400,
          color: '#d4d4d4',
          align: 'center',
          width: 600,
          padding: 0,
          letterSpacing: 0,
          lineHeight: 1.5,
        },
        visible: true,
      },
    ],
    layout: {
      padding: 60,
      alignment: 'center',
      verticalAlignment: 'middle',
    },
  }),
};
