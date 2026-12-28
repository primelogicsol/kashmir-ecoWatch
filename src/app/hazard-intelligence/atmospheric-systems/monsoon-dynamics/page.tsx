import React from 'react';
import { buildMonsoonDynamicsPayload } from '@/lib/engines/monsoon-dynamics-engine';
import { MonsoonDynamicsClientView } from '@/components/hazard/MonsoonDynamicsClientView';

export const dynamic = 'force-dynamic';

export default async function MonsoonDynamicsPage() {
  const res = await buildMonsoonDynamicsPayload();
  return <MonsoonDynamicsClientView initialData={res.body} />;
}
