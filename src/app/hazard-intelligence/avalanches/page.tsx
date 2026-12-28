import React from 'react';
import { buildAvalancheIntelligencePayload } from '@/lib/engines/avalanche-intelligence-engine';
import { AvalanchesClientView } from '@/components/hazard/AvalanchesClientView';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function AvalanchesPage() {
  const initialPayload = await buildAvalancheIntelligencePayload();
  return <AvalanchesClientView initialPayload={initialPayload} />;
}
