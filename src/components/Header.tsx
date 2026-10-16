import React from 'react';
import { TabType } from '../types';

interface HeaderProps {
  activeTab: TabType;
  isDucking: boolean;
  masterVolume: number;
  onVolumeChange: (vol: number) => void;
  onToggleMute: () => boolean;
  isMuted: boolean;
  onOpenRejiModal: () => void;
  onOpenMiosAuthorityModal?: () => void;
  onOpenModuleMatrixModal?: () => void;
  onOpenAgentInventoryModal?: () => void;
  passportTier?: string;
  hasErrors: boolean;
  activeErrorText?: string | null;
}

const TAB_TITLES: Record<TabType, string> = {
  gorev: 'GÖREV PANELİ & REJİ MASASI',
  gorsel: 'GÖRSEL OLUŞTURUCU (USTA 4 AFİŞ TEZGÂHI)',
  video: 'VİDEO ÜRETİCİSİ (USTA 3 DİKEY KURGU MASASI)',
  radyo: 'MUCİZEFM 7/24 BAĞIMSIZ SANAL RADYO & 41 DOMAİN YAYINI (USTA 5)',
  medya: 'MEDYA MERKEZİ & DİJİTAL VARLIK KÜTÜPHANESİ (USTA 6)',
  reklam: 'ÇOK KANALLI REKLAM & BÜTÇE KAMPANYASI (@mucizework)',
  dj: 'PRO DJ MIXER & CANLI RADYO FREKANSLARI (USTA 2)',
  domain: '41 RESMÎ DOMAİN FEDERASYONU & SAAS GATEWAY',
  ai: 'AI INTELLIGENCE & AHİLİK AKADEMİSİ (USTA 8)',
  eyza: 'EYZA // AKADEMİ VİTRİN & ADLİ KONTROL TEZGÂHI (FAIL-CLOSED)'
};

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  isDucking,
  masterVolume,
  onVolumeChange,
  onToggleMute,
  isMuted,
  onOpenRejiModal,
  onOpenMiosAuthorityModal,
  onOpenModuleMatrixModal,
  onOpenAgentInventoryModal,
  passportTier,
  hasErrors,
  activeErrorText
}) => {
  return (
    <header className="bg-white border-b border-slate-200/90 px-6 py-3.5 sticky top-0 z-30 shadow-sm flex flex-wrap items-center justify-between gap-4">
      <div className="flex items-center space-x-2 text-xs">
        <span className="font-semibold text-slate-400">Konsol</span>
        <span className="text-slate-300">/</span>
        <span className="font-extrabold text-amber-700 uppercase tracking-wide">
          {TAB_TITLES[activeTab] || 'MUCİZ-E-Y-Z-A'}
        </span>
      </div>

      <div className="flex items-center space-x-3">
        {/* Canlı Reji Operatörü Butonu */}
        <button
          onClick={onOpenRejiModal}
          className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white font-extrabold text-xs shadow-sm flex items-center space-x-1.5 transition active:scale-95"
          title="Canlı Reji Operatörü ile Sesli/Metin Bağlantı Aç"
        >
          <span>🎙️</span>
          <span>Canlı Reji Operatörü (Usta 1)</span>
        </button>

        {/* Master Volume Kontrolü */}
        <div className="flex items-center space-x-2 bg-slate-50 border border-slate-200 px-3 py-1 rounded-xl text-xs">
          <button
            onClick={onToggleMute}
            className={`text-sm ${isMuted ? 'text-red-500 font-bold' : 'text-slate-600'}`}
            title={isMuted ? 'Sesi Aç' : 'Sesi Kapat'}
          >
            {isMuted ? '🔇' : '🔊'}
          </button>
          <input
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={isMuted ? 0 : masterVolume}
            onChange={(e) => onVolumeChange(parseFloat(e.target.value))}
            className="w-16 accent-amber-500 cursor-pointer h-1.5 bg-slate-200 rounded"
            title={`Ses Seviyesi: %${Math.round((isMuted ? 0 : masterVolume) * 100)}`}
          />
          <span className="font-mono text-[10px] text-slate-500 w-7 text-right">
            %{Math.round((isMuted ? 0 : masterVolume) * 100)}
          </span>
        </div>

        {/* Ducking Göstergesi */}
        {isDucking && (
          <div className="px-2.5 py-1 rounded-xl bg-amber-100 border border-amber-300 text-amber-900 text-[11px] font-bold flex items-center space-x-1 animate-pulse">
            <span>📉</span>
            <span>Ducking: -18dB</span>
          </div>
        )}

        {/* Sistem Saat & Tarih */}
        <div className="flex items-center space-x-1.5 px-3 py-1 rounded-xl bg-slate-100 text-slate-600 text-xs font-mono border border-slate-200">
          <span>📅</span>
          <span>13.10.2026 • 02:16</span>
        </div>

        {/* 72 Ajan Envanteri Butonu */}
        {onOpenAgentInventoryModal && (
          <button
            onClick={onOpenAgentInventoryModal}
            className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-emerald-400 font-extrabold text-xs shadow-sm flex items-center space-x-1.5 border border-slate-700 transition active:scale-95"
            title="72 Ajan Envanteri (8 Usta + 64 Çırak)"
          >
            <span>🤖</span>
            <span>72 Ajan</span>
          </button>
        )}

        {/* 58 Modül Matrisi Butonu */}
        {onOpenModuleMatrixModal && (
          <button
            onClick={onOpenModuleMatrixModal}
            className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-amber-400 font-extrabold text-xs shadow-sm flex items-center space-x-1.5 border border-slate-800 transition active:scale-95"
            title="58 Modülün Çalışma Sözleşmesi & Matrisi"
          >
            <span>🧩</span>
            <span>58 Modül</span>
          </button>
        )}

        {/* MIOS Siper Pasaportu Butonu */}
        {onOpenMiosAuthorityModal && (
          <button
            onClick={onOpenMiosAuthorityModal}
            className="px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 text-emerald-950 font-mono text-xs font-bold flex items-center space-x-1.5 shadow-sm transition active:scale-95"
            title="MIOS Tek Yönetim Otoritesi & Siper Pasaportu"
          >
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span>MIOS // SİPER ({passportTier || 'SOVEREIGN_L3'})</span>
          </button>
        )}

        {/* Merkez 1 Yetki Göstergesi */}
        <div className="px-3 py-1 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-bold hidden sm:flex items-center space-x-1">
          <span>👑</span>
          <span>Merkez 1: <strong className="text-amber-700">EGEMEN</strong></span>
        </div>
      </div>
    </header>
  );
};
