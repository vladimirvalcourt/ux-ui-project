import type { Slide } from '../store/types';

export const minimalClean = {
  id: 'minimal-clean',
  name: 'Minimal Clean',
  description: 'White background, centered content, elegant typography',
  apply: (existingSlide?: Slide): Partial<Slide> => ({
    background: {
      type: 'solid',
      color: '#fafafa',
    },
    frame: {
      type: existingSlide?.frame.type || 'iphone',
      color: '#1a1a1a',
      shadow: true,
    },
    textOverlays: [
      {
        id: 'headline-1',
        type: 'headline',
        text: 'Simple & Elegant',
        position: { x: 50, y: 80 },
        style: {
          fontSize: 48,
          fontWeight: 600,
          color: '#171717',
          align: 'center',
          width: 600,
          padding: 0,
          letterSpacing: -0.5,
          lineHeight: 1.2,
        },
        visible: true,
      },
      {
        id: 'subheadline-1',
        type: 'subheadline',
        text: 'Clean design that speaks for itself',
        position: { x: 50, y: 160 },
        style: {
          fontSize: 20,
          fontWeight: 400,
          color: '#525252',
          align: 'center',
          width: 500,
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
