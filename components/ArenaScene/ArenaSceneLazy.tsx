'use client';

import dynamic from 'next/dynamic';
import type { ComponentProps } from 'react';
import type { ArenaScene as ArenaSceneType } from './ArenaScene';

export const ArenaScene = dynamic<ComponentProps<typeof ArenaSceneType>>(
  () => import('./ArenaScene').then((m) => m.ArenaScene),
  { ssr: false, loading: () => null },
);
