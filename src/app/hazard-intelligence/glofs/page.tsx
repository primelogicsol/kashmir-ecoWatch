import React from 'react';
import { buildGlofIntelligencePayload } from '@/lib/engines/glof-intelligence-engine';
import { GlofsClientView } from '@/components/hazard/GlofsClientView';

export const dynamic = 'force-dynamic';

export default async function GLOFsPage() {
  const initialPayload = await buildGlofIntelligencePayload();
  return <GlofsClientView initialPayload={initialPayload} />;
}
