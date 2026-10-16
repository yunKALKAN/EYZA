import React, { useState } from 'react';
import { 
  MIOS_58_MODULES, 
  MiosModuleContract, 
  ModuleCategory, 
  executeMiosModule, 
  ModuleExecutionRecord 
} from '../services/miosModuleRegistry';
import { SiperPassport } from '../services/miosPassportService';
import { 
  Layers, 
  Search, 
  Play, 
  CheckCircle2, 
  Clock, 
  Server, 
  ShieldCheck, 
  X, 
  AlertTriangle, 
  Activity, 
  FileCode, 
  Send,
  Cpu
} from 'lucide-react';

interface MiosModuleMatrixModalProps {
  isOpen: boolean;
  onClose: () => void;
  activePassport: SiperPassport;
  onRecordWork: (masterId: number, title: string, category: string, details: string) => void;
}

const CATEGORY_LABELS: Record<ModuleCategory | 'ALL', string> = {
  ALL: 'Tüm 58 Modül',
  REJI_OPERASYON: 'Reji & Operasyon (Usta 1)',
  KREATIF_METIN: 'Kreatif & Metin (Usta 2)',
  VIDEO_PRODUKSIYON: 'Video Prodüksiyon (Usta 3)',
  GORSEL_SANAT: 'Görsel Sanat & Afiş (Usta 4)',
  SES_RADYO: 'Ses & mucizeFM (Usta 5)',
  MEDYA_KUTUPHANE: 'Medya & Varlık (Usta 6)',
  REKLAM_DAGITIM: 'Reklam & Dağıtım (Usta 7)',
  ETIK_DENETIM: 'Etik & CFEL (Usta 8)'
};

export const MiosModuleMatrixModal: React.FC<MiosModuleMatrixModalProps> = ({
  isOpen,
  onClose,
  activePassport,
  onRecordWork
}) => {
  const [selectedCategory, setSelectedCategory] = useState<ModuleCategory | 'ALL'>('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedModule, setSelectedModule] = useState<MiosModuleContract>(MIOS_58_MODULES[0]);
  const [isExecuting, setIsExecuting] = useState(false);
  const [lastExecutionResult, setLastExecutionResult] = useState<ModuleExecutionRecord | null>(null);

  if (!isOpen) return null;

  const filteredModules = MIOS_58_MODULES.filter(m => {
    const matchCat = selectedCategory === 'ALL' || m.category === selectedCategory;
    const matchSearch = searchTerm === '' || 
      m.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.purpose.toLowerCase().includes(searchTerm.toLowerCase());
    return matchCat && matchSearch;
  });

  const handleExecute = async () => {
    setIsExecuting(true);
    try {
      const res = await executeMiosModule(selectedModule.id, selectedModule.inputSchema.sample, activePassport);
      setLastExecutionResult(res);

      onRecordWork(
        selectedModule.assignedMasterId,
        `Modül İcra Testi (${selectedModule.id} - ${selectedModule.name})`,
        'MIOS Modül Sözleşmesi',
        `Sonuç: ${res.status} · Kanıt: ${res.proofHash.substring(0, 16)}... · Süre: ${res.durationMs}ms`
      );
    } finally {
      setIsExecuting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto animate-fade-in select-text">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-6xl w-full p-6 space-y-5 my-6 flex flex-col max-h-[92vh]">
        {/* Üst Bilgi Barı */}
        <div className="flex items-start justify-between border-b border-slate-100 pb-4">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 rounded-2xl bg-amber-500 flex items-center justify-center text-white shadow-md">
              <Layers className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="text-base font-black text-slate-900 tracking-tight">
                  58 Modüllük Yönetim Yapısı & Çalışma Sözleşmesi
                </h3>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 font-bold border border-amber-200">
                  58/58 MODÜL KAYITLI
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Ortak girdi/çıktı şeması, port eşleşmesi, Siper yetkilendirmesi ve gerçek yürütme sözleşmesi
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Filtre ve Arama Çubuğu */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center space-x-1.5 overflow-x-auto pb-1 max-w-2xl text-xs">
            {(['ALL', 'REJI_OPERASYON', 'KREATIF_METIN', 'VIDEO_PRODUKSIYON', 'GORSEL_SANAT', 'SES_RADYO', 'MEDYA_KUTUPHANE', 'REKLAM_DAGITIM', 'ETIK_DENETIM'] as const).map(cat => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-2.5 py-1 rounded-lg font-bold whitespace-nowrap transition ${
                  selectedCategory === cat
                    ? 'bg-slate-900 text-amber-400 shadow-sm'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {CATEGORY_LABELS[cat].split('(')[0].trim()}
              </button>
            ))}
          </div>

          <div className="relative min-w-[220px]">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Modül ara (ID, kod, amaç)..."
              className="w-full pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800"
            />
          </div>
        </div>

        {/* Ana İçerik: Sol Modül Listesi (58 Modül) + Sağ Seçili Modül Detay / Yürütme Sözleşmesi */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 flex-1 overflow-hidden min-h-[440px]">
          {/* Sol Kolon: Modül Kartları Listesi (5 Kolon) */}
          <div className="lg:col-span-5 border border-slate-200 rounded-2xl p-2 overflow-y-auto max-h-[500px] space-y-1.5 bg-slate-50/50">
            {filteredModules.length === 0 ? (
              <div className="p-8 text-center text-slate-400 text-xs">
                Aramaya uygun modül bulunamadı.
              </div>
            ) : (
              filteredModules.map(mod => {
                const isSelected = selectedModule.id === mod.id;
                return (
                  <div
                    key={mod.id}
                    onClick={() => {
                      setSelectedModule(mod);
                      setLastExecutionResult(mod.lastExecution || null);
                    }}
                    className={`p-3 rounded-xl border cursor-pointer transition select-none flex items-start justify-between gap-2 ${
                      isSelected
                        ? 'bg-amber-50/90 border-amber-400 shadow-sm ring-1 ring-amber-300'
                        : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    <div className="space-y-0.5 overflow-hidden">
                      <div className="flex items-center space-x-1.5">
                        <span className="font-mono font-black text-xs text-amber-700">{mod.id}</span>
                        <span className="text-xs font-bold text-slate-900 truncate">{mod.name}</span>
                      </div>
                      <p className="text-[11px] text-slate-500 line-clamp-1">{mod.purpose}</p>
                      <div className="flex items-center space-x-2 text-[10px] text-slate-400 font-mono pt-1">
                        <span>{mod.assignedMasterTitle.split('(')[0]}</span>
                        <span>•</span>
                        <span>Port :{mod.targetPort || 3002}</span>
                      </div>
                    </div>

                    <div className="flex flex-col items-end space-y-1 min-w-[70px]">
                      <span className={`text-[9px] font-mono px-1.5 py-0.5 rounded font-black ${
                        mod.status === 'READY' 
                          ? 'bg-emerald-100 text-emerald-800' 
                          : 'bg-amber-100 text-amber-800'
                      }`}>
                        {mod.status}
                      </span>
                      <span className="text-[9px] text-slate-400 font-mono">{mod.totalExecutions} icra</span>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Sağ Kolon: Seçili Modülün Tam Çalışma Sözleşmesi ve Canlı İcra (7 Kolon) */}
          <div className="lg:col-span-7 bg-slate-950 text-white rounded-2xl border border-slate-800 p-5 overflow-y-auto max-h-[500px] space-y-4 flex flex-col justify-between">
            <div className="space-y-4">
              {/* Başlık ve Durum */}
              <div className="border-b border-slate-800 pb-3 flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="px-2 py-0.5 bg-amber-500 text-slate-950 font-mono font-black text-xs rounded-md">
                      {selectedModule.id}
                    </span>
                    <h4 className="text-sm font-black text-white">{selectedModule.name}</h4>
                  </div>
                  <div className="text-xs font-mono text-slate-400 mt-1">
                    Kod: <span className="text-amber-400">{selectedModule.code}</span> · Sürüm: {selectedModule.version}
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <span className="text-xs font-mono px-2.5 py-1 bg-slate-900 border border-slate-800 rounded-lg text-emerald-400">
                    Port :{selectedModule.targetPort || 3002}
                  </span>
                  <span className="text-xs font-mono px-2.5 py-1 bg-slate-900 border border-slate-800 rounded-lg text-amber-300">
                    {selectedModule.lastPingMs} ms
                  </span>
                </div>
              </div>

              {/* Amaç ve Görevli Ajan */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-mono">
                <div className="p-3 bg-slate-900/80 rounded-xl border border-slate-800 space-y-1">
                  <span className="text-[10px] text-slate-400 uppercase font-bold block">GÖREVLİ TEZGÂH & ÇIRAK</span>
                  <div className="text-slate-200 font-bold">{selectedModule.assignedMasterTitle}</div>
                  <div className="text-amber-400 text-[11px]">{selectedModule.assignedApprentice}</div>
                </div>

                <div className="p-3 bg-slate-900/80 rounded-xl border border-slate-800 space-y-1">
                  <span className="text-[10px] text-slate-400 uppercase font-bold block">GEREKLİ SİPER LİSANSI</span>
                  <div className="text-slate-200 font-bold">Kapsam: <code>{selectedModule.requiredScope}</code></div>
                  <div className="text-emerald-400 text-[11px]">Aktif Pasaport: {activePassport.tier}</div>
                </div>
              </div>

              {/* Amaç Açıklaması */}
              <div className="p-3 bg-slate-900/50 rounded-xl border border-slate-800/80 text-xs text-slate-300">
                <strong className="text-amber-400">Modül Amacı:</strong> {selectedModule.purpose}
              </div>

              {/* Girdi / Çıktı Sözleşme Şeması (JSON) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[11px] font-mono">
                <div className="space-y-1">
                  <span className="text-[10px] text-slate-400 uppercase font-bold flex items-center space-x-1">
                    <FileCode className="w-3 h-3 text-amber-400" />
                    <span>Girdi Şeması (Input Payload)</span>
                  </span>
                  <pre className="p-2.5 bg-black/60 rounded-xl border border-slate-800 overflow-x-auto text-amber-300 max-h-32">
                    {JSON.stringify(selectedModule.inputSchema.sample, null, 2)}
                  </pre>
                </div>

                <div className="space-y-1">
                  <span className="text-[10px] text-slate-400 uppercase font-bold flex items-center space-x-1">
                    <FileCode className="w-3 h-3 text-emerald-400" />
                    <span>Çıktı Şeması (Output Contract)</span>
                  </span>
                  <pre className="p-2.5 bg-black/60 rounded-xl border border-slate-800 overflow-x-auto text-emerald-300 max-h-32">
                    {JSON.stringify(selectedModule.outputSchema.sample, null, 2)}
                  </pre>
                </div>
              </div>

              {/* Son İcra Sonucu */}
              {lastExecutionResult && (
                <div className="p-3 bg-slate-900 rounded-xl border border-emerald-500/30 text-xs font-mono space-y-1 animate-fade-in">
                  <div className="flex items-center justify-between text-emerald-400 font-bold">
                    <span>✓ SON İCRA KANITI ({lastExecutionResult.durationMs}ms)</span>
                    <span className="text-[10px] text-slate-400">{lastExecutionResult.executionId}</span>
                  </div>
                  <div className="text-slate-300">{lastExecutionResult.diagnosticNote}</div>
                  <div className="text-[10px] text-slate-400 truncate">
                    Merkle İmzası: <code>{lastExecutionResult.proofHash}</code>
                  </div>
                </div>
              )}
            </div>

            {/* İcra Aksiyon Çubuğu */}
            <div className="pt-3 border-t border-slate-800 flex items-center justify-between gap-3">
              <span className="text-[10px] text-slate-400 font-mono">
                Uç Nokta: <code>{selectedModule.apiEndpoint}</code>
              </span>

              <button
                type="button"
                onClick={handleExecute}
                disabled={isExecuting}
                className="px-4 py-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 text-slate-950 font-black text-xs rounded-xl shadow-md flex items-center space-x-1.5 transition active:scale-95"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>{isExecuting ? 'İşleniyor...' : 'Sözleşmeyi İcra Et (Gerçek Test)'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Kapat */}
        <div className="flex justify-between items-center pt-2 border-t border-slate-100 text-xs text-slate-500">
          <span>Tüm modüller MIOS tek yönetim otoritesine ve Siper Pasaport yetkilerine tabidir.</span>
          <button
            onClick={onClose}
            className="px-5 py-2 bg-slate-900 text-white font-bold rounded-xl hover:bg-slate-800 transition"
          >
            Kapat
          </button>
        </div>
      </div>
    </div>
  );
};
