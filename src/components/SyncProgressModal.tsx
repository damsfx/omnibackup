import React, { useEffect, useRef, useState } from 'react';
import {
  RefreshCw,
  CheckCircle2,
  ShieldCheck,
  PauseCircle,
  WifiOff,
  Play,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import {
  DestinationType,
  InterruptedSyncState,
  PhotoItem,
  UserDevice,
  UserProfile,
} from '../types/backup';

interface SyncProgressModalProps {
  isOpen: boolean;
  onClose: () => void;
  targetDestinations: DestinationType[];
  queuedDestinations?: DestinationType[];
  pendingPhotos: PhotoItem[];
  activeUser: UserProfile;
  devices: UserDevice[];
  resumingFrom?: InterruptedSyncState | null;
  onComplete: (completedPhotoIds: string[]) => void;
  onInterrupt: (checkpoint: InterruptedSyncState) => void;
}

export const SyncProgressModal: React.FC<SyncProgressModalProps> = ({
  isOpen,
  onClose,
  targetDestinations,
  queuedDestinations = [],
  pendingPhotos,
  activeUser,
  devices,
  resumingFrom,
  onComplete,
  onInterrupt,
}) => {
  const [currentFileIndex, setCurrentFileIndex] = useState<number>(0);
  const [filePercent, setFilePercent] = useState<number>(0);
  const [currentSpeed, setCurrentSpeed] = useState<number>(138.4);
  const [isFinished, setIsFinished] = useState<boolean>(false);
  const [completedIds, setCompletedIds] = useState<string[]>([]);

  const stateRef = useRef({
    fileIdx: 0,
    pct: 0,
    doneIds: [] as string[],
  });

  useEffect(() => {
    if (!isOpen) {
      setCurrentFileIndex(0);
      setFilePercent(0);
      setIsFinished(false);
      setCompletedIds([]);
      stateRef.current = { fileIdx: 0, pct: 0, doneIds: [] };
      return;
    }

    if (pendingPhotos.length === 0) {
      setIsFinished(true);
      onComplete([]);
      return;
    }

    // Initialize from resume checkpoint if available
    const initialDone = resumingFrom?.completedPhotoIds ?? [];
    const startPct = resumingFrom?.currentPhotoPercent ?? 0;

    stateRef.current = {
      fileIdx: 0,
      pct: startPct,
      doneIds: [...initialDone],
    };
    setCurrentFileIndex(0);
    setFilePercent(startPct);
    setCompletedIds([...initialDone]);
    setIsFinished(false);

    const interval = setInterval(() => {
      const ref = stateRef.current;
      const currentPhoto = pendingPhotos[ref.fileIdx];
      if (!currentPhoto) {
        clearInterval(interval);
        setIsFinished(true);
        return;
      }

      // Larger files (like 4K MP4) advance slightly slower so user can observe/test interruption
      const increment = currentPhoto.fileSizeMb > 20 ? 12 : 25;
      const nextPct = Math.min(ref.pct + increment, 100);
      ref.pct = nextPct;
      setFilePercent(nextPct);
      setCurrentSpeed(+(95 + Math.random() * 55).toFixed(1));

      if (nextPct >= 100) {
        if (!ref.doneIds.includes(currentPhoto.id)) {
          ref.doneIds = [...ref.doneIds, currentPhoto.id];
          setCompletedIds(ref.doneIds);
        }

        if (ref.fileIdx + 1 >= pendingPhotos.length) {
          clearInterval(interval);
          setIsFinished(true);
          try {
            confetti({
              particleCount: 55,
              spread: 65,
              origin: { y: 0.6 },
            });
          } catch {
            // ignore
          }
          onComplete(ref.doneIds);
        } else {
          ref.fileIdx += 1;
          ref.pct = 0;
          setCurrentFileIndex(ref.fileIdx);
          setFilePercent(0);
        }
      }
    }, 240);

    return () => clearInterval(interval);
  }, [isOpen, pendingPhotos, targetDestinations, resumingFrom]);

  if (!isOpen) return null;

  const totalCount = resumingFrom ? resumingFrom.totalCount : pendingPhotos.length;
  const completedTotalCount = completedIds.length;
  const overallPercent =
    totalCount > 0
      ? Math.min(
          100,
          Math.round(
            ((completedTotalCount + (isFinished ? 0 : filePercent / 100)) / totalCount) * 100
          )
        )
      : 100;

  const currentPhoto = pendingPhotos[currentFileIndex] || pendingPhotos[0];
  const currentDevice = devices.find((d) => d.id === currentPhoto?.deviceId) || devices[0];

  const handleSimulateInterruption = () => {
    const ref = stateRef.current;
    const activePhoto = pendingPhotos[ref.fileIdx];
    const remainingIds = pendingPhotos.slice(ref.fileIdx).map((p) => p.id);

    const checkpoint: InterruptedSyncState = {
      id: 'chk-' + Date.now(),
      interruptedAt: new Date().toISOString(),
      reason: targetDestinations.includes('usb') ? 'usb_unplugged' : 'user_paused',
      targetDestinations,
      completedPhotoIds: ref.doneIds,
      remainingPhotoIds: remainingIds,
      currentPhotoId: activePhoto?.id,
      currentPhotoName: activePhoto?.fileName,
      currentPhotoPercent: ref.pct,
      totalCount,
    };

    onInterrupt(checkpoint);
  };

  const totalBytesCopied = pendingPhotos
    .filter((p) => completedIds.includes(p.id))
    .reduce((acc, p) => acc + p.fileSizeMb, 0);

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/80 backdrop-blur-md animate-fade-in">
      <div className="bg-slate-900 border-t sm:border border-slate-700/80 rounded-t-3xl sm:rounded-3xl max-w-md w-full p-5 sm:p-6 shadow-2xl space-y-5">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center space-x-3">
            <div
              className={`p-2.5 rounded-xl ${
                isFinished ? 'bg-emerald-500/20 text-emerald-400' : 'bg-indigo-500/20 text-indigo-400'
              }`}
            >
              {isFinished ? (
                <CheckCircle2 className="w-6 h-6" />
              ) : (
                <RefreshCw className="w-6 h-6 animate-spin" />
              )}
            </div>
            <div>
              <h3 className="text-base font-bold text-white">
                {isFinished
                  ? 'Sauvegarde terminée'
                  : resumingFrom
                  ? 'Reprise de la sauvegarde...'
                  : 'Sauvegarde en cours...'}
              </h3>
              <p className="text-xs text-slate-400">
                {isFinished
                  ? `${completedTotalCount} fichier(s) protégé(s)`
                  : `Vers ${targetDestinations.map((d) => d.toUpperCase()).join(', ')}`}
              </p>
            </div>
          </div>

          <span className="font-mono text-sm font-bold text-indigo-400 bg-slate-950 px-3 py-1 rounded-xl border border-slate-800">
            {isFinished ? 100 : overallPercent}%
          </span>
        </div>

        {/* Overall Progress Bar */}
        <div className="space-y-1.5">
          <div className="w-full h-2.5 rounded-full bg-slate-950 p-0.5 border border-slate-800 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-200 ${
                isFinished
                  ? 'bg-emerald-500'
                  : 'bg-gradient-to-r from-blue-600 via-indigo-500 to-cyan-400'
              }`}
              style={{ width: `${isFinished ? 100 : overallPercent}%` }}
            />
          </div>
          <div className="flex justify-between items-center text-[11px] text-slate-400">
            <span>
              {isFinished
                ? `${completedTotalCount} sur ${totalCount} terminé(s)`
                : `Fichier ${Math.min(completedTotalCount + 1, totalCount)} sur ${totalCount}`}
            </span>
            <span>{isFinished ? 'Intégrité vérifiée' : `${currentSpeed} Mo/s`}</span>
          </div>
        </div>

        {/* Active File & Per-File Checkpoint Bar */}
        {!isFinished && currentPhoto ? (
          <div className="p-3.5 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-2.5">
            <div className="flex items-center space-x-3">
              <img
                src={currentPhoto.previewUrl}
                alt={currentPhoto.fileName}
                className="w-11 h-11 rounded-lg object-cover border border-slate-800 shrink-0"
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-200 truncate">
                    {currentPhoto.fileName}
                  </span>
                  <span className="text-[11px] font-mono text-indigo-400 shrink-0">
                    {filePercent}%
                  </span>
                </div>
                <span className="text-[11px] text-slate-400 block">
                  {currentPhoto.fileSizeMb} Mo • {currentDevice?.name}
                </span>
              </div>
            </div>

            <div className="w-full h-1.5 rounded-full bg-slate-900 overflow-hidden">
              <div
                className="h-full bg-indigo-500 rounded-full transition-all duration-150"
                style={{ width: `${filePercent}%` }}
              />
            </div>

            {resumingFrom && currentFileIndex === 0 && (
              <div className="flex items-center space-x-1.5 text-[11px] text-emerald-400">
                <Play className="w-3 h-3 shrink-0" />
                <span>Reprise automatique au point d’interruption ({resumingFrom.currentPhotoPercent}%)</span>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-2.5">
            <div className="p-4 rounded-2xl bg-emerald-950/20 border border-emerald-500/30 text-emerald-300 space-y-1.5 text-xs">
              <div className="flex items-center space-x-2 font-semibold text-emerald-400">
                <ShieldCheck className="w-4 h-4" />
                <span>Copie sécurisée dans le dossier de {activeUser.name}</span>
              </div>
              <p className="text-[11px] text-slate-400">
                Volume transféré : {totalBytesCopied.toFixed(1)} Mo
              </p>
            </div>

            {queuedDestinations.length > 0 && (
              <div className="p-3 rounded-xl bg-amber-950/20 border border-amber-500/30 text-amber-300 text-xs flex items-start space-x-2">
                <WifiOff className="w-4 h-4 shrink-0 mt-0.5 text-amber-400" />
                <div>
                  <span className="font-semibold block">Mode Voyage actif — File d’attente Wi-Fi</span>
                  <span className="text-[11px] text-amber-200/80">
                    Les sauvegardes vers {queuedDestinations.map((d) => d.toUpperCase()).join(', ')} partiront automatiquement au retour sur le Wi-Fi.
                  </span>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Footer Actions */}
        <div className="flex items-center justify-between gap-2 pt-1">
          {isFinished ? (
            <button
              onClick={onClose}
              className="w-full py-2.5 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white shadow-md transition"
            >
              Terminer
            </button>
          ) : (
            <>
              <button
                onClick={handleSimulateInterruption}
                className="flex items-center space-x-1.5 px-3.5 py-2.5 rounded-xl text-xs font-medium bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border border-amber-500/30 transition"
                title="Simuler une coupure ou un débranchement pour tester la reprise"
              >
                <PauseCircle className="w-4 h-4" />
                <span>Interrompre / Coupure</span>
              </button>

              <button
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl text-xs font-medium text-slate-400 hover:text-white transition"
              >
                Masquer
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
