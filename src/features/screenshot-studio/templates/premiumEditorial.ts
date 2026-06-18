import type { Slide } from '../store/types';

export const premiumEditorial = {
  id: 'premium-editorial',
  name: 'Premium Editorial',
  description: 'Magazine-style layout with sophisticated typography',
  apply: (existingSlide?: Slide): Partial<Slide> => ({
    background: {
      type: 'solid',
      color: '#f5f5f0',
    },
    frame: {
      type: existingSlide?.frame.type || 'iphone',
      color: '#2c2c2c',
      shadow: true,
    },
    textOverlays: [
      {
        id: 'headline-1',
        type: 'headline',
        text: 'Crafted with Precision',
        position: { x: 80, y: 120 },
        style: {
          fontSize: 44,
          fontWeight: 500,
          color: '#1a1a1a',
          align: 'left',
          width: 650,
          padding: 0,
          letterSpacing: -0.3,
          lineHeight: 1.25,
        },
        visible: true,
      },
      {
        id: 'subheadline-1',
        type: 'subheadline',
        text: 'Every detail matters in creating exceptional experiences',
        position: { x: 80, y: 220 },
        style: {
          fontSize: 18,
          fontWeight: 400,
          color: '#525252',
          align: 'left',
          width: 550,
          padding: 0,
          letterSpacing: 0.2,
          lineHeight: 1.6,
        },
        visible: true,
      },
    ],
    layout: {
      padding: 80,
      alignment: 'left',
      verticalAlignment: 'middle',
    },
  }),
};
