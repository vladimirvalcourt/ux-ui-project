import type { Slide } from '../store/types';

export const cleanLaunch = {
  id: 'clean-launch',
  name: 'Clean Launch Sequence',
  description: 'Progressive disclosure with consistent framing',
  apply: (existingSlide?: Slide): Partial<Slide> => ({
    background: {
      type: 'solid',
      color: '#f8f9fa',
    },
    frame: {
      type: existingSlide?.frame.type || 'iphone',
      color: '#171717',
      shadow: true,
    },
    textOverlays: [
      {
        id: 'headline-1',
        type: 'headline',
        text: 'Launch Ready',
        position: { x: 50, y: 90 },
        style: {
          fontSize: 46,
          fontWeight: 600,
          color: '#0a0a0a',
          align: 'center',
          width: 600,
          padding: 0,
          letterSpacing: -0.6,
          lineHeight: 1.2,
        },
        visible: true,
      },
      {
        id: 'subheadline-1',
        type: 'subheadline',
        text: 'Everything you need for a successful launch',
        position: { x: 50, y: 170 },
        style: {
          fontSize: 19,
          fontWeight: 400,
          color: '#404040',
          align: 'center',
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
      alignment: 'center',
      verticalAlignment: 'middle',
    },
  }),
};
