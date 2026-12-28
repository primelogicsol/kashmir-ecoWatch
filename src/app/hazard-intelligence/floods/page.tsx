import React from 'react';
import { buildFloodIntelligencePayload } from '@/lib/engines/flood-intelligence-engine';
import { FloodsClientView } from '@/components/hazard/FloodsClientView';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function FloodsPage() {
  const initialPayload = await buildFloodIntelligencePayload();
  return <FloodsClientView initialPayload={initialPayload} />;
}
