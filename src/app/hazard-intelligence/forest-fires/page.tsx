import React from 'react';
import { buildForestFireIntelligencePayload } from '@/lib/engines/forest-fire-intelligence-engine';
import { ForestFiresClientView } from '@/components/hazard/ForestFiresClientView';

export const dynamic = 'force-dynamic';

export default async function ForestFiresPage() {
  const initialPayload = await buildForestFireIntelligencePayload();
  return <ForestFiresClientView initialPayload={initialPayload} />;
}
