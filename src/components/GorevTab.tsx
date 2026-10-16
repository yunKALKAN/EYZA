import React, { useState } from 'react';
import { Master, Apprentice, TaskItem } from '../types';
import { ContentPipelineTracker } from './ContentPipelineTracker';
import { SiperPassport } from '../services/miosPassportService';

interface GorevTabProps {
  masters: Master[];
  tasks: TaskItem[];
  onFireCommand: (cmd: string, priority: 'normal' | 'high' | 'urgent') => void;
  onOpenApprenticeDetail: (apprentice: Apprentice, master: Master) => void;
  isSending: boolean;
  onResetApprentices?: () => void;
  activePassport: SiperPassport;
  onRecordWork: (masterId: number, title: string, category: string, details: string) => void;
  onOpenMiosAuthorityModal?: () => void;
  onOpenModuleMatrixModal?: () => void;
  onOpenAgentInventoryModal?: () => void;
}

export const GorevTab: React.FC<GorevTabProps> = ({
  masters,
  tasks,
  onFireCommand,
  onOpenApprenticeDetail,
  isSending,
  onResetApprentices,
  activePassport,
  onRecordWork,
  onOpenMiosAuthorityModal,
  onOpenModuleMatrixModal,
  onOpenAgentInventoryModal
}) => {
  const [openMasters, setOpenMasters] = useState<Record<number, boolean>>({
    1: true,
    2: false,
    3: false,
    4: false,
    5: false,
    6: false,
    7: false,
    8: false
  });
  const [commandInput, setCommandInput] = useState('');
  const [priority, setPriority] = useState<'normal' | 'high' | 'urgent'>('high');

  const toggleMaster = (id: number) => {
    setOpenMasters(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commandInput.trim() || isSending) return;
    onFireCommand(commandInput.trim(), priority);
    setCommandInput('');
  };

  return (
    <div className="space-y-5 select-text">
      {/* 1. MERKEZİ İÇERİK ÜRETİM VE DAĞITIM HATTI (7 AŞAMALI PIPELINE) */}
      <ContentPipelineTracker
        activePassport={activePassport}
        onRecordWork={onRecordWork}
      />

      {/* 2. MIOS YÖNETİM & 58 MODÜL KONTROL ÇUBUĞU */}
      <div className="bg-slate-900 text-white p-3.5 rounded-2xl border border-slate-800 flex flex-wrap items-center justify-between gap-3 shadow-md">
        <div className="flex items-center space-x-2.5">
          <span className="text-xl">⚙️</span>
          <div>
            <div className="text-xs font-black text-amber-400 font-mono flex items-center space-x-1.5">
              <span>MIOS OS CORE — TEK YÖNETİM OTORİTESİ (mios.company)</span>
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            </div>
            <p className="text-[11px] text-slate-400">
              EYZA alt sistemi 8 Usta Tezgâhı, 64 Çırak ve 58 Modüllük çalışma sözleşmesiyle MIOS otoritesine bağlıdır.
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          {onOpenAgentInventoryModal && (
            <button
              type="button"
              onClick={onOpenAgentInventoryModal}
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-emerald-400 font-bold text-xs rounded-xl border border-slate-700 shadow-sm flex items-center space-x-1 transition"
            >
              <span>🤖</span>
              <span>72 Ajan Envanteri</span>
            </button>
          )}

          {onOpenModuleMatrixModal && (
            <button
              type="button"
              onClick={onOpenModuleMatrixModal}
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-amber-300 font-bold text-xs rounded-xl border border-slate-700 shadow-sm flex items-center space-x-1 transition"
            >
              <span>🧩</span>
              <span>58 Modül Sözleşmesi</span>
            </button>
          )}

          {onOpenMiosAuthorityModal && (
            <button
              type="button"
              onClick={onOpenMiosAuthorityModal}
              className="px-3.5 py-1.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 text-slate-950 font-black text-xs rounded-xl shadow flex items-center space-x-1 transition"
            >
              <span>🛡️</span>
              <span>Siper Pasaportu ({activePassport.tier})</span>
            </button>
          )}
        </div>
      </div>

      {/* 3. ANA TEZGÂHLAR VE KOMUT MERKEZİ (8 USTA + 64 STAJYER) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Sol Sütun: 8 Usta & 64 Çırak Haritası */}
        <div className="lg:col-span-5 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <h2 className="text-sm font-extrabold text-slate-900 flex items-center space-x-2">
              <span>🤖</span>
              <span>EYZA Ahilik Heyeti (8 Usta & 64 Stajyer)</span>
            </h2>
            <p className="text-[11px] text-slate-500">
              8 Tecrübeli Usta Tezgâh Yöneticisi · 64 Sıfır KM Stajyer Öğrenmeye Hazır
            </p>
          </div>
          <div className="flex items-center space-x-1.5">
            {onResetApprentices && (
              <button
                onClick={onResetApprentices}
                className="text-[10px] font-bold px-2 py-1 bg-slate-100 hover:bg-red-50 hover:text-red-700 text-slate-600 rounded-lg border border-slate-200 transition"
                title="Tüm 64 stajyeri 0 kilometreye sıfırla"
              >
                ♻️ 0 KM Sıfırla
              </button>
            )}
            <span className="text-[10px] font-bold px-2 py-1 bg-amber-50 text-amber-900 rounded-lg border border-amber-200 font-mono">
              0 KM Stajyer
            </span>
          </div>
        </div>

        <div className="space-y-2 mt-3 max-h-[580px] overflow-y-auto pr-1">
          {masters.map(m => {
            const isOpen = openMasters[m.id];
            return (
              <div key={m.id} className="border border-slate-200 rounded-xl overflow-hidden bg-slate-50/70 transition">
                <div
                  onClick={() => toggleMaster(m.id)}
                  className="p-3 cursor-pointer flex items-center justify-between hover:bg-amber-50/40 select-none"
                >
                  <div className="flex items-center space-x-2">
                    <span className="font-extrabold text-xs text-slate-900">{m.title}</span>
                    <span className="px-2 py-0.5 text-[10px] font-bold bg-amber-100 text-amber-900 rounded border border-amber-200">
                      {m.role}
                    </span>
                  </div>
                  <span className="text-xs font-bold text-slate-400">{isOpen ? '▲' : '▼'}</span>
                </div>

                {isOpen && (
                  <div className="bg-white p-3 border-t border-slate-200 space-y-2">
                    <div className="text-[11px] text-slate-500 mb-1">{m.desc}</div>
                    <div className="text-[10px] font-bold text-amber-800 bg-amber-50/80 p-1.5 rounded-lg border border-amber-200 font-mono">
                      Operasyonel Tezgâh: {m.birim}
                    </div>

                    <div className="grid grid-cols-2 gap-1.5">
                      {m.apprentices.map((app, idx) => (
                        <div
                          key={app.id}
                          onClick={() => onOpenApprenticeDetail(app, m)}
                          className="p-2 rounded-lg bg-slate-50 hover:bg-amber-50 border border-slate-200 text-[10px] cursor-pointer transition"
                          title="Detaylı Ahilik sicili ve vakaları için tıklayın"
                        >
                          <div className="flex items-center justify-between font-semibold">
                            <span className="text-slate-800 truncate mr-1">
                              {idx + 1}. {app.name}
                            </span>
                            <span
                              className={`px-1.5 py-0.2 rounded font-bold ${
                                app.rank === 'Usta Adayı'
                                  ? 'bg-amber-100 text-amber-900 border border-amber-300'
                                  : app.rank === 'Kalfa'
                                  ? 'bg-sky-100 text-sky-800 border border-sky-200'
                                  : 'bg-slate-200 text-slate-600'
                              }`}
                            >
                              {app.rank}
                            </span>
                          </div>
                          <div className="text-[9px] text-slate-500 font-mono mt-0.5">
                            Görev: {app.unit}
                          </div>
                          <div className="flex items-center justify-between text-slate-400 mt-1 font-mono">
                            <span>Eşik: {app.exp}/{app.threshold}</span>
                            <span className="font-bold text-slate-600">{app.score}</span>
                          </div>
                          <div className="w-full bg-slate-200 h-1 rounded-full mt-1 overflow-hidden">
                            <div
                              className={`h-full ${
                                app.rank === 'Usta Adayı'
                                  ? 'bg-amber-500'
                                  : app.rank === 'Kalfa'
                                  ? 'bg-sky-500'
                                  : 'bg-emerald-500'
                              }`}
                              style={{ width: `${Math.min(100, (app.exp / app.threshold) * 100)}%` }}
                            ></div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Sağ Sütun: Komut Merkezi & Canlı Görev İcrası */}
      <div className="lg:col-span-7 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between space-y-4">
        <div>
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="text-sm font-extrabold text-slate-900 flex items-center space-x-2">
              <span>📝</span>
              <span>Komut Merkezi (Merkez 1 Reji Hattı)</span>
            </h2>
            <span className="text-xs px-2.5 py-1 bg-amber-50 text-amber-800 font-bold rounded-lg border border-amber-200 font-mono">
              Çift-Nüsha Dağıtım: Usta + Akademi
            </span>
          </div>

          {/* Hızlı Şablonlar */}
          <div className="mt-3">
            <label className="text-xs font-bold text-slate-600 block mb-1.5">
              Hızlı Operasyon Şablonları:
            </label>
            <div className="flex flex-wrap gap-1.5">
              {[
                {
                  label: '🚀 @mucizework 360° Ekosistem Lansmanı (1500₺)',
                  text: 'Resmî @mucizework hesabı ve 41 domain için TikTok, Instagram, Facebook, X, WhatsApp Business ve YouTube odaklı 360° ekosistem lansmanı başlatılsın. Günlük bütçe 1500 TRY.'
                },
                {
                  label: '📻 41 Domain Ortak mucizeFM Radyo Spotu',
                  text: 'mucizeFM bağımsız sanal radyo yayını için 15 saniyelik esnaf jingle ve metinden sese spot metni hazırlansın ve 41 federatif domaine canlı basılsın.'
                },
                {
                  label: '🎬 TikTok & Reels 9:16 Kancalı Video (@mucizework)',
                  text: '@mucizework için 0-3sn dikkat kancalı, 9:16 dikey formatta, 15 saniyelik ekosistem tanıtım videosu Usta 3 tarafından render edilsin.'
                },
                {
                  label: '🔑 Maymuncuk & MIOS Esnaf Kampanyası',
                  text: 'maymuncuk.online ve mios.company için esnaf dostu dijital parsel ve otomasyon tanıtım seti paketlensin.'
                }
              ].map((tpl, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setCommandInput(tpl.text)}
                  className="text-[11px] font-semibold bg-slate-100 hover:bg-amber-100 hover:text-amber-900 text-slate-700 px-2.5 py-1 rounded-lg border border-slate-200 transition"
                >
                  {tpl.label}
                </button>
              ))}
            </div>
          </div>

          {/* Komut Girişi */}
          <form onSubmit={handleSubmit} className="mt-3">
            <textarea
              rows={4}
              value={commandInput}
              onChange={(e) => setCommandInput(e.target.value)}
              placeholder="Merkez 1 talimatı girin: Örneğin Bursa Nilüfer esnafı için TikTok ve Instagram dikey video akışı planlansın..."
              className="w-full text-xs font-medium text-slate-800 bg-slate-50 border border-slate-300 rounded-xl p-3 focus:ring-2 focus:ring-amber-500 focus:outline-none"
            ></textarea>

            <div className="flex items-center justify-between mt-3">
              <div className="flex items-center space-x-2">
                <span className="text-xs font-bold text-slate-500">Öncelik:</span>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as any)}
                  className="text-xs font-bold bg-slate-100 border border-slate-300 rounded-lg px-2.5 py-1.5 text-slate-700"
                >
                  <option value="normal">🟢 Normal</option>
                  <option value="high">🟡 Yüksek (High)</option>
                  <option value="urgent">🔴 Acil (Broadcast 58/58 Modül)</option>
                </select>
              </div>

              <div className="flex space-x-2">
                <button
                  type="button"
                  onClick={() => setCommandInput('')}
                  className="px-3 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-lg border border-slate-200"
                >
                  ♻️ Sıfırla
                </button>
                <button
                  type="submit"
                  disabled={isSending || !commandInput.trim()}
                  className={`px-4 py-1.5 text-xs font-extrabold rounded-lg shadow-sm flex items-center space-x-1.5 transition ${
                    isSending || !commandInput.trim()
                      ? 'bg-slate-300 text-slate-500 cursor-not-allowed'
                      : 'bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 text-white'
                  }`}
                >
                  {isSending ? (
                    <span>İşleniyor (72 Ajan)...</span>
                  ) : (
                    <>
                      <span>🚀</span>
                      <span>Komutu Gönder</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </form>
        </div>

        {/* Canlı Görev Akışı */}
        <div className="pt-3 border-t border-slate-100">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-extrabold text-slate-900 flex items-center space-x-1.5">
              <span>📋</span>
              <span>Canlı Görev Akışı (Canlı İcra)</span>
            </h3>
            <span className="text-[11px] text-slate-400 font-mono">
              Toplam Görev: {tasks.length}
            </span>
          </div>

          <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
            {tasks.map(t => (
              <div
                key={t.id}
                className="p-2.5 bg-slate-50 hover:bg-amber-50/40 rounded-xl border border-slate-200 text-xs transition select-text"
              >
                <div className="flex items-center justify-between">
                  <span className="font-extrabold text-slate-800">{t.title}</span>
                  <div className="flex items-center space-x-2">
                    <span className="text-[10px] text-slate-400 font-mono">{t.time}</span>
                    <span className="px-2 py-0.5 text-[10px] font-bold bg-blue-100 text-blue-800 rounded border border-blue-200">
                      {t.status}
                    </span>
                  </div>
                </div>
                <p className="text-[11px] text-slate-600 mt-1 line-clamp-2">{t.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  </div>
  );
};
