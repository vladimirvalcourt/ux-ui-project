import type { Slide } from '../store/types';

export const boldFeature = {
  id: 'bold-feature',
  name: 'Bold Feature',
  description: 'High contrast, large headline, strong hierarchy',
  apply: (existingSlide?: Slide): Partial<Slide> => ({
    background: {
      type: 'solid',
      color: '#ffffff',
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
        text: 'POWERFUL FEATURES',
        position: { x: 60, y: 100 },
        style: {
          fontSize: 56,
          fontWeight: 700,
          color: '#0a0a0a',
          align: 'left',
          width: 700,
          padding: 0,
          letterSpacing: -1,
          lineHeight: 1.1,
        },
        visible: true,
      },
      {
        id: 'badge-1',
        type: 'badge',
        text: 'NEW',
        position: { x: 60, y: 60 },
        style: {
          fontSize: 14,
          fontWeight: 600,
          color: '#ffffff',
          align: 'center',
          width: 80,
          padding: 8,
          letterSpacing: 1,
          lineHeight: 1.4,
        },
        visible: true,
      },
    ],
    layout: {
      padding: 60,
      alignment: 'left',
      verticalAlignment: 'top',
    },
  }),
};
