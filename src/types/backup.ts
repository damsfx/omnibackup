export type DestinationType = 'usb' | 'cloud' | 'nas' | 'ftp';

export type BackupStatus = 'synced' | 'syncing' | 'pending' | 'warning' | 'error' | 'disconnected';

export type MobilePhotoSource = 'Pellicule' | 'Favoris' | 'Captures' | 'WhatsApp' | 'Téléchargements';

export interface UserProfile {
  id: string;
  name: string;
  role: string;
  avatar: string;
  color: string;
  slug: string;
  totalPhotos: number;
  totalSizeMb: number;
}

export interface UserDevice {
  id: string;
  userId: string;
  name: string;
  type: 'smartphone' | 'tablet';
  model: string;
  slug: string;
  iconName: string;
  os: string;
  lastConnected: string;
  autoSyncOnPlug: boolean;
  totalPhotos: number;
  storageMb: number;
  batteryLevel?: number;
  isCharging?: boolean;
}

export interface BackupDestination {
  id: DestinationType;
  name: string;
  description: string;
  icon: string;
  type: DestinationType;
  status: BackupStatus;
  enabled: boolean;
  isMounted: boolean;
  mountPath?: string;
  capacityGb: number;
  usedGb: number;
  lastBackupDate: string | null;
  lastBackupSuccess: boolean;
  lastBackupDurationSeconds?: number;
  syncedFilesCount: number;
  autoSyncOnConnect?: boolean;
  config: {
    // USB-C OTG specific
    volumeLabel?: string;
    fileSystem?: string;
    serialNumber?: string;
    vaultUuid?: string; // Unique cryptographic identifier written in /.omnibackup/vault.json
    manifestPath?: string;
    vaultStatus?: 'authenticated' | 'uninitialized' | 'foreign';
    isUsbC?: boolean;
    supportsWebFs?: boolean;
    // Cloud specific
    cloudProvider?: 'google_photos' | 'google_drive' | 'icloud' | 'onedrive' | 's3';
    cloudBucket?: string;
    cloudAccount?: string;
    // NAS specific
    nasIp?: string;
    nasProtocol?: 'smb' | 'nfs';
    nasSharePath?: string;
    // FTP specific
    ftpHost?: string;
    ftpPort?: number;
    ftpProtocol?: 'ftp' | 'ftps' | 'sftp';
    ftpUser?: string;
  };
}

export interface PhotoItem {
  id: string;
  userId: string;
  deviceId: string;
  fileName: string;
  fileSizeMb: number;
  captureDate: string;
  backupDate?: string;
  format: 'HEIC' | 'JPEG' | 'RAW' | 'PNG' | 'MP4';
  width: number;
  height: number;
  resolution: string;
  previewUrl: string;
  location?: string;
  cameraInfo?: string;
  checksum: string;
  album: MobilePhotoSource;
  // Destination backup state
  backedUpTo: {
    usb: boolean;
    cloud: boolean;
    nas: boolean;
    ftp: boolean;
  };
}

export interface ScheduleConfig {
  enabled: boolean;
  intervalMinutes: number;
  scheduleType: 'interval' | 'daily' | 'on_connect';
  preferredTimeOfDay?: string;
  wifiOnly: boolean;
  onlyWhenCharging: boolean;
  minimumBatteryLevel: number;
  autoSyncOnUsbPlug: boolean;
  verifyChecksums: boolean;
  notifyOnCompletion: boolean;
  selectedDestinations: DestinationType[];
  // New features: Source filtering & Travel Mode / Wi-Fi Queue
  includedSources: MobilePhotoSource[];
  travelMode: boolean; // True = away from home / no Wi-Fi -> queue Cloud/NAS/FTP
  lastScheduledRun?: string;
  nextScheduledRun?: string;
}

export interface InterruptedSyncState {
  id: string;
  interruptedAt: string;
  reason: 'usb_unplugged' | 'user_paused' | 'network_lost';
  targetDestinations: DestinationType[];
  completedPhotoIds: string[];
  remainingPhotoIds: string[];
  currentPhotoId?: string;
  currentPhotoName?: string;
  currentPhotoPercent: number;
  totalCount: number;
}

export interface PendingUsbCandidate {
  volumeLabel: string;
  capacityGb: number;
  usedGb: number;
  serialNumber: string;
  vaultStatus: 'uninitialized' | 'foreign';
  existingUsers?: string[];
  vaultUuid?: string;
}

export interface BackupLogEntry {
  id: string;
  timestamp: string;
  destination: DestinationType;
  userName: string;
  deviceName: string;
  action: 'sync_start' | 'file_copied' | 'file_skipped' | 'sync_complete' | 'drive_connected' | 'drive_disconnected' | 'error';
  message: string;
  details?: string;
  status: 'info' | 'success' | 'warning' | 'error';
  bytesTransferredMb?: number;
  durationMs?: number;
}
