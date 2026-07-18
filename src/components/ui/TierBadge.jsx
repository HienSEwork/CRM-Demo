import React from 'react';
import { TIER_META } from '../../data/seed';

export function TierBadge({ hang }) {
  if (!hang || !TIER_META[hang]) return null;
  const meta = TIER_META[hang];
  return <span className={`text-xs px-1.5 py-0.5 rounded-md font-medium ${meta.bg} ${meta.text}`}>{meta.label}</span>;
}
