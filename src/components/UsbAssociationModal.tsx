import React from 'react';
import { HardDrive, ShieldCheck, Users, X, CheckCircle2, AlertCircle } from 'lucide-react';
import { PendingUsbCandidate, UserDevice, UserProfile } from '../types/backup';

interface UsbAssociationModalProps {
  candidate: PendingUsbCandidate | null;
  activeUser: UserProfile;
  activeDevice: UserDevice;
  onConfirmAssociate: (startSyncImmediately: boolean) => void;
  onDismiss: () => void;
}

export const UsbAssociationModal: React.FC<UsbAssociationModalProps> = ({
  candidate,
  activeUser,
  activeDevice,
  onConfirmAssociate,
  onDismiss,
}) => {
  if (!candidate) return null;

  const isForeignFamilyKey = candidate.vaultStatus === 'foreign';

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
      <div className="bg-slate-900 border-t sm:border border-slate-700 rounded-t-3xl sm:rounded-3xl max-w-md w-full p-5 sm:p-6 shadow-2xl space-y-5">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div className="flex items-center space-x-3">
            <div
              className={`w-11 h-11 rounded-2xl flex items-center justify-center border ${
                isForeignFamilyKey
                  ? 'bg-indigo-500/20 border-indigo-500/40 text-indigo-400'
                  : 'bg-amber-500/20 border-amber-500/40 text-amber-400'
              }`}
            >
              {isForeignFamilyKey ? <Users className="w-5 h-5" /> : <HardDrive className="w-5 h-5" />}
            </div>
            <div>
              <h3 className="text-base font-bold text-white">
                {isForeignFamilyKey ? 'Clé familiale détectée' : 'Nouvelle clé USB-C détectée'}
              </h3>
              <p className="text-xs text-slate-400">
                {candidate.volumeLabel} • {candidate.capacityGb} Go
              </p>
            </div>
          </div>

          <button
            onClick={onDismiss}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Status explanation */}
        {isForeignFamilyKey ? (
          <div className="p-3.5 rounded-2xl bg-indigo-950/30 border border-indigo-500/30 space-y-2 text-xs text-slate-300">
            <div className="flex items-center space-x-2 text-indigo-300 font-semibold">
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>Clé de sauvegarde déjà initialisée</span>
            </div>
            <p className="leading-relaxed">
              Ce support contient déjà des sauvegardes pour{' '}
              <strong className="text-white">
                {candidate.existingUsers?.join(', ') || 'd’autres utilisateurs'}
              </strong>
              . Voulez-vous y associer votre appareil ({activeDevice.name}) ?
            </p>
            <p className="text-[11px] text-emerald-400">
              Vos photos seront isolées dans votre propre dossier sans toucher aux fichiers existants.
            </p>
          </div>
        ) : (
          <div className="p-3.5 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-2 text-xs text-slate-300">
            <div className="flex items-center space-x-2 text-amber-300 font-semibold">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>Support non encore associé</span>
            </div>
            <p className="leading-relaxed">
              Aucune écriture n'a été effectuée pour ne pas modifier un support personnel ou professionnel par erreur.
            </p>
            <p className="text-[11px] text-slate-400">
              En l'associant, un fichier d'identification discret sera créé sur la clé pour reconnaître automatiquement cet appareil lors des prochains branchements.
            </p>
          </div>
        )}

        {/* Summary details */}
        <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800/80 text-[11px] text-slate-400 space-y-1">
          <div className="flex justify-between">
            <span>Profil associé :</span>
            <span className="text-slate-200 font-medium">{activeUser.name}</span>
          </div>
          <div className="flex justify-between">
            <span>Appareil :</span>
            <span className="text-slate-200 font-medium">{activeDevice.name}</span>
          </div>
          <div className="flex justify-between">
            <span>Espace libre :</span>
            <span className="text-slate-200 font-medium">
              {(candidate.capacityGb - candidate.usedGb).toFixed(1)} Go
            </span>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-2 pt-1">
          <button
            onClick={onDismiss}
            className="sm:flex-1 py-2.5 px-4 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-300 transition"
          >
            Ignorer cette clé
          </button>
          <button
            onClick={() => onConfirmAssociate(true)}
            className="sm:flex-[1.5] py-2.5 px-4 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white shadow-md shadow-emerald-600/20 flex items-center justify-center space-x-1.5 transition"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>
              {isForeignFamilyKey ? 'Associer et sauvegarder' : 'Initialiser et sauvegarder'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
