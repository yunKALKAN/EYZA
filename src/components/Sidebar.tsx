import React from 'react';
import { TabType } from '../types';

interface SidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  activeTab: TabType;
  onSelectTab: (tab: TabType) => void;
  errorSignals: {
    radyo: string | null;
    gorsel: string | null;
    video: string | null;
    guvenlik: string | null;
  };
}

export const Sidebar: React.FC<SidebarProps> = ({
  collapsed,
  onToggleCollapse,
  activeTab,
  onSelectTab,
  errorSignals
}) => {
  const hasAnyError = Boolean(
    errorSignals.radyo || errorSignals.gorsel || errorSignals.video || errorSignals.guvenlik
  );

  return (
    <aside
      className={`bg-white border-r border-slate-200/90 flex flex-col justify-between transition-all duration-300 z-40 sticky top-0 h-screen ${
        collapsed ? 'w-20' : 'w-64'
      }`}
    >
      <div>
        {/* Üst Logo ve Başlık */}
        <div className="p-4 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center space-x-3 overflow-hidden">
            <div className="w-10 h-10 min-w-[40px] rounded-xl bg-gradient-to-br from-amber-500 to-amber-600 flex items-center justify-center text-white font-black text-xl shadow-md border border-amber-400">
              E
            </div>
            {!collapsed && (
              <div className="leading-tight truncate">
                <div className="flex items-center space-x-1.5">
                  <span className="font-extrabold text-sm tracking-tight gold-gradient-title truncate">
                    ✨ EYZA
                  </span>
                  <span className="px-1.5 py-0.2 text-[9px] font-black bg-amber-100 text-amber-900 rounded border border-amber-300">
                    v1.0
                  </span>
                </div>
                <p className="text-[10px] text-slate-400 font-medium truncate">
                  Ahilik Etik Akademi & Reji
                </p>
              </div>
            )}
          </div>
          <button
            onClick={onToggleCollapse}
            title={collapsed ? 'Menüyü Genişlet' : 'Menüyü Daralt'}
            className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition"
          >
            <span className="font-mono text-xs">{collapsed ? '▶' : '◀'}</span>
          </button>
        </div>

        {/* Canlı Egemenlik Durumu */}
        <div className="px-3 pt-3 pb-2 space-y-1">
          <div
            className={`rounded-xl border border-emerald-200 bg-emerald-50/70 p-2 flex items-center text-emerald-800 ${
              collapsed ? 'justify-center' : 'space-x-2'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse min-w-[8px]"></span>
            {!collapsed && (
              <span className="text-[10px] font-bold tracking-tight">
                Canlı & Egemen (0 Dış Telemetri)
              </span>
            )}
          </div>

          {/* Kırmızı İkaz Sinyali Çubuğu */}
          {hasAnyError && (
            <div className="rounded-xl border border-red-300 bg-red-50 p-2 text-red-800 text-[10px] font-bold flex items-center space-x-1.5 error-blink">
              <span className="text-red-600 text-xs">🔴</span>
              {!collapsed && (
                <span className="truncate">
                  ARIZA: {errorSignals.radyo || errorSignals.gorsel || errorSignals.video || errorSignals.guvenlik}
                </span>
              )}
            </div>
          )}
        </div>

        {/* 1. GRUP: REJİ & OPERASYON */}
        <div className="px-3 py-2 space-y-1">
          {!collapsed && (
            <div className="text-[10px] font-extrabold tracking-wider text-slate-400 uppercase px-2 mb-1">
              Reji & Operasyon
            </div>
          )}

          <button
            onClick={() => onSelectTab('gorev')}
            className={`w-full flex items-center rounded-xl p-2.5 text-xs font-bold transition-all ${
              activeTab === 'gorev' ? 'bg-amber-500 text-white shadow-sm' : 'text-slate-700 hover:bg-slate-100'
            } ${collapsed ? 'justify-center' : 'space-x-3'}`}
            title="Görev Paneli"
          >
            <span className="text-base">📋</span>
            {!collapsed && <span>Görev Paneli</span>}
          </button>

          <button
            onClick={() => onSelectTab('gorsel')}
            className={`w-full flex items-center rounded-xl p-2.5 text-xs font-bold transition-all ${
              activeTab === 'gorsel' ? 'bg-amber-500 text-white shadow-sm' : 'text-slate-700 hover:bg-slate-100'
            } ${collapsed ? 'justify-center' : 'space-x-3'}`}
            title="Görsel Oluştur"
          >
            <span className="text-base">🎨</span>
            {!collapsed && (
              <div className="flex items-center justify-between flex-1">
                <span>Görsel Oluştur</span>
                {errorSignals.gorsel && <span className="w-2 h-2 rounded-full bg-red-500 error-blink"></span>}
              </div>
            )}
          </button>

          <button
            onClick={() => onSelectTab('video')}
            className={`w-full flex items-center rounded-xl p-2.5 text-xs font-bold transition-all ${
              activeTab === 'video' ? 'bg-amber-500 text-white shadow-sm' : 'text-slate-700 hover:bg-slate-100'
            } ${collapsed ? 'justify-center' : 'space-x-3'}`}
            title="Video Üreticisi"
          >
            <span className="text-base">🎬</span>
            {!collapsed && (
              <div className="flex items-center justify-between flex-1">
                <span>Video Üreticisi</span>
                {errorSignals.video && <span className="w-2 h-2 rounded-full bg-red-500 error-blink"></span>}
              </div>
            )}
          </button>

          <button
            onClick={() => onSelectTab('radyo')}
            className={`w-full flex items-center rounded-xl p-2.5 text-xs font-bold transition-all ${
              activeTab === 'radyo' ? 'bg-amber-500 text-white shadow-sm' : 'text-slate-700 hover:bg-slate-100'
            } ${collapsed ? 'justify-center' : 'space-x-3'}`}
            title="mucizeFM"
          >
            <span className="text-base">📻</span>
            {!collapsed && (
              <div className="flex items-center justify-between flex-1">
                <span>mucizeFM</span>
                {errorSignals.radyo && <span className="w-2 h-2 rounded-full bg-red-500 error-blink"></span>}
              </div>
            )}
          </button>

          <button
            onClick={() => onSelectTab('medya')}
            className={`w-full flex items-center rounded-xl p-2.5 text-xs font-bold transition-all ${
              activeTab === 'medya' ? 'bg-amber-500 text-white shadow-sm' : 'text-slate-700 hover:bg-slate-100'
            } ${collapsed ? 'justify-center' : 'space-x-3'}`}
            title="Medya Merkezi"
          >
            <span className="text-base">📁</span>
            {!collapsed && <span>Medya Merkezi</span>}
          </button>
        </div>

        {/* 2. GRUP: DAĞITIM & AKADEMİ */}
        <div className="px-3 py-2 space-y-1">
          {!collapsed && (
            <div className="text-[10px] font-extrabold tracking-wider text-slate-400 uppercase px-2 mb-1">
              Dağıtım & Akademi
            </div>
          )}

          <button
            onClick={() => onSelectTab('reklam')}
            className={`w-full flex items-center rounded-xl p-2.5 text-xs font-bold transition-all ${
              activeTab === 'reklam' ? 'bg-amber-500 text-white shadow-sm' : 'text-slate-700 hover:bg-slate-100'
            } ${collapsed ? 'justify-center' : 'space-x-3'}`}
            title="Reklam Yöneticisi"
          >
            <span className="text-base">🎯</span>
            {!collapsed && <span>Reklam Yöneticisi</span>}
          </button>

          <button
            onClick={() => onSelectTab('dj')}
            className={`w-full flex items-center rounded-xl p-2.5 text-xs font-bold transition-all ${
              activeTab === 'dj' ? 'bg-amber-500 text-white shadow-sm' : 'text-slate-700 hover:bg-slate-100'
            } ${collapsed ? 'justify-center' : 'space-x-3'}`}
            title="PRO DJ MIXER"
          >
            <span className="text-base">🎛️</span>
            {!collapsed && (
              <div className="flex items-center justify-between flex-1">
                <span>PRO DJ MIXER</span>
                {errorSignals.radyo && <span className="w-2 h-2 rounded-full bg-red-500 error-blink"></span>}
              </div>
            )}
          </button>

          <button
            onClick={() => onSelectTab('domain')}
            className={`w-full flex items-center rounded-xl p-2.5 text-xs font-bold transition-all ${
              activeTab === 'domain' ? 'bg-amber-500 text-white shadow-sm' : 'text-slate-700 hover:bg-slate-100'
            } ${collapsed ? 'justify-center' : 'space-x-3'}`}
            title="41 Domain & SaaS Gateway"
          >
            <span className="text-base">🌐</span>
            {!collapsed && <span>41 Domain & SaaS</span>}
          </button>

          <button
            onClick={() => onSelectTab('ai')}
            className={`w-full flex items-center rounded-xl p-2.5 text-xs font-bold transition-all ${
              activeTab === 'ai' ? 'bg-amber-500 text-white shadow-sm' : 'text-slate-700 hover:bg-slate-100'
            } ${collapsed ? 'justify-center' : 'space-x-3'}`}
            title="AI Intelligence"
          >
            <span className="text-base">🧠</span>
            {!collapsed && <span>AI Intelligence</span>}
          </button>

          {/* EYZA AKADEMİ KİLİT BUTONU */}
          <button
            onClick={() => onSelectTab('eyza')}
            className={`w-full flex items-center rounded-xl p-2.5 text-xs font-black transition-all ${
              activeTab === 'eyza'
                ? 'bg-gradient-to-r from-amber-600 to-amber-700 text-white shadow-md ring-2 ring-amber-400'
                : 'text-amber-900 bg-amber-50 hover:bg-amber-100 border border-amber-200'
            } ${collapsed ? 'justify-center' : 'space-x-3'}`}
            title="EYZA Akademi & Kilit"
          >
            <span className="text-base">🎓</span>
            {!collapsed && (
              <div className="flex items-center justify-between flex-1">
                <span>EYZA Akademi</span>
                <span className="text-[9px] px-1.5 py-0.2 bg-amber-200 text-amber-950 rounded font-mono font-bold">
                  KİLİT
                </span>
              </div>
            )}
          </button>
        </div>
      </div>

      {/* Alt Bilgi */}
      <div className="p-3 border-t border-slate-100 text-[10px] text-slate-400">
        {!collapsed ? (
          <div className="leading-snug">
            <div className="font-bold text-slate-600">© Speak and Go Ltd.</div>
            <div className="font-mono text-[9px] mt-0.5">72 Ajan • 58 Modül</div>
          </div>
        ) : (
          <div className="text-center font-bold text-slate-500">MZC</div>
        )}
      </div>
    </aside>
  );
};
