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
import {
  INITIAL_DESTINATIONS,
  INITIAL_DEVICES,
  INITIAL_LOGS,
  INITIAL_PHOTOS,
  INITIAL_SCHEDULE,
  INITIAL_USERS,
} from '../data/initialData';

const STORAGE_KEYS = {
  USERS: 'omnibackup_users_v1',
  DEVICES: 'omnibackup_devices_v1',
  DESTINATIONS: 'omnibackup_destinations_v1',
  PHOTOS: 'omnibackup_photos_v2',
  SCHEDULE: 'omnibackup_schedule_v2',
  LOGS: 'omnibackup_logs_v1',
  ACTIVE_USER_ID: 'omnibackup_active_user_id_v1',
  KNOWN_VAULTS: 'omnibackup_known_vaults_v1',
  INTERRUPTED_SYNC: 'omnibackup_interrupted_sync_v1',
};

export class BackupService {
  public static getUsers(): UserProfile[] {
    const raw = localStorage.getItem(STORAGE_KEYS.USERS);
    if (!raw) {
      localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(INITIAL_USERS));
      return INITIAL_USERS;
    }
    try {
      return JSON.parse(raw);
    } catch {
      return INITIAL_USERS;
    }
  }

  public static saveUsers(users: UserProfile[]) {
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
  }

  public static getDevices(): UserDevice[] {
    const raw = localStorage.getItem(STORAGE_KEYS.DEVICES);
    if (!raw) {
      localStorage.setItem(STORAGE_KEYS.DEVICES, JSON.stringify(INITIAL_DEVICES));
      return INITIAL_DEVICES;
    }
    try {
      return JSON.parse(raw);
    } catch {
      return INITIAL_DEVICES;
    }
  }

  public static saveDevices(devices: UserDevice[]) {
    localStorage.setItem(STORAGE_KEYS.DEVICES, JSON.stringify(devices));
  }

  public static getDestinations(): BackupDestination[] {
    const raw = localStorage.getItem(STORAGE_KEYS.DESTINATIONS);
    if (!raw) {
      localStorage.setItem(STORAGE_KEYS.DESTINATIONS, JSON.stringify(INITIAL_DESTINATIONS));
      return INITIAL_DESTINATIONS;
    }
    try {
      return JSON.parse(raw);
    } catch {
      return INITIAL_DESTINATIONS;
    }
  }

  public static saveDestinations(destinations: BackupDestination[]) {
    localStorage.setItem(STORAGE_KEYS.DESTINATIONS, JSON.stringify(destinations));
  }

  public static getPhotos(): PhotoItem[] {
    const raw = localStorage.getItem(STORAGE_KEYS.PHOTOS);
    if (!raw) {
      localStorage.setItem(STORAGE_KEYS.PHOTOS, JSON.stringify(INITIAL_PHOTOS));
      return INITIAL_PHOTOS;
    }
    try {
      const parsed: PhotoItem[] = JSON.parse(raw);
      return parsed.map((p) => ({
        ...p,
        album: p.album || 'Pellicule',
      }));
    } catch {
      return INITIAL_PHOTOS;
    }
  }

  public static savePhotos(photos: PhotoItem[]) {
    localStorage.setItem(STORAGE_KEYS.PHOTOS, JSON.stringify(photos));
  }

  public static getSchedule(): ScheduleConfig {
    const raw = localStorage.getItem(STORAGE_KEYS.SCHEDULE);
    if (!raw) {
      localStorage.setItem(STORAGE_KEYS.SCHEDULE, JSON.stringify(INITIAL_SCHEDULE));
      return INITIAL_SCHEDULE;
    }
    try {
      return {
        ...INITIAL_SCHEDULE,
        ...JSON.parse(raw),
      };
    } catch {
      return INITIAL_SCHEDULE;
    }
  }

  public static saveSchedule(schedule: ScheduleConfig) {
    localStorage.setItem(STORAGE_KEYS.SCHEDULE, JSON.stringify(schedule));
  }

  public static getLogs(): BackupLogEntry[] {
    const raw = localStorage.getItem(STORAGE_KEYS.LOGS);
    if (!raw) {
      localStorage.setItem(STORAGE_KEYS.LOGS, JSON.stringify(INITIAL_LOGS));
      return INITIAL_LOGS;
    }
    try {
      return JSON.parse(raw);
    } catch {
      return INITIAL_LOGS;
    }
  }

  public static addLog(entry: Omit<BackupLogEntry, 'id' | 'timestamp'>) {
    const logs = this.getLogs();
    const newLog: BackupLogEntry = {
      ...entry,
      id: 'log-' + Date.now() + '-' + Math.random().toString(36).substring(2, 6),
      timestamp: new Date().toISOString(),
    };
    const updated = [newLog, ...logs].slice(0, 100);
    localStorage.setItem(STORAGE_KEYS.LOGS, JSON.stringify(updated));
    return newLog;
  }

  public static clearLogs() {
    localStorage.setItem(STORAGE_KEYS.LOGS, JSON.stringify([]));
  }

  public static getActiveUserId(): string {
    return localStorage.getItem(STORAGE_KEYS.ACTIVE_USER_ID) || 'user-thomas';
  }

  public static setActiveUserId(userId: string) {
    localStorage.setItem(STORAGE_KEYS.ACTIVE_USER_ID, userId);
  }

  // Known associated USB-C vaults
  public static getKnownVaults(): string[] {
    const raw = localStorage.getItem(STORAGE_KEYS.KNOWN_VAULTS);
    if (!raw) {
      const defaults = ['vault-9b1e-4c7b-8d2f-92a'];
      localStorage.setItem(STORAGE_KEYS.KNOWN_VAULTS, JSON.stringify(defaults));
      return defaults;
    }
    try {
      return JSON.parse(raw);
    } catch {
      return ['vault-9b1e-4c7b-8d2f-92a'];
    }
  }

  public static addKnownVault(uuid: string) {
    const current = this.getKnownVaults();
    if (!current.includes(uuid)) {
      const updated = [...current, uuid];
      localStorage.setItem(STORAGE_KEYS.KNOWN_VAULTS, JSON.stringify(updated));
    }
  }

  public static removeKnownVault(uuid: string) {
    const updated = this.getKnownVaults().filter((v) => v !== uuid);
    localStorage.setItem(STORAGE_KEYS.KNOWN_VAULTS, JSON.stringify(updated));
  }

  // Interrupted sync checkpoint persistence (Reprise sur coupure)
  public static getInterruptedSync(): InterruptedSyncState | null {
    const raw = localStorage.getItem(STORAGE_KEYS.INTERRUPTED_SYNC);
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch {
      return null;
    }
  }

  public static saveInterruptedSync(state: InterruptedSyncState | null) {
    if (!state) {
      localStorage.removeItem(STORAGE_KEYS.INTERRUPTED_SYNC);
    } else {
      localStorage.setItem(STORAGE_KEYS.INTERRUPTED_SYNC, JSON.stringify(state));
    }
  }

  // Generate deterministic isolated destination path for any file
  public static getIsolatedPath(
    destinationType: DestinationType,
    user: UserProfile,
    device: UserDevice,
    photo: PhotoItem,
    mountPath = '/stockage/SANDISK_USBC_512G'
  ): string {
    const dateObj = new Date(photo.captureDate || Date.now());
    const yearMonth = `${dateObj.getFullYear()}-${String(dateObj.getMonth() + 1).padStart(2, '0')}`;

    switch (destinationType) {
      case 'usb':
        return `${mountPath}/Utilisateurs/${user.slug}/${device.slug}/${yearMonth}/${photo.fileName}`;
      case 'cloud':
        return `cloud://photos/${user.slug}/${device.slug}/${yearMonth}/${photo.fileName}`;
      case 'nas':
        return `\\\\NAS-SERVEUR\\Photos\\${user.slug}\\${device.slug}\\${yearMonth}\\${photo.fileName}`;
      case 'ftp':
        return `/var/backup_remote/utilisateurs/${user.slug}/${device.slug}/${yearMonth}/${photo.fileName}`;
    }
  }

  public static async pickRealFolder(): Promise<{ name: string; path: string } | null> {
    if ('showDirectoryPicker' in window) {
      try {
        // @ts-expect-error - Web File System Access API
        const dirHandle = await window.showDirectoryPicker({
          mode: 'readwrite',
        });
        return {
          name: dirHandle.name,
          path: `/Volumes/${dirHandle.name}`,
        };
      } catch (err: unknown) {
        if (err instanceof Error && err.name === 'AbortError') {
          return null;
        }
        console.warn('File System Access API error or permission denied:', err);
      }
    }
    return null;
  }
}
