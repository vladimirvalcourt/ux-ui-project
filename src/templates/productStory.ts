import type { Slide } from '../store/types';

export const productStory = {
  id: 'product-story',
  name: 'Product Story',
  description: 'Sequential narrative with clear flow indicators',
  apply: (existingSlide?: Slide): Partial<Slide> => ({
    background: {
      type: 'solid',
      color: '#ffffff',
    },
    frame: {
      type: existingSlide?.frame.type || 'iphone',
      color: '#1a1a1a',
      shadow: true,
    },
    textOverlays: [
      {
        id: 'badge-1',
        type: 'badge',
        text: '01',
        position: { x: 60, y: 70 },
        style: {
          fontSize: 16,
          fontWeight: 600,
          color: '#2563eb',
          align: 'center',
          width: 60,
          padding: 10,
          letterSpacing: 0,
          lineHeight: 1.4,
        },
        visible: true,
      },
      {
        id: 'headline-1',
        type: 'headline',
        text: 'Get Started in Seconds',
        position: { x: 60, y: 150 },
        style: {
          fontSize: 42,
          fontWeight: 600,
          color: '#171717',
          align: 'left',
          width: 650,
          padding: 0,
          letterSpacing: -0.5,
          lineHeight: 1.2,
        },
        visible: true,
      },
      {
        id: 'subheadline-1',
        type: 'subheadline',
        text: 'Quick setup gets you up and running immediately',
        position: { x: 60, y: 240 },
        style: {
          fontSize: 18,
          fontWeight: 400,
          color: '#525252',
          align: 'left',
          width: 550,
          padding: 0,
          letterSpacing: 0,
          lineHeight: 1.5,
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
