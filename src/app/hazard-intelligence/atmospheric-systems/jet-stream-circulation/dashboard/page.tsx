import React from 'react';
import { buildJetStreamPayload } from '@/lib/engines/jet-stream-engine';
import { JetStreamDashboardClientView } from '@/components/hazard/JetStreamDashboardClientView';

export const dynamic = 'force-dynamic';

export default async function Page() {
  const res = await buildJetStreamPayload();
  return <JetStreamDashboardClientView initialData={res.body} />;
}
