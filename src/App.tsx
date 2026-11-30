/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import {
  BackupDestination,
  BackupLogEntry,
  DestinationType,
  InterruptedSyncState,
  PendingUsbCandidate,
  PhotoItem,
  ScheduleConfig,
  UserDevice,
  UserProfile,
} from './types/backup';
import { BackupService } from './services/backupEngine';
import { Navbar } from './components/Navbar';
import { MobileBottomNav } from './components/MobileBottomNav';
import { Dashboard } from './components/Dashboard';
import { PhotoLibraryView } from './components/PhotoLibraryView';
import { FolderStructureView } from './components/FolderStructureView';
import { SchedulerSettings } from './components/SchedulerSettings';
import { ActivityLogView } from './components/ActivityLogView';
import { SyncProgressModal } from './components/SyncProgressModal';
import { SettingsDrawer } from './components/SettingsDrawer';
import { UsbAssociationModal } from './components/UsbAssociationModal';
import { CheckCircle2, Info, X } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'photos' | 'tree' | 'scheduler' | 'logs'>('dashboard');
  const [users, setUsers] = useState<UserProfile[]>(() => BackupService.getUsers());
  const [devices, setDevices] = useState<UserDevice[]>(() => BackupService.getDevices());
  const [destinations, setDestinations] = useState<BackupDestination[]>(() => BackupService.getDestinations());
  const [photos, setPhotos] = useState<PhotoItem[]>(() => BackupService.getPhotos());
  const [schedule, setSchedule] = useState<ScheduleConfig>(() => BackupService.getSchedule());
  const [logs, setLogs] = useState<BackupLogEntry[]>(() => BackupService.getLogs());
  const [activeUserId, setActiveUserId] = useState<string>(() => BackupService.getActiveUserId());
  const [activeDeviceId, setActiveDeviceId] = useState<string>('dev-thomas-iphone');

  // Known USB vaults & association wizard state
  const [knownVaults, setKnownVaults] = useState<string[]>(() => BackupService.getKnownVaults());
  const [pendingUsbCandidate, setPendingUsbCandidate] = useState<PendingUsbCandidate | null>(null);

  // Resumable sync checkpoint state
  const [interruptedSync, setInterruptedSync] = useState<InterruptedSyncState | null>(() =>
    BackupService.getInterruptedSync()
  );
  const [resumingFrom, setResumingFrom] = useState<InterruptedSyncState | null>(null);

  // Slide-out Drawer state
  const [drawerOpen, setDrawerOpen] = useState<boolean>(false);
  const [drawerInitialTab, setDrawerInitialTab] = useState<'account' | 'destinations' | 'schedule'>('account');

  // Modals & sync progress states
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [syncModalOpen, setSyncModalOpen] = useState<boolean>(false);
  const [targetDestinations, setTargetDestinations] = useState<DestinationType[]>(['usb', 'cloud', 'nas', 'ftp']);
  const [queuedDestinations, setQueuedDestinations] = useState<DestinationType[]>([]);
  const [pendingPhotosForSync, setPendingPhotosForSync] = useState<PhotoItem[]>([]);

  // Non-blocking toast banner
  const [toast, setToast] = useState<{ message: string; tone: 'info' | 'success' } | null>(null);

  // Scheduled countdown timer (in seconds)
  const [secondsToNextRun, setSecondsToNextRun] = useState<number>(() => {
    return (schedule.intervalMinutes || 60) * 60;
  });

  const showToast = (message: string, tone: 'info' | 'success' = 'info') => {
    setToast({ message, tone });
  };

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(t);
  }, [toast]);

  // Active user and device
  const activeUser = users.find((u) => u.id === activeUserId) || users[0];
  const userDevices = devices.filter((d) => d.userId === activeUserId);
  const activeDevice = userDevices.find((d) => d.id === activeDeviceId) || userDevices[0] || devices[0];
  const usbDest = destinations.find((d) => d.type === 'usb');
  const isUsbMounted = usbDest?.isMounted ?? true;
  const includedSources = schedule.includedSources || ['Pellicule', 'Favoris'];

  // Unbacked count for active user on active device (respecting source filter)
  const unbackedPhotos = photos.filter(
    (p) =>
      p.userId === activeUserId &&
      p.deviceId === activeDevice.id &&
      includedSources.includes(p.album) &&
      (!p.backedUpTo.usb || !p.backedUpTo.cloud || !p.backedUpTo.nas || !p.backedUpTo.ftp)
  );

  const handleOpenDrawer = (tab: 'account' | 'destinations' | 'schedule' = 'account') => {
    setDrawerInitialTab(tab);
    setDrawerOpen(true);
  };

  // Switch active user & sync active device
  const handleSelectUser = (userId: string) => {
    setActiveUserId(userId);
    BackupService.setActiveUserId(userId);
    const firstDev = devices.find((d) => d.userId === userId);
    if (firstDev) {
      setActiveDeviceId(firstDev.id);
    }
  };

  // Trigger synchronization with explicit schedule/mount overrides when state just updated
  const runSync = (
    targetDests: DestinationType[],
    options?: {
      scheduleOverride?: ScheduleConfig;
      usbMountedOverride?: boolean;
      photosOverride?: PhotoItem[];
    }
  ) => {
    if (isSyncing) return;

    const effSchedule = options?.scheduleOverride ?? schedule;
    const effUsbMounted = options?.usbMountedOverride ?? isUsbMounted;
    const effPhotos = options?.photosOverride ?? photos;
    const effSources = effSchedule.includedSources || ['Pellicule', 'Favoris'];

    const availableDests = targetDests.filter((t) => {
      if (t === 'usb' && !effUsbMounted) return false;
      return true;
    });

    if (availableDests.length === 0) {
      showToast('Veuillez d’abord brancher la clé USB-C sur votre appareil.', 'info');
      return;
    }

    // Travel Mode + Wi-Fi Only: keep USB immediate, defer Cloud/NAS/FTP to Wi-Fi queue
    const isOfflineTravel = effSchedule.travelMode && effSchedule.wifiOnly;
    const immediateDests = isOfflineTravel
      ? availableDests.filter((d) => d === 'usb')
      : availableDests;
    const deferredWifiDests = isOfflineTravel
      ? availableDests.filter((d) => d !== 'usb')
      : [];

    if (immediateDests.length === 0 && deferredWifiDests.length > 0) {
      const label = deferredWifiDests.map((d) => d.toUpperCase()).join(', ');
      showToast(`Mode Voyage actif : ${label} mis en file d’attente Wi-Fi.`, 'info');
      BackupService.addLog({
        destination: deferredWifiDests[0],
        userName: activeUser.name,
        deviceName: activeDevice.name,
        action: 'file_skipped',
        message: `Transfert ${label} mis en file d’attente (Mode Voyage)`,
        status: 'info',
      });
      setLogs(BackupService.getLogs());
      return;
    }

    const needBackup = effPhotos.filter((p) => {
      if (p.userId !== activeUserId || p.deviceId !== activeDevice.id) return false;
      if (!effSources.includes(p.album)) return false;
      return immediateDests.some((dest) => !p.backedUpTo[dest]);
    });

    if (needBackup.length === 0) {
      if (deferredWifiDests.length > 0) {
        const label = deferredWifiDests.map((d) => d.toUpperCase()).join(', ');
        showToast(`Clé USB-C à jour. ${label} en file d’attente Wi-Fi.`, 'info');
      } else {
        showToast('Toutes les photos des sources sélectionnées sont déjà sauvegardées.', 'success');
      }
      return;
    }

    setResumingFrom(null);
    setTargetDestinations(immediateDests);
    setQueuedDestinations(deferredWifiDests);
    setPendingPhotosForSync(needBackup);
    setIsSyncing(true);
    setSyncModalOpen(true);
  };

  const triggerSync = (targetDests: DestinationType[]) => runSync(targetDests);

  // Resume from saved checkpoint
  const handleResumeInterrupted = (checkpointOverride?: InterruptedSyncState) => {
    const checkpoint = checkpointOverride ?? interruptedSync;
    if (!checkpoint || isSyncing) return;

    if (checkpoint.targetDestinations.includes('usb') && !isUsbMounted) {
      showToast('Branchez la clé USB-C pour reprendre la sauvegarde interrompue.', 'info');
      return;
    }

    const remainingPhotos = checkpoint.remainingPhotoIds
      .map((id) => photos.find((p) => p.id === id))
      .filter((p): p is PhotoItem => Boolean(p));

    if (remainingPhotos.length === 0) {
      BackupService.saveInterruptedSync(null);
      setInterruptedSync(null);
      return;
    }

    setResumingFrom(checkpoint);
    setTargetDestinations(checkpoint.targetDestinations);
    setQueuedDestinations([]);
    setPendingPhotosForSync(remainingPhotos);
    setIsSyncing(true);
    setSyncModalOpen(true);
  };

  const handleDiscardInterrupted = () => {
    BackupService.saveInterruptedSync(null);
    setInterruptedSync(null);
  };

  // Toggle USB-C mounted state (checks knownVaults before mounting)
  const handleToggleUsb = () => {
    const nextMounted = !isUsbMounted;

    if (nextMounted) {
      const currentUuid = usbDest?.config.vaultUuid || 'vault-9b1e-4c7b-8d2f-92a';
      if (!knownVaults.includes(currentUuid)) {
        // Unrecognized/forgotten drive -> open Association Wizard before any write!
        setPendingUsbCandidate({
          volumeLabel: usbDest?.config.volumeLabel || 'SANDISK_USBC_512G',
          capacityGb: usbDest?.capacityGb || 512,
          usedGb: usbDest?.usedGb || 84.5,
          serialNumber: usbDest?.config.serialNumber || 'SN-9928-USB-C',
          vaultStatus: 'uninitialized',
          vaultUuid: currentUuid,
        });
        return;
      }
    }

    const updated = destinations.map((d) => {
      if (d.type === 'usb') {
        return {
          ...d,
          isMounted: nextMounted,
          status: (nextMounted ? 'synced' : 'disconnected') as BackupDestination['status'],
        };
      }
      return d;
    });
    setDestinations(updated);
    BackupService.saveDestinations(updated);

    BackupService.addLog({
      destination: 'usb',
      userName: activeUser.name,
      deviceName: activeDevice.name,
      action: nextMounted ? 'drive_connected' : 'drive_disconnected',
      message: nextMounted
        ? `Clé USB-C branchée sur ${activeDevice.name}`
        : `Clé USB-C éjectée de ${activeDevice.name}`,
      status: nextMounted ? 'success' : 'info',
    });
    setLogs(BackupService.getLogs());

    // Auto-resume or auto-sync on USB-C plug
    if (nextMounted && schedule.autoSyncOnUsbPlug) {
      if (interruptedSync && interruptedSync.targetDestinations.includes('usb')) {
        const remainingPhotos = interruptedSync.remainingPhotoIds
          .map((id) => photos.find((p) => p.id === id))
          .filter((p): p is PhotoItem => Boolean(p));

        if (remainingPhotos.length > 0) {
          setTimeout(() => {
            setResumingFrom(interruptedSync);
            setTargetDestinations(interruptedSync.targetDestinations);
            setQueuedDestinations([]);
            setPendingPhotosForSync(remainingPhotos);
            setIsSyncing(true);
            setSyncModalOpen(true);
          }, 450);
          return;
        }
      }

      const pendingUsb = photos.filter(
        (p) =>
          p.userId === activeUserId &&
          p.deviceId === activeDevice.id &&
          includedSources.includes(p.album) &&
          !p.backedUpTo.usb
      );
      if (pendingUsb.length > 0) {
        setTimeout(() => {
          runSync(['usb'], { usbMountedOverride: true });
        }, 450);
      }
    }
  };

  // Simulate plugging in a blank or existing family USB-C drive
  const handleSimulateNewUsb = (kind: 'uninitialized' | 'foreign') => {
    if (kind === 'uninitialized') {
      setPendingUsbCandidate({
        volumeLabel: 'KINGSTON_USBC_256G',
        capacityGb: 256,
        usedGb: 12.4,
        serialNumber: 'SN-KNG-25601',
        vaultStatus: 'uninitialized',
        vaultUuid: 'vault-kng-' + Date.now().toString(36),
      });
    } else {
      setPendingUsbCandidate({
        volumeLabel: 'SANDISK_FAMILLE_512G',
        capacityGb: 512,
        usedGb: 148.2,
        serialNumber: 'SN-FAM-51209',
        vaultStatus: 'foreign',
        existingUsers: ['Sophie (Maman)', 'Lucas (Ado)'],
        vaultUuid: 'vault-fam-' + Date.now().toString(36),
      });
    }
  };

  // User confirms USB association in modal
  const handleConfirmAssociate = (startSyncImmediately: boolean) => {
    if (!pendingUsbCandidate) return;

    const newUuid = pendingUsbCandidate.vaultUuid || 'vault-' + Date.now().toString(36);
    BackupService.addKnownVault(newUuid);
    setKnownVaults(BackupService.getKnownVaults());

    const updated = destinations.map((d) => {
      if (d.type === 'usb') {
        return {
          ...d,
          isMounted: true,
          status: 'synced' as BackupDestination['status'],
          capacityGb: pendingUsbCandidate.capacityGb,
          usedGb: pendingUsbCandidate.usedGb,
          mountPath: `/stockage/${pendingUsbCandidate.volumeLabel}`,
          config: {
            ...d.config,
            volumeLabel: pendingUsbCandidate.volumeLabel,
            serialNumber: pendingUsbCandidate.serialNumber,
            vaultUuid: newUuid,
            vaultStatus: 'authenticated' as const,
            manifestPath: '/.omnibackup/vault.json',
          },
        };
      }
      return d;
    });

    setDestinations(updated);
    BackupService.saveDestinations(updated);

    BackupService.addLog({
      destination: 'usb',
      userName: activeUser.name,
      deviceName: activeDevice.name,
      action: 'drive_connected',
      message:
        pendingUsbCandidate.vaultStatus === 'foreign'
          ? `Clé familiale « ${pendingUsbCandidate.volumeLabel} » associée à ${activeDevice.name}`
          : `Nouvelle clé « ${pendingUsbCandidate.volumeLabel} » initialisée et associée`,
      details: `Manifeste /.omnibackup/vault.json vérifié (${newUuid})`,
      status: 'success',
    });
    setLogs(BackupService.getLogs());

    setPendingUsbCandidate(null);
    showToast('Clé USB-C associée avec succès.', 'success');

    if (startSyncImmediately) {
      setTimeout(() => {
        runSync(['usb'], { usbMountedOverride: true });
      }, 350);
    }
  };

  // Forget a USB vault from SettingsDrawer
  const handleForgetUsbVault = (uuid: string) => {
    BackupService.removeKnownVault(uuid);
    setKnownVaults(BackupService.getKnownVaults());

    const updated = destinations.map((d) => {
      if (d.type === 'usb') {
        return {
          ...d,
          isMounted: false,
          status: 'disconnected' as BackupDestination['status'],
          config: {
            ...d.config,
            vaultStatus: 'uninitialized' as const,
          },
        };
      }
      return d;
    });

    setDestinations(updated);
    BackupService.saveDestinations(updated);

    BackupService.addLog({
      destination: 'usb',
      userName: activeUser.name,
      deviceName: activeDevice.name,
      action: 'drive_disconnected',
      message: 'Clé USB-C dissociée de cet appareil',
      status: 'info',
    });
    setLogs(BackupService.getLogs());
  };

  // Helper to mark completed IDs on photos + update destination counts
  const applyCompletedPhotos = (completedPhotoIds: string[], dests: DestinationType[]) => {
    if (completedPhotoIds.length === 0) return photos;

    const updatedPhotos = photos.map((photo) => {
      if (!completedPhotoIds.includes(photo.id)) return photo;

      const newBackedUpTo = { ...photo.backedUpTo };
      dests.forEach((dest) => {
        newBackedUpTo[dest] = true;
      });

      return {
        ...photo,
        backupDate: new Date().toISOString(),
        backedUpTo: newBackedUpTo,
      };
    });

    setPhotos(updatedPhotos);
    BackupService.savePhotos(updatedPhotos);

    const updatedDestinations = destinations.map((d) => {
      if (dests.includes(d.type)) {
        return {
          ...d,
          lastBackupDate: new Date().toISOString(),
          lastBackupSuccess: true,
          status: 'synced' as BackupDestination['status'],
          syncedFilesCount: updatedPhotos.filter((p) => p.backedUpTo[d.type]).length,
        };
      }
      return d;
    });

    setDestinations(updatedDestinations);
    BackupService.saveDestinations(updatedDestinations);

    return updatedPhotos;
  };

  // Sync complete
  const handleSyncComplete = (completedPhotoIds: string[]) => {
    const newlyDoneIds = completedPhotoIds.filter((id) =>
      pendingPhotosForSync.some((p) => p.id === id)
    );
    applyCompletedPhotos(completedPhotoIds, targetDestinations);

    if (resumingFrom || interruptedSync) {
      BackupService.saveInterruptedSync(null);
      setInterruptedSync(null);
      setResumingFrom(null);
    }

    const copiedPhotos = pendingPhotosForSync.filter((p) => newlyDoneIds.includes(p.id));
    BackupService.addLog({
      destination: targetDestinations[0] || 'usb',
      userName: activeUser.name,
      deviceName: activeDevice.name,
      action: 'sync_complete',
      message: `Sauvegarde mobile terminée depuis ${activeDevice.name}`,
      details: `${copiedPhotos.length} fichier(s) protégé(s) dans /Utilisateurs/${activeUser.slug}/${activeDevice.slug}/`,
      status: 'success',
      bytesTransferredMb: +copiedPhotos.reduce((a, b) => a + b.fileSizeMb, 0).toFixed(1),
    });

    setLogs(BackupService.getLogs());
    setIsSyncing(false);
  };

  // Sync interrupted (Reprise sur coupure)
  const handleSyncInterrupt = (checkpoint: InterruptedSyncState) => {
    applyCompletedPhotos(checkpoint.completedPhotoIds, checkpoint.targetDestinations);

    BackupService.saveInterruptedSync(checkpoint);
    setInterruptedSync(checkpoint);
    setResumingFrom(null);
    setSyncModalOpen(false);
    setIsSyncing(false);

    BackupService.addLog({
      destination: checkpoint.targetDestinations[0] || 'usb',
      userName: activeUser.name,
      deviceName: activeDevice.name,
      action: 'error',
      message: `Sauvegarde interrompue à ${checkpoint.currentPhotoPercent}% sur ${checkpoint.currentPhotoName || 'fichier'}`,
      details: `${checkpoint.completedPhotoIds.length} fichier(s) conservé(s), reprise prête.`,
      status: 'warning',
    });
    setLogs(BackupService.getLogs());
    showToast('Transfert interrompu. Les fichiers copiés sont conservés pour la reprise.', 'info');
  };

  // Toggle Travel Mode / Wi-Fi Queue
  const handleToggleTravelMode = () => {
    const nextTravelMode = !schedule.travelMode;
    const updated: ScheduleConfig = { ...schedule, travelMode: nextTravelMode };
    setSchedule(updated);
    BackupService.saveSchedule(updated);

    if (!nextTravelMode) {
      // Returned to Wi-Fi: flush any queued Cloud/NAS/FTP photos
      const hasQueued = photos.some(
        (p) =>
          p.userId === activeUserId &&
          p.deviceId === activeDevice.id &&
          includedSources.includes(p.album) &&
          (!p.backedUpTo.cloud || !p.backedUpTo.nas || !p.backedUpTo.ftp)
      );

      BackupService.addLog({
        destination: 'cloud',
        userName: activeUser.name,
        deviceName: activeDevice.name,
        action: 'sync_start',
        message: hasQueued
          ? 'Wi-Fi retrouvé : reprise de la file d’attente Cloud, NAS et SFTP'
          : 'Wi-Fi domestique réactivé',
        status: 'info',
      });
      setLogs(BackupService.getLogs());

      if (hasQueued) {
        setTimeout(() => {
          runSync(['cloud', 'nas', 'ftp'], { scheduleOverride: updated });
        }, 400);
      } else {
        showToast('Wi-Fi domestique réactivé.', 'success');
      }
    } else {
      showToast('Mode Voyage activé : seule la clé USB-C synchronise hors Wi-Fi.', 'info');
    }
  };

  // Schedule ticker
  useEffect(() => {
    if (!schedule.enabled) return;

    const timer = setInterval(() => {
      setSecondsToNextRun((prev) => {
        if (prev <= 1) {
          const dests = schedule.selectedDestinations || ['usb', 'cloud', 'nas', 'ftp'];
          runSync(dests);
          return (schedule.intervalMinutes || 60) * 60;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [schedule, photos, activeUserId, activeDeviceId, isUsbMounted, isSyncing]);

  const handleUpdateDestination = (updated: BackupDestination) => {
    const updatedList = destinations.map((d) => (d.id === updated.id ? updated : d));
    setDestinations(updatedList);
    BackupService.saveDestinations(updatedList);
  };

  const handleAddUser = (newUser: UserProfile) => {
    const updatedUsers = [...users, newUser];
    setUsers(updatedUsers);
    BackupService.saveUsers(updatedUsers);
    setActiveUserId(newUser.id);
    BackupService.setActiveUserId(newUser.id);
  };

  const handleAddDevice = (newDevice: UserDevice) => {
    const updatedDevices = [...devices, newDevice];
    setDevices(updatedDevices);
    BackupService.saveDevices(updatedDevices);
    setActiveDeviceId(newDevice.id);
  };

  const handleUpdateSchedule = (updated: ScheduleConfig) => {
    setSchedule(updated);
    BackupService.saveSchedule(updated);
    setSecondsToNextRun(updated.intervalMinutes * 60);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-indigo-500 selection:text-white">
      {/* Mobile Top Header */}
      <Navbar
        users={users}
        activeUserId={activeUserId}
        usbMounted={isUsbMounted}
        isSyncing={isSyncing}
        onTriggerGlobalSync={() => triggerSync(['usb', 'cloud', 'nas', 'ftp'])}
        unbackedCount={unbackedPhotos.length}
      />

      {/* Non-blocking Toast Banner */}
      {toast && (
        <div className="max-w-4xl w-full mx-auto px-3 sm:px-6 pt-3">
          <div
            className={`px-3.5 py-2.5 rounded-xl border text-xs flex items-center justify-between gap-2 shadow-sm ${
              toast.tone === 'success'
                ? 'bg-emerald-950/60 border-emerald-500/40 text-emerald-200'
                : 'bg-indigo-950/60 border-indigo-500/40 text-indigo-200'
            }`}
          >
            <div className="flex items-center space-x-2">
              {toast.tone === 'success' ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              ) : (
                <Info className="w-4 h-4 text-indigo-400 shrink-0" />
              )}
              <span>{toast.message}</span>
            </div>
            <button onClick={() => setToast(null)} className="text-slate-400 hover:text-white">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Main View Area (padded at bottom for MobileBottomNav) */}
      <main className="flex-1 max-w-4xl w-full mx-auto px-3 sm:px-6 py-4">
        {activeTab === 'dashboard' && (
          <Dashboard
            destinations={destinations}
            users={users}
            devices={devices}
            photos={photos}
            logs={logs}
            schedule={schedule}
            activeUserId={activeUserId}
            activeDeviceId={activeDeviceId}
            interruptedSync={interruptedSync}
            onSyncDestination={(dest) => triggerSync([dest])}
            onResumeInterrupted={() => handleResumeInterrupted()}
            onDiscardInterrupted={handleDiscardInterrupted}
            onToggleTravelMode={handleToggleTravelMode}
            onToggleUsb={handleToggleUsb}
            onSimulateNewUsb={handleSimulateNewUsb}
            onOpenSettings={() => handleOpenDrawer('destinations')}
            onNavigateTab={setActiveTab}
            isSyncing={isSyncing}
            secondsToNextRun={secondsToNextRun}
          />
        )}

        {activeTab === 'photos' && (
          <PhotoLibraryView
            photos={photos}
            users={users}
            devices={devices}
            activeUserId={activeUserId}
            activeDeviceId={activeDeviceId}
            schedule={schedule}
            onUpdateSchedule={handleUpdateSchedule}
            onPhotosUpdated={(newPhotos) => setPhotos(newPhotos)}
          />
        )}

        {activeTab === 'tree' && (
          <FolderStructureView
            users={users}
            devices={devices}
            photos={photos}
            onOpenAddUser={() => handleOpenDrawer('account')}
            onOpenAddDevice={() => handleOpenDrawer('account')}
          />
        )}

        {activeTab === 'scheduler' && (
          <SchedulerSettings
            schedule={schedule}
            onUpdateSchedule={handleUpdateSchedule}
            secondsToNextRun={secondsToNextRun}
            onForceRun={() => triggerSync(schedule.selectedDestinations || ['usb', 'cloud', 'nas', 'ftp'])}
            isSyncing={isSyncing}
          />
        )}

        {activeTab === 'logs' && (
          <ActivityLogView
            logs={logs}
            onLogsCleared={() => setLogs([])}
          />
        )}
      </main>

      {/* Slide-out Drawer: Accounts, devices and destinations settings */}
      <SettingsDrawer
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        users={users}
        devices={devices}
        destinations={destinations}
        schedule={schedule}
        activeUserId={activeUserId}
        onSelectUser={handleSelectUser}
        onAddUser={handleAddUser}
        onAddDevice={handleAddDevice}
        onUpdateDestination={handleUpdateDestination}
        onUpdateSchedule={handleUpdateSchedule}
        onForgetUsbVault={handleForgetUsbVault}
        initialTab={drawerInitialTab}
      />

      {/* USB-C Association Wizard Modal */}
      <UsbAssociationModal
        candidate={pendingUsbCandidate}
        activeUser={activeUser}
        activeDevice={activeDevice}
        onConfirmAssociate={handleConfirmAssociate}
        onDismiss={() => setPendingUsbCandidate(null)}
      />

      {/* Sync Progress Modal */}
      <SyncProgressModal
        isOpen={syncModalOpen}
        onClose={() => setSyncModalOpen(false)}
        targetDestinations={targetDestinations}
        queuedDestinations={queuedDestinations}
        pendingPhotos={pendingPhotosForSync}
        activeUser={activeUser}
        devices={devices}
        resumingFrom={resumingFrom}
        onComplete={handleSyncComplete}
        onInterrupt={handleSyncInterrupt}
      />

      {/* Native Mobile Bottom Navigation Bar */}
      <MobileBottomNav
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenDrawer={handleOpenDrawer}
        unbackedCount={unbackedPhotos.length}
        usbMounted={isUsbMounted}
      />
    </div>
  );
}
