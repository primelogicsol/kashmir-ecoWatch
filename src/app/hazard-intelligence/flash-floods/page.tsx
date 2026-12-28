import React from 'react';
import { buildFlashFloodIntelligencePayload } from '@/lib/engines/flash-flood-intelligence-engine';
import { FlashFloodsClientView } from '@/components/hazard/FlashFloodsClientView';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function FlashFloodsPage() {
  const initialPayload = await buildFlashFloodIntelligencePayload();
  return <FlashFloodsClientView initialPayload={initialPayload} />;
}
