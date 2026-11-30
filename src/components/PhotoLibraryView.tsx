import React, { useState } from 'react';
import {
  MobilePhotoSource,
  PhotoItem,
  ScheduleConfig,
  UserDevice,
  UserProfile,
} from '../types/backup';
import {
  UploadCloud,
  Smartphone,
  Tablet,
  X,
  ShieldAlert,
  Check,
  Filter,
} from 'lucide-react';
import { BackupService } from '../services/backupEngine';

interface PhotoLibraryViewProps {
  photos: PhotoItem[];
  users: UserProfile[];
  devices: UserDevice[];
  activeUserId: string;
  activeDeviceId: string;
  schedule: ScheduleConfig;
  onUpdateSchedule: (updated: ScheduleConfig) => void;
  onPhotosUpdated: (photos: PhotoItem[]) => void;
}

const ALL_SOURCES: { id: MobilePhotoSource; label: string }[] = [
  { id: 'Pellicule', label: 'Pellicule' },
  { id: 'Favoris', label: 'Favoris' },
  { id: 'Captures', label: 'Captures d’écran' },
  { id: 'WhatsApp', label: 'WhatsApp' },
  { id: 'Téléchargements', label: 'Téléchargements' },
];

export const PhotoLibraryView: React.FC<PhotoLibraryViewProps> = ({
  photos,
  users,
  devices,
  activeUserId,
  activeDeviceId,
  schedule,
  onUpdateSchedule,
  onPhotosUpdated,
}) => {
  const [selectedAlbum, setSelectedAlbum] = useState<string>('all');
  const [selectedPhoto, setSelectedPhoto] = useState<PhotoItem | null>(null);
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const [showSourceRules, setShowSourceRules] = useState<boolean>(false);

  const activeUser = users.find((u) => u.id === activeUserId) || users[0];
  const userDevices = devices.filter((d) => d.userId === activeUserId);
  const activeDevice = userDevices.find((d) => d.id === activeDeviceId) || userDevices[0] || devices[0];

  const includedSources = schedule.includedSources || ['Pellicule', 'Favoris'];

  // Filter photos for active user and active device
  const devicePhotos = photos.filter(
    (p) => p.userId === activeUserId && p.deviceId === activeDevice.id
  );

  const filteredPhotos = devicePhotos.filter((p) => {
    if (selectedAlbum === 'pending') {
      const isIncluded = includedSources.includes(p.album);
      return isIncluded && (!p.backedUpTo.usb || !p.backedUpTo.cloud || !p.backedUpTo.nas || !p.backedUpTo.ftp);
    }
    if (selectedAlbum === 'all') return true;
    return p.album === selectedAlbum;
  });

  const toggleSourceInclusion = (source: MobilePhotoSource) => {
    const exists = includedSources.includes(source);
    let updated: MobilePhotoSource[];
    if (exists) {
      if (includedSources.length === 1) return; // keep at least one
      updated = includedSources.filter((s) => s !== source);
    } else {
      updated = [...includedSources, source];
    }
    onUpdateSchedule({ ...schedule, includedSources: updated });
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setIsUploading(true);
    const newItems: PhotoItem[] = [];
    const targetAlbum: MobilePhotoSource =
      selectedAlbum !== 'all' && selectedAlbum !== 'pending'
        ? (selectedAlbum as MobilePhotoSource)
        : 'Pellicule';

    Array.from(files).forEach((file, index) => {
      const ext = file.name.split('.').pop()?.toUpperCase() || 'JPEG';
      const format = (['HEIC', 'RAW', 'PNG', 'MP4'].includes(ext) ? ext : 'JPEG') as PhotoItem['format'];
      const fakeUrl = URL.createObjectURL(file);
      const sizeMb = Number((file.size / (1024 * 1024)).toFixed(1)) || 3.8;

      newItems.push({
        id: 'photo-mobile-' + Date.now() + '-' + index,
        userId: activeUserId,
        deviceId: activeDevice.id,
        fileName: file.name,
        fileSizeMb: sizeMb,
        captureDate: new Date().toISOString(),
        format,
        width: 4032,
        height: 3024,
        resolution: '12 MP • 4032×3024',
        previewUrl: fakeUrl,
        location: 'Prise de vue mobile',
        cameraInfo: `${activeDevice.name} • ${targetAlbum}`,
        checksum: 'sha256:' + Math.random().toString(36).substring(2, 12),
        album: targetAlbum,
        backedUpTo: {
          usb: false,
          cloud: false,
          nas: false,
          ftp: false,
        },
      });
    });

    const updated = [...newItems, ...photos];
    onPhotosUpdated(updated);
    BackupService.savePhotos(updated);

    BackupService.addLog({
      destination: 'usb',
      userName: activeUser.name,
      deviceName: activeDevice.name,
      action: 'file_copied',
      message: `${newItems.length} photo(s) ajoutée(s) dans ${targetAlbum}`,
      status: 'info',
    });

    setTimeout(() => {
      setIsUploading(false);
    }, 400);
  };

  return (
    <div className="space-y-4 pb-20">
      {/* Top Banner */}
      <div className="bg-slate-900/90 rounded-2xl border border-slate-800 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center text-sky-400">
            {activeDevice.type === 'tablet' ? <Tablet className="w-5 h-5" /> : <Smartphone className="w-5 h-5" />}
          </div>
          <div>
            <h2 className="text-sm font-bold text-white">
              Photos de {activeDevice.name}
            </h2>
            <p className="text-xs text-slate-400">
              {includedSources.length} source(s) sauvegardée(s) automatiquement
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => setShowSourceRules(!showSourceRules)}
            className={`flex items-center space-x-1.5 px-3 py-2 rounded-xl text-xs font-medium border transition ${
              showSourceRules
                ? 'bg-indigo-600/20 border-indigo-500/50 text-indigo-300'
                : 'bg-slate-800 border-slate-700 text-slate-300 hover:text-white'
            }`}
          >
            <Filter className="w-3.5 h-3.5" />
            <span>Trier sources</span>
          </button>

          <label className="flex items-center justify-center space-x-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white cursor-pointer transition shadow-sm">
            <UploadCloud className="w-4 h-4" />
            <span>{isUploading ? 'Import...' : 'Importer'}</span>
            <input
              type="file"
              multiple
              accept="image/*,video/*"
              onChange={handleFileUpload}
              className="hidden"
            />
          </label>
        </div>
      </div>

      {/* Tri par source mobile panel */}
      {showSourceRules && (
        <div className="bg-slate-900/95 rounded-2xl border border-indigo-500/30 p-4 space-y-3 shadow-md animate-fade-in">
          <div>
            <h3 className="text-xs font-bold text-white">
              Sources mobiles incluses dans la sauvegarde
            </h3>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Décochez les dossiers secondaires (captures d’écran, WhatsApp…) pour préserver l’espace de votre clé USB-C.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {ALL_SOURCES.map((src) => {
              const isChecked = includedSources.includes(src.id);
              const count = devicePhotos.filter((p) => p.album === src.id).length;

              return (
                <button
                  key={src.id}
                  onClick={() => toggleSourceInclusion(src.id)}
                  className={`p-2.5 rounded-xl border flex items-center justify-between text-xs transition text-left ${
                    isChecked
                      ? 'bg-emerald-950/25 border-emerald-500/40 text-white'
                      : 'bg-slate-950/60 border-slate-800 text-slate-400'
                  }`}
                >
                  <div className="flex items-center space-x-2.5">
                    <div
                      className={`w-4 h-4 rounded flex items-center justify-center border ${
                        isChecked
                          ? 'bg-emerald-500 border-emerald-500 text-slate-950'
                          : 'border-slate-600 bg-slate-900'
                      }`}
                    >
                      {isChecked && <Check className="w-3 h-3 stroke-[3]" />}
                    </div>
                    <span className="font-medium">{src.label}</span>
                  </div>
                  <span className="text-[11px] text-slate-500">{count}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Mobile Album Tabs */}
      <div className="flex space-x-1.5 overflow-x-auto pb-1 text-xs scrollbar-none">
        <button
          onClick={() => setSelectedAlbum('all')}
          className={`px-3 py-1.5 rounded-xl font-medium whitespace-nowrap transition ${
            selectedAlbum === 'all'
              ? 'bg-slate-800 text-white border border-slate-700'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Toutes ({devicePhotos.length})
        </button>
        <button
          onClick={() => setSelectedAlbum('pending')}
          className={`px-3 py-1.5 rounded-xl font-medium whitespace-nowrap transition flex items-center space-x-1 ${
            selectedAlbum === 'pending'
              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <ShieldAlert className="w-3.5 h-3.5" />
          <span>À sauvegarder</span>
        </button>
        {ALL_SOURCES.map((src) => {
          const count = devicePhotos.filter((p) => p.album === src.id).length;
          if (count === 0) return null;
          return (
            <button
              key={src.id}
              onClick={() => setSelectedAlbum(src.id)}
              className={`px-3 py-1.5 rounded-xl font-medium whitespace-nowrap transition ${
                selectedAlbum === src.id
                  ? 'bg-slate-800 text-white border border-slate-700'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {src.id} ({count})
            </button>
          );
        })}
      </div>

      {/* Touch-Friendly Photos Grid */}
      {filteredPhotos.length === 0 ? (
        <div className="p-8 text-center bg-slate-900/60 rounded-2xl border border-slate-800 text-slate-400 text-xs space-y-2">
          <p>Aucune photo dans cette sélection.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5 sm:gap-3">
          {filteredPhotos.map((photo) => {
            const isSourceIncluded = includedSources.includes(photo.album);

            return (
              <div
                key={photo.id}
                onClick={() => setSelectedPhoto(photo)}
                className={`group relative aspect-square rounded-xl overflow-hidden bg-slate-950 border border-slate-800/80 cursor-pointer shadow-sm active:scale-98 transition ${
                  !isSourceIncluded ? 'opacity-70' : ''
                }`}
              >
                <img
                  src={photo.previewUrl}
                  alt={photo.fileName}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                  loading="lazy"
                />

                {/* Top badges */}
                <div className="absolute top-1.5 left-1.5 flex items-center space-x-1">
                  <span className="px-1.5 py-0.2 rounded text-[9px] font-bold bg-black/60 text-white backdrop-blur-sm">
                    {photo.album}
                  </span>
                </div>

                <div className="absolute top-1.5 right-1.5">
                  {!isSourceIncluded ? (
                    <span className="px-1.5 py-0.2 rounded-full text-[9px] font-bold bg-slate-700 text-slate-200 shadow">
                      Exclue
                    </span>
                  ) : photo.backedUpTo.usb ? (
                    <span className="px-1.5 py-0.2 rounded-full text-[9px] font-bold bg-emerald-500 text-slate-950 shadow">
                      USB-C ✓
                    </span>
                  ) : (
                    <span className="px-1.5 py-0.2 rounded-full text-[9px] font-bold bg-amber-400 text-slate-950 shadow">
                      À sauver
                    </span>
                  )}
                </div>

                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-2 pt-4">
                  <p className="text-[11px] text-white font-medium truncate">
                    {photo.fileName}
                  </p>
                  <p className="text-[9px] text-slate-300">
                    {photo.fileSizeMb} Mo • {new Date(photo.captureDate).toLocaleDateString('fr-FR')}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Mobile Photo Details Modal */}
      {selectedPhoto && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/80 backdrop-blur-md animate-fade-in">
          <div className="bg-slate-900 border-t sm:border border-slate-700 rounded-t-3xl sm:rounded-3xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <span className="font-semibold text-white text-xs truncate max-w-xs">
                {selectedPhoto.fileName}
              </span>
              <button
                onClick={() => setSelectedPhoto(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="aspect-4/3 rounded-xl overflow-hidden bg-black">
              <img
                src={selectedPhoto.previewUrl}
                alt={selectedPhoto.fileName}
                className="w-full h-full object-contain"
              />
            </div>

            <div className="space-y-2 text-xs">
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-1 text-slate-300">
                <p>📁 Source : {selectedPhoto.album}</p>
                <p>📸 Appareil : {selectedPhoto.cameraInfo || activeDevice.name}</p>
                <p>⚖️ Poids : {selectedPhoto.fileSizeMb} Mo</p>
                <p>
                  🔄 Sauvegarde :{' '}
                  {includedSources.includes(selectedPhoto.album)
                    ? 'Incluse dans la synchronisation'
                    : 'Exclue par le tri par source'}
                </p>
              </div>
            </div>

            <button
              onClick={() => setSelectedPhoto(null)}
              className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-xs"
            >
              Fermer
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
