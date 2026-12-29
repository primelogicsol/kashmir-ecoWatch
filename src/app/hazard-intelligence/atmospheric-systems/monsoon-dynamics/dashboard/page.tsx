import React from 'react';
import { buildMonsoonDynamicsPayload } from '@/lib/engines/monsoon-dynamics-engine';
import { MonsoonDynamicsDashboardClientView } from '@/components/hazard/MonsoonDynamicsDashboardClientView';

export const dynamic = 'force-dynamic';

export default async function Page() {
  const res = await buildMonsoonDynamicsPayload();
  return <MonsoonDynamicsDashboardClientView initialData={res.body} />;
}
