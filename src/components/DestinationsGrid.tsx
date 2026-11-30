import React from 'react';
import { BackupDestination, DestinationType } from '../types/backup';
import { DestinationCard } from './DestinationCard';

interface DestinationsGridProps {
  destinations: BackupDestination[];
  onSync: (destType: DestinationType) => void;
  onOpenSettings: (dest: BackupDestination) => void;
  isSyncing: boolean;
  unbackedMap: Record<DestinationType, number>;
  travelMode?: boolean;
  wifiOnly?: boolean;
}

export const DestinationsGrid: React.FC<DestinationsGridProps> = ({
  destinations,
  onSync,
  onOpenSettings,
  isSyncing,
  unbackedMap,
  travelMode = false,
  wifiOnly = true,
}) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
      {destinations.map((dest) => {
        const isWifiQueued = dest.type !== 'usb' && travelMode && wifiOnly;
        return (
          <DestinationCard
            key={dest.id}
            destination={dest}
            onSync={onSync}
            onOpenSettings={onOpenSettings}
            isSyncing={isSyncing}
            unbackedCountForDest={unbackedMap[dest.type] || 0}
            isWifiQueued={isWifiQueued}
          />
        );
      })}
    </div>
  );
};
