import React from 'react';
import {
  buildLandslideIntelligencePayload,
  buildFallbackLandslidePayload,
} from '@/lib/engines/landslide-intelligence-engine';
import { LandslidesClientView } from '@/components/hazard/LandslidesClientView';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function LandslidesPage() {
  let initialPayload;
  try {
    initialPayload = await buildLandslideIntelligencePayload();
  } catch {
    initialPayload = buildFallbackLandslidePayload();
  }
  return <LandslidesClientView initialPayload={initialPayload} />;
}
