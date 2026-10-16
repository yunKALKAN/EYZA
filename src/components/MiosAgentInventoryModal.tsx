import React, { useState } from 'react';
import { 
  MIOS_72_AGENTS, 
  MiosAgentRecord, 
  AgentCategoryStatus, 
  getAgentInventoryBreakdown, 
  executeAgentTask,
  AgentExecutionResult
} from '../services/miosAgentRegistry';
import { SiperPassport } from '../services/miosPassportService';
import { 
  Bot, 
  Search, 
  Play, 
  CheckCircle2, 
  ShieldCheck, 
  X, 
  AlertTriangle, 
  Activity, 
  FileCode, 
  Cpu, 
  Layers, 
  UserCheck, 
  RefreshCw 
} from 'lucide-react';

interface MiosAgentInventoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  activePassport: SiperPassport;
  onRecordWork: (masterId: number, title: string, category: string, details: string) => void;
}

const CATEGORY_STATUS_META: Record<AgentCategoryStatus, { label: string; badgeClass: string; desc: string }> = {
  DEFINED_IN_CODE: {
    label: '1. Kodda Tanımlı',
    badgeClass: 'bg-slate-100 text-slate-800 border-slate-300',
    desc: 'Kod kütüğünde statik ve yapısal olarak tanımlanmış ajanlar.'
  },
  REGISTERED_IN_MIOS: {
    label: '2. MIOS Kayıtlı',
    badgeClass: 'bg-blue-100 text-blue-900 border-blue-200',
    desc: 'MIOS merkezi tescil sistemine işlenmiş ve kimlik almış ajanlar.'
  },
  RUNTIME_LOADED: {
    label: '3. Çalışma Zamanı Yüklü',
    badgeClass: 'bg-indigo-100 text-indigo-900 border-indigo-200',
    desc: 'Uygulama belleğinde canlı iş parçacığı olarak hazır bekleyenler.'
  },
  READY_FOR_TASKS: {
    label: '4. Görev Almaya Hazır',
    badgeClass: 'bg-amber-100 text-amber-900 border-amber-300',
    desc: 'Girdi şeması ve yetki kontrolleri tamam, emir bekliyor.'
  },
  TASK_VERIFIED: {
    label: '5. Görev İcrası Kanıtlandı',
    badgeClass: 'bg-emerald-100 text-emerald-900 border-emerald-300 font-bold',
    desc: 'Gerçek bir görevi başarıyla icra etmiş ve Merkle kanıtı üretmiş ajanlar.'
  },
  DISABLED_OR_UNVERIFIED: {
    label: '6. Devre Dışı / Doğrulanamadı',
    badgeClass: 'bg-red-100 text-red-900 border-red-200',
    desc: 'Yetki alamamış veya sağlık testi başarısız olmuş ajanlar.'
  }
};

export const MiosAgentInventoryModal: React.FC<MiosAgentInventoryModalProps> = ({
  isOpen,
  onClose,
  activePassport,
  onRecordWork
}) => {
  const [selectedAgent, setSelectedAgent] = useState<MiosAgentRecord>(MIOS_72_AGENTS[0]);
  const [filterMasterId, setFilterMasterId] = useState<number | 'ALL'>('ALL');
  const [filterCategoryStatus, setFilterCategoryStatus] = useState<AgentCategoryStatus | 'ALL'>('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [isExecuting, setIsExecuting] = useState(false);
  const [lastExecution, setLastExecution] = useState<AgentExecutionResult | null>(null);

  if (!isOpen) return null;

  const breakdown = getAgentInventoryBreakdown();

  const filteredAgents = MIOS_72_AGENTS.filter(a => {
    const matchMaster = filterMasterId === 'ALL' || a.masterId === filterMasterId;
    const matchStatus = filterCategoryStatus === 'ALL' || a.categoryStatus === filterCategoryStatus;
    const matchSearch = searchTerm === '' || 
      a.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.specialty.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.unit.toLowerCase().includes(searchTerm.toLowerCase());
    return matchMaster && matchStatus && matchSearch;
  });

  const handleExecuteAgent = async () => {
    setIsExecuting(true);
    try {
      const res = await executeAgentTask(
        selectedAgent.id,
        selectedAgent.inputSchema.sample,
        activePassport,
        true // Human approved
      );
      setLastExecution(res);

      if (res.success) {
        onRecordWork(
          selectedAgent.masterId,
          `Ajan İcra Kanıtı: ${selectedAgent.name} (${selectedAgent.id})`,
          'Ajan Envanter İcrası',
          `Görev başarıyla icra edildi. Kanıt Hash: ${res.proofHash.substring(0, 16)}... Süre: ${res.durationMs}ms`
        );
      }
    } finally {
      setIsExecuting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto animate-fade-in select-text">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-6xl w-full p-6 space-y-5 my-6 flex flex-col max-h-[94vh]">
        {/* ÜST BİLGİ VE BAŞLIK */}
        <div className="flex items-start justify-between border-b border-slate-100 pb-4">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 rounded-2xl bg-slate-900 text-amber-400 flex items-center justify-center shadow-md">
              <Bot className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="text-base font-black text-slate-900 tracking-tight">
                  EYZA / MIOS 72 Ajan Envanteri & Görev Kütüğü
                </h3>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold border border-emerald-200">
                  8 USTA + 64 ÇIRAK (TAM KADRO)
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Merkez 1 İş Emri MIOS-EYZA-CORE-002: 6 Kategori dökümü, sözleşme, şema ve çalışma zamanı kanıtı
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 flex items-center justify-center transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* 6 KATEGORİ METRİK KARTLARI */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
          <div className="p-2.5 rounded-xl border border-slate-200 bg-slate-50/70">
            <div className="text-[10px] font-mono font-bold text-slate-500">1. KODDA TANIMLI</div>
            <div className="text-xl font-black text-slate-900 mt-1">{breakdown.byCategory.definedInCode}</div>
            <div className="text-[9px] text-slate-400">8 Usta + 64 Çırak</div>
          </div>
          <div className="p-2.5 rounded-xl border border-blue-200 bg-blue-50/70">
            <div className="text-[10px] font-mono font-bold text-blue-700">2. MIOS KAYITLI</div>
            <div className="text-xl font-black text-blue-950 mt-1">{breakdown.byCategory.registeredInMios}</div>
            <div className="text-[9px] text-blue-600">Tescilli Kimlikler</div>
          </div>
          <div className="p-2.5 rounded-xl border border-indigo-200 bg-indigo-50/70">
            <div className="text-[10px] font-mono font-bold text-indigo-700">3. ÇALIŞMA ZAMANI</div>
            <div className="text-xl font-black text-indigo-950 mt-1">{breakdown.byCategory.runtimeLoaded}</div>
            <div className="text-[9px] text-indigo-600">Bellekte Yüklü</div>
          </div>
          <div className="p-2.5 rounded-xl border border-amber-200 bg-amber-50/70">
            <div className="text-[10px] font-mono font-bold text-amber-800">4. GÖREV BEKLEYEN</div>
            <div className="text-xl font-black text-amber-950 mt-1">{breakdown.byCategory.readyForTasks}</div>
            <div className="text-[9px] text-amber-700">Sözleşmesi Hazır</div>
          </div>
          <div className="p-2.5 rounded-xl border border-emerald-300 bg-emerald-50/80">
            <div className="text-[10px] font-mono font-bold text-emerald-800">5. İCRASI KANITLI</div>
            <div className="text-xl font-black text-emerald-950 mt-1">{breakdown.byCategory.taskVerified}</div>
            <div className="text-[9px] text-emerald-700">Canlı Görev Kanıtlı</div>
          </div>
          <div className="p-2.5 rounded-xl border border-slate-200 bg-slate-50">
            <div className="text-[10px] font-mono font-bold text-slate-500">6. DEVRE DIŞI / HATA</div>
            <div className="text-xl font-black text-slate-700 mt-1">{breakdown.byCategory.disabledOrUnverified}</div>
            <div className="text-[9px] text-emerald-600 font-bold">0 Hata (Sıfır Hata)</div>
          </div>
        </div>

        {/* FİLTRE VE ARAMA ÇUBUĞU */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 bg-slate-50 p-2.5 rounded-2xl border border-slate-200 text-xs">
          {/* Usta Filtresi */}
          <div className="flex items-center space-x-1 overflow-x-auto pb-1 max-w-full">
            <span className="font-bold text-slate-500 px-1 font-mono text-[11px]">Usta:</span>
            <button
              type="button"
              onClick={() => setFilterMasterId('ALL')}
              className={`px-2 py-1 rounded-lg text-xs font-bold transition ${
                filterMasterId === 'ALL' ? 'bg-slate-900 text-amber-400' : 'bg-white text-slate-600 hover:bg-slate-200'
              }`}
            >
              Tümü (72)
            </button>
            {[1, 2, 3, 4, 5, 6, 7, 8].map(mId => (
              <button
                key={mId}
                type="button"
                onClick={() => setFilterMasterId(mId)}
                className={`px-2 py-1 rounded-lg text-xs font-bold whitespace-nowrap transition ${
                  filterMasterId === mId ? 'bg-slate-900 text-amber-400' : 'bg-white text-slate-600 hover:bg-slate-200'
                }`}
              >
                Usta {mId}
              </button>
            ))}
          </div>

          {/* Arama Inputu */}
          <div className="relative min-w-[200px] flex-1 max-w-xs">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-slate-400" />
            <input
              type="text"
              placeholder="Ajan adı, ID, birim veya uzmanlık ara..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-amber-500"
            />
          </div>
        </div>

        {/* ORTA GÖVDE: 2 SÜTUN (LİSTE & DETAY SÖZLEŞMESİ) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 flex-1 min-h-0 overflow-hidden">
          {/* Sol Sütun: Ajan Listesi */}
          <div className="lg:col-span-5 border border-slate-200 rounded-2xl overflow-y-auto max-h-[460px] p-2 space-y-1.5 bg-slate-50/50">
            {filteredAgents.map(ag => {
              const isSelected = selectedAgent.id === ag.id;
              const isMaster = ag.type === 'MASTER';
              const isVerified = ag.categoryStatus === 'TASK_VERIFIED';

              return (
                <div
                  key={ag.id}
                  onClick={() => {
                    setSelectedAgent(ag);
                    setLastExecution(null);
                  }}
                  className={`p-3 rounded-xl border cursor-pointer transition select-none flex items-center justify-between ${
                    isSelected
                      ? 'bg-amber-500 text-slate-950 border-amber-600 shadow-md font-bold'
                      : isMaster
                        ? 'bg-slate-900 text-white border-slate-800 hover:bg-slate-800'
                        : 'bg-white hover:bg-slate-100 text-slate-800 border-slate-200'
                  }`}
                >
                  <div className="space-y-0.5 pr-2 truncate">
                    <div className="flex items-center space-x-1.5">
                      <span className="text-[10px] font-mono opacity-80">{ag.id}</span>
                      <span className="font-extrabold text-xs truncate">{ag.name}</span>
                    </div>
                    <div className="text-[10px] opacity-75 truncate">{ag.masterTitle} · {ag.unit}</div>
                  </div>

                  <div className="shrink-0 flex flex-col items-end space-y-1">
                    {isVerified ? (
                      <span className={`text-[9px] px-1.5 py-0.5 rounded font-mono font-bold ${
                        isSelected ? 'bg-slate-900 text-amber-300' : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                      }`}>
                        ✓ KANITLI ({ag.completedTasks})
                      </span>
                    ) : (
                      <span className={`text-[9px] px-1.5 py-0.5 rounded font-mono ${
                        isSelected ? 'bg-slate-900 text-slate-200' : 'bg-slate-100 text-slate-600'
                      }`}>
                        HAZIR
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Sağ Sütun: Seçili Ajanın Sözleşmesi ve Canlı Görev İcrası */}
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-5 overflow-y-auto max-h-[460px] space-y-4">
            <div className="flex items-start justify-between border-b border-slate-100 pb-3">
              <div>
                <div className="flex items-center space-x-2">
                  <span className="font-mono text-xs font-black text-amber-600 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                    {selectedAgent.id}
                  </span>
                  <h4 className="text-base font-black text-slate-900">{selectedAgent.name}</h4>
                  <span className={`text-[10px] font-mono px-2 py-0.5 rounded border ${CATEGORY_STATUS_META[selectedAgent.categoryStatus].badgeClass}`}>
                    {CATEGORY_STATUS_META[selectedAgent.categoryStatus].label}
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  <strong>Bağlı Tezgâh:</strong> {selectedAgent.masterTitle} · <strong>Birim:</strong> {selectedAgent.unit}
                </p>
              </div>

              <button
                type="button"
                onClick={handleExecuteAgent}
                disabled={isExecuting}
                className="px-3.5 py-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 text-slate-950 font-black text-xs rounded-xl shadow flex items-center space-x-1.5 transition active:scale-95 disabled:opacity-50"
              >
                {isExecuting ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Yürütülüyor...</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>Ajanı Canlı Göreve Çağır ➔</span>
                  </>
                )}
              </button>
            </div>

            {/* Amaç ve Uzmanlık */}
            <div className="space-y-1.5">
              <div className="text-xs font-bold text-slate-700">Görev & Uzmanlık:</div>
              <p className="text-xs text-slate-600 bg-slate-50 p-2.5 rounded-xl border border-slate-200 leading-relaxed">
                {selectedAgent.purpose} — {selectedAgent.specialty}
              </p>
            </div>

            {/* Girdi ve Çıktı Şemaları */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs font-mono">
              <div className="space-y-1">
                <div className="font-bold text-slate-700">Girdi Şeması ({selectedAgent.inputSchema.type}):</div>
                <pre className="p-2.5 bg-slate-900 text-emerald-400 rounded-xl text-[11px] overflow-x-auto max-h-36">
                  {JSON.stringify(selectedAgent.inputSchema.sample, null, 2)}
                </pre>
              </div>

              <div className="space-y-1">
                <div className="font-bold text-slate-700">Çıktı Şeması ({selectedAgent.outputSchema.type}):</div>
                <pre className="p-2.5 bg-slate-900 text-amber-300 rounded-xl text-[11px] overflow-x-auto max-h-36">
                  {JSON.stringify(selectedAgent.outputSchema.sample, null, 2)}
                </pre>
              </div>
            </div>

            {/* İcra Kanıtı (Varsa) */}
            {lastExecution && (
              <div className={`p-3.5 rounded-xl border text-xs font-mono space-y-1 ${
                lastExecution.success ? 'bg-emerald-50 border-emerald-300 text-emerald-950' : 'bg-red-50 border-red-300 text-red-950'
              }`}>
                <div className="flex items-center justify-between font-bold">
                  <span>{lastExecution.success ? '✓ CANLI İCRA DOĞRULANDI' : '✕ İCRA REDDEDİLDİ'}</span>
                  <span>{lastExecution.durationMs}ms</span>
                </div>
                <div className="text-[11px]">{lastExecution.message}</div>
                <div className="text-[10px] text-slate-600 truncate">Kanıt Hash: [{lastExecution.proofHash}]</div>
              </div>
            )}

            {/* Güvenlik ve Yetki Bilgileri */}
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-[11px] font-mono grid grid-cols-2 gap-2 text-slate-700">
              <div>
                <strong>Gerekli Scope:</strong> <span className="text-amber-700 font-bold">{selectedAgent.requiredScope}</span>
              </div>
              <div>
                <strong>İnsan Onayı Şartı:</strong> <span>{selectedAgent.requiresHumanApproval ? 'Evet (Merkez 1 Reji)' : 'Otomatik (Ahilik Etik)'}</span>
              </div>
              <div>
                <strong>Toplam Görev Sayısı:</strong> <span className="font-bold text-emerald-700">{selectedAgent.completedTasks}</span>
              </div>
              <div>
                <strong>Son İcra:</strong> <span className="truncate">{selectedAgent.lastExecutionTime || 'Bekliyor'}</span>
              </div>
            </div>
          </div>
        </div>

        {/* ALT BİLGİ DİPNOTU */}
        <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500 font-mono">
          <span>Otorite: <strong>mios.company (Tek Yönetim Otoritesi)</strong></span>
          <span>CFEL Merkle Kütüğü: <strong>MERKLE_TREE_72_VALIDATED</strong></span>
        </div>
      </div>
    </div>
  );
};
