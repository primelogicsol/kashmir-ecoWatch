import React from 'react';
import { buildJetStreamPayload } from '@/lib/engines/jet-stream-engine';
import { JetStreamCirculationClientView } from '@/components/hazard/JetStreamCirculationClientView';

export const dynamic = 'force-dynamic';

export default async function JetStreamCirculationPage() {
  const res = await buildJetStreamPayload();
  return <JetStreamCirculationClientView initialData={res.body} />;
}
