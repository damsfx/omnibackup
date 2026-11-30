import React from 'react';
import {
  ShieldCheck,
  RefreshCw,
  FolderTree,
  ChevronRight,
  Wifi,
  Plane,
  Play,
  X,
  PauseCircle,
} from 'lucide-react';
import {
  BackupDestination,
  BackupLogEntry,
  DestinationType,
  InterruptedSyncState,
  PhotoItem,
  ScheduleConfig,
  UserDevice,
  UserProfile,
} from '../types/backup';
import { DestinationsGrid } from './DestinationsGrid';
import { UsbDriveManager } from './UsbDriveManager';

interface DashboardProps {
  destinations: BackupDestination[];
  users: UserProfile[];
  devices: UserDevice[];
  photos: PhotoItem[];
  logs: BackupLogEntry[];
  schedule: ScheduleConfig;
  activeUserId: string;
  activeDeviceId: string;
  interruptedSync: InterruptedSyncState | null;
  onSyncDestination: (dest: DestinationType) => void;
  onResumeInterrupted: () => void;
  onDiscardInterrupted: () => void;
  onToggleTravelMode: () => void;
  onToggleUsb: () => void;
  onSimulateNewUsb: (kind: 'uninitialized' | 'foreign') => void;
  onOpenSettings: (dest: BackupDestination) => void;
  onNavigateTab: (tab: 'dashboard' | 'photos' | 'tree' | 'scheduler' | 'logs') => void;
  isSyncing: boolean;
  secondsToNextRun: number;
}

export const Dashboard: React.FC<DashboardProps> = ({
  destinations,
  users,
  devices,
  photos,
  schedule,
  activeUserId,
  activeDeviceId,
  interruptedSync,
  onSyncDestination,
  onResumeInterrupted,
  onDiscardInterrupted,
  onToggleTravelMode,
  onToggleUsb,
  onSimulateNewUsb,
  onOpenSettings,
  onNavigateTab,
  isSyncing,
}) => {
  const activeUser = users.find((u) => u.id === activeUserId) || users[0];
  const userDevices = devices.filter((d) => d.userId === activeUserId);
  const activeDevice = userDevices.find((d) => d.id === activeDeviceId) || userDevices[0] || devices[0];
  const usbDest = destinations.find((d) => d.type === 'usb') || destinations[0];

  const includedSources = schedule.includedSources || ['Pellicule', 'Favoris'];

  // Eligible photos for current device (filtered by mobile source rules)
  const devicePhotos = photos.filter(
    (p) => p.userId === activeUserId && p.deviceId === activeDevice.id
  );
  const eligiblePhotos = devicePhotos.filter((p) => includedSources.includes(p.album));
  const excludedCount = devicePhotos.length - eligiblePhotos.length;

  const pendingPhotos = eligiblePhotos.filter(
    (p) => !p.backedUpTo.usb || !p.backedUpTo.cloud || !p.backedUpTo.nas || !p.backedUpTo.ftp
  );

  const isFullyProtected = pendingPhotos.length === 0;

  // Unbacked counts per destination (respecting source filter)
  const unbackedMap: Record<DestinationType, number> = {
    usb: eligiblePhotos.filter((p) => !p.backedUpTo.usb).length,
    cloud: eligiblePhotos.filter((p) => !p.backedUpTo.cloud).length,
    nas: eligiblePhotos.filter((p) => !p.backedUpTo.nas).length,
    ftp: eligiblePhotos.filter((p) => !p.backedUpTo.ftp).length,
  };

  const wifiQueuedCount = Math.max(unbackedMap.cloud, unbackedMap.nas, unbackedMap.ftp);

  return (
    <div className="space-y-4 pb-24">
      {/* Reprise sur coupure banner */}
      {interruptedSync && (
        <div className="bg-amber-950/35 border border-amber-500/40 rounded-2xl p-4 shadow-sm space-y-3 animate-fade-in">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-start space-x-3">
              <PauseCircle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <h3 className="text-xs sm:text-sm font-bold text-amber-200">
                  Sauvegarde interrompue ({interruptedSync.completedPhotoIds.length}/{interruptedSync.totalCount} terminé)
                </h3>
                <p className="text-[11px] text-amber-200/80 mt-0.5">
                  Arrêt à {interruptedSync.currentPhotoPercent}% sur{' '}
                  <span className="font-semibold">{interruptedSync.currentPhotoName}</span>. Les fichiers déjà copiés sont conservés.
                </p>
              </div>
            </div>
            <button
              onClick={onDiscardInterrupted}
              className="p-1 text-amber-300/60 hover:text-amber-200 transition"
              title="Ignorer la reprise"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <button
            onClick={onResumeInterrupted}
            disabled={isSyncing || (interruptedSync.targetDestinations.includes('usb') && !usbDest.isMounted)}
            className={`w-full py-2 rounded-xl text-xs font-semibold flex items-center justify-center space-x-1.5 transition ${
              interruptedSync.targetDestinations.includes('usb') && !usbDest.isMounted
                ? 'bg-slate-800 text-slate-400 cursor-not-allowed'
                : 'bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-sm'
            }`}
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>
              {interruptedSync.targetDestinations.includes('usb') && !usbDest.isMounted
                ? 'Branchez la clé USB-C pour reprendre'
                : `Reprendre exactement à ${interruptedSync.currentPhotoPercent}%`}
            </span>
          </button>
        </div>
      )}

      {/* Primary Clean Status Card */}
      <div className="bg-slate-900/90 rounded-2xl border border-slate-800 p-4 sm:p-5 shadow-sm space-y-3.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div
              className={`w-11 h-11 rounded-2xl flex items-center justify-center ${
                isFullyProtected
                  ? 'bg-emerald-500/20 text-emerald-400'
                  : 'bg-amber-500/20 text-amber-400'
              }`}
            >
              {isFullyProtected ? (
                <ShieldCheck className="w-6 h-6" />
              ) : (
                <RefreshCw className="w-6 h-6" />
              )}
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-bold text-white">
                {isFullyProtected
                  ? 'Toutes vos photos sont protégées'
                  : `${pendingPhotos.length} fichier(s) à sauvegarder`}
              </h2>
              <p className="text-xs text-slate-400">
                {eligiblePhotos.length} inclus{excludedCount > 0 ? ` • ${excludedCount} exclu(s) par tri` : ''}
              </p>
            </div>
          </div>

          <span
            className={`text-xs px-2.5 py-1 rounded-full font-semibold ${
              isFullyProtected
                ? 'bg-emerald-500/20 text-emerald-400'
                : 'bg-amber-500/20 text-amber-300'
            }`}
          >
            {isFullyProtected ? 'À jour' : 'En attente'}
          </span>
        </div>

        {/* Mode Voyage / Réseau Wi-Fi toggle */}
        <div className="pt-3 border-t border-slate-800/70 flex items-center justify-between gap-2 text-xs">
          <div className="flex items-center space-x-2">
            {schedule.travelMode ? (
              <Plane className="w-4 h-4 text-amber-400 shrink-0" />
            ) : (
              <Wifi className="w-4 h-4 text-emerald-400 shrink-0" />
            )}
            <div>
              <span className="font-medium text-slate-200 block">
                {schedule.travelMode ? 'Mode Voyage (hors Wi-Fi)' : 'Wi-Fi Domestique'}
              </span>
              {schedule.travelMode && wifiQueuedCount > 0 && (
                <span className="text-[11px] text-amber-300">
                  {wifiQueuedCount} fichier(s) en file d’attente Wi-Fi
                </span>
              )}
            </div>
          </div>

          <button
            onClick={onToggleTravelMode}
            className={`px-3 py-1.5 rounded-xl text-[11px] font-semibold border transition ${
              schedule.travelMode
                ? 'bg-amber-500/15 border-amber-500/40 text-amber-300 hover:bg-amber-500/25'
                : 'bg-slate-800 border-slate-700 text-slate-300 hover:text-white'
            }`}
          >
            {schedule.travelMode ? 'Revenir en Wi-Fi' : 'Activer Mode Voyage'}
          </button>
        </div>
      </div>

      {/* USB-C Flash Drive Manager */}
      <UsbDriveManager
        destination={usbDest}
        photos={photos}
        activeUser={activeUser}
        activeDevice={activeDevice}
        schedule={schedule}
        onToggleUsb={onToggleUsb}
        onSimulateNewUsb={onSimulateNewUsb}
        onTriggerSync={() => onSyncDestination('usb')}
        isSyncing={isSyncing}
      />

      {/* 4 Destinations Cards */}
      <div>
        <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-2.5 px-1">
          État des 4 Destinations
        </h3>
        <DestinationsGrid
          destinations={destinations}
          onSync={onSyncDestination}
          onOpenSettings={onOpenSettings}
          isSyncing={isSyncing}
          unbackedMap={unbackedMap}
          travelMode={schedule.travelMode}
          wifiOnly={schedule.wifiOnly}
        />
      </div>

      {/* Simple Link to USB Content */}
      <div
        onClick={() => onNavigateTab('tree')}
        className="p-3.5 rounded-2xl bg-slate-900/90 border border-slate-800 flex items-center justify-between cursor-pointer hover:border-slate-700 transition"
      >
        <div className="flex items-center space-x-2.5">
          <FolderTree className="w-4 h-4 text-emerald-400" />
          <div>
            <span className="text-xs font-semibold text-white block">
              Explorer le contenu de la clé USB-C
            </span>
            <span className="text-[11px] text-slate-400">
              Voir les dossiers de chaque membre de la famille
            </span>
          </div>
        </div>
        <ChevronRight className="w-4 h-4 text-slate-500" />
      </div>
    </div>
  );
};
