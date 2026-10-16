import React, { useState } from 'react';
import { SiperPassport } from '../services/miosPassportService';
import { 
  runLifecycleExecution, 
  LifecycleExecutionResult, 
  LifecycleScenarioType, 
  LifecycleStepInfo 
} from '../services/miosTaskLifecycleEngine';
import { 
  CheckCircle2, 
  Clock, 
  ArrowRight, 
  Play, 
  ShieldCheck, 
  Send, 
  Radio, 
  Sparkles,
  Layers,
  Cpu,
  RefreshCw,
  AlertTriangle,
  XCircle,
  HelpCircle,
  Terminal,
  FileCheck
} from 'lucide-react';

interface ContentPipelineTrackerProps {
  activePassport: SiperPassport;
  onRecordWork: (masterId: number, title: string, category: string, details: string) => void;
  onDispatchToCampaign?: () => void;
}

export const ContentPipelineTracker: React.FC<ContentPipelineTrackerProps> = ({
  activePassport,
  onRecordWork,
  onDispatchToCampaign
}) => {
  const [activeTarget, setActiveTarget] = useState<'mucizework.com' | 'mios.company' | 'maymuncuk.online' | 'speakandgo.tv'>('mucizework.com');
  const [selectedScenario, setSelectedScenario] = useState<LifecycleScenarioType>('BASELINE_SUCCESS');
  const [isRunning, setIsRunning] = useState(false);
  const [executionResult, setExecutionResult] = useState<LifecycleExecutionResult | null>(null);
  const [humanApproved, setHumanApproved] = useState(false);
  const [taskTitle, setTaskTitle] = useState('Merkezi Çok Kanallı Esnaf Lansman Görevi');

  const handleExecuteLifecycle = async (approvedState: boolean = humanApproved) => {
    setIsRunning(true);
    try {
      const res = await runLifecycleExecution({
        scenario: selectedScenario,
        taskTitle,
        targetDomain: activeTarget,
        passport: activePassport,
        humanApproved: approvedState
      });

      setExecutionResult(res);

      if (res.overallStatus === 'SUCCESS') {
        onRecordWork(
          1,
          `Yaşam Döngüsü Başarılı: ${taskTitle}`,
          'MIOS Görev İcrası',
          `10 Aşamalı yaşam döngüsü başarıyla tamamlandı. Merkle Hash: ${res.merkleProofHash.substring(0, 16)}... Süre: ${res.totalDurationMs}ms`
        );
        if (onDispatchToCampaign) {
          onDispatchToCampaign();
        }
      } else {
        onRecordWork(
          8,
          `Yaşam Döngüsü Denetim Kaydı (${res.scenario}): ${res.overallStatus}`,
          'Güvenlik & Hata Denetimi',
          `Hata Kodu: ${res.failureDetails?.errorCode || 'UNKNOWN'} — Neden: ${res.failureDetails?.reason || 'Hata'}`
        );
      }
    } finally {
      setIsRunning(false);
    }
  };

  const handleGrantHumanApproval = async () => {
    setHumanApproved(true);
    await handleExecuteLifecycle(true);
  };

  return (
    <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4 select-text">
      {/* ÜST BİLGİ VE SENARYO SEÇİM PANELİ */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
        <div>
          <div className="flex items-center space-x-2">
            <span className="text-base">🚀</span>
            <h3 className="text-sm font-black text-slate-900 tracking-tight">
              MIOS 10 Aşamalı Görev Yaşam Döngüsü Motoru
            </h3>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold border border-emerald-200">
              TAM SÖZLEŞME
            </span>
          </div>
          <p className="text-[11px] text-slate-500 mt-0.5">
            Talep → Yetki Kontrolü → Görev Kaydı → Ajan Ataması → Yürütme → İlerleme → Sonuç → Kalite/Etik → Onay → Teslim
          </p>
        </div>

        {/* Hedef Domain ve Çalıştır Butonu */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Hedef Domain Seçici */}
          <div className="flex items-center space-x-1 bg-slate-100 p-1 rounded-xl text-xs font-mono">
            <span className="text-[10px] font-bold text-slate-500 px-1.5">Hedef:</span>
            {(['mucizework.com', 'mios.company', 'maymuncuk.online', 'speakandgo.tv'] as const).map(tg => (
              <button
                key={tg}
                type="button"
                onClick={() => setActiveTarget(tg)}
                className={`px-2 py-0.5 rounded-lg text-[10px] font-bold transition ${
                  activeTarget === tg ? 'bg-slate-900 text-amber-400 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tg.split('.')[0]}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => handleExecuteLifecycle(humanApproved)}
            disabled={isRunning}
            className="px-4 py-1.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 text-slate-950 font-black text-xs rounded-xl shadow flex items-center space-x-1.5 transition active:scale-95 disabled:opacity-50"
          >
            {isRunning ? (
              <>
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                <span>İcra Ediliyor...</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Görevi Yürüt ➔</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* MERKEZ 1 DENETİM VE HATA TESTİ SEÇİCİSİ */}
      <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-slate-700 flex items-center space-x-1.5">
            <span>🧪</span>
            <span>İş Emri MIOS-EYZA-CORE-002 Canlı Test Senaryoları:</span>
          </span>
          <span className="text-[10px] text-slate-500 font-mono">
            Sahte başarı engelli · Gerçek hata kodları
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-1.5">
          {[
            { id: 'BASELINE_SUCCESS', label: '✓ Standart Başarılı', color: 'emerald' },
            { id: 'INVALID_INPUT', label: '1. Geçersiz Girdi', color: 'red' },
            { id: 'UNAUTHORIZED_USER', label: '2. Yetkisiz Kullanıcı', color: 'amber' },
            { id: 'AGENT_NOT_FOUND', label: '3. Ajan Bulunamadı', color: 'purple' },
            { id: 'API_DISCONNECT', label: '4. API / Soket Kesik', color: 'rose' },
            { id: 'TIMEOUT_RETRY', label: '5. Timeout & Retry', color: 'blue' },
            { id: 'AGENT_RUNTIME_ERROR', label: '6. Ajan Çalışma Hatası', color: 'orange' },
            { id: 'HUMAN_APPROVAL_REJECTED', label: '7. İnsan Onayı Bekler', color: 'indigo' }
          ].map(sc => {
            const isSelected = selectedScenario === sc.id;
            return (
              <button
                key={sc.id}
                type="button"
                onClick={() => {
                  setSelectedScenario(sc.id as LifecycleScenarioType);
                  setHumanApproved(false);
                  setExecutionResult(null);
                }}
                className={`p-1.5 rounded-lg text-[10px] font-bold text-center border transition ${
                  isSelected 
                    ? 'bg-slate-900 text-amber-300 border-slate-900 shadow-sm ring-1 ring-amber-400' 
                    : 'bg-white hover:bg-slate-100 text-slate-700 border-slate-200'
                }`}
              >
                {sc.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* 10 AŞAMALI GÖREV YAŞAM DÖNGÜSÜ KARTLARI */}
      <div className="grid grid-cols-2 sm:grid-cols-5 lg:grid-cols-10 gap-2">
        {(executionResult ? executionResult.steps : [
          { stepNumber: 1, name: '1. Talep', status: 'SUCCESS', authority: 'maymuncuk.online' },
          { stepNumber: 2, name: '2. Yetki', status: 'SUCCESS', authority: 'mios.company' },
          { stepNumber: 3, name: '3. Kayıt', status: 'SUCCESS', authority: 'MIOS Task DB' },
          { stepNumber: 4, name: '4. Ajan', status: 'SUCCESS', authority: 'EYZA Orkestratör' },
          { stepNumber: 5, name: '5. Yürütme', status: 'RUNNING', authority: 'Usta 1 Tezgâhı' },
          { stepNumber: 6, name: '6. İlerleme', status: 'PENDING', authority: 'Telemetri' },
          { stepNumber: 7, name: '7. Sonuç', status: 'PENDING', authority: 'Render Motoru' },
          { stepNumber: 8, name: '8. CFEL Etik', status: 'PENDING', authority: 'CFEL Merkle' },
          { stepNumber: 9, name: '9. Reji Onay', status: 'PENDING', authority: 'Merkez 1' },
          { stepNumber: 10, name: '10. Teslimat', status: 'PENDING', authority: activeTarget }
        ] as any[]).map((st: LifecycleStepInfo, idx: number) => {
          const isDone = st.status === 'SUCCESS';
          const isFailed = st.status === 'FAILED';
          const isRunningStep = st.status === 'RUNNING';
          const isWaitingHuman = st.status === 'WAITING_HUMAN';

          let bgClass = 'bg-slate-50/80 border-slate-200 text-slate-500 opacity-60';
          if (isDone) bgClass = 'bg-emerald-50/80 border-emerald-300 text-emerald-950 shadow-xs';
          else if (isFailed) bgClass = 'bg-red-50 border-red-400 text-red-950 shadow-sm ring-1 ring-red-400';
          else if (isRunningStep) bgClass = 'bg-amber-50 border-amber-400 text-amber-950 ring-2 ring-amber-300 animate-pulse';
          else if (isWaitingHuman) bgClass = 'bg-indigo-50 border-indigo-400 text-indigo-950 ring-2 ring-indigo-300';

          return (
            <div
              key={idx}
              className={`p-2.5 rounded-xl border flex flex-col justify-between transition min-h-[110px] ${bgClass}`}
            >
              <div className="space-y-1">
                <div className="flex items-center justify-between text-[9px] font-mono font-bold">
                  <span>AŞAMA {idx + 1}</span>
                  {isDone && <span className="text-emerald-700 font-extrabold">✓ BİTTİ</span>}
                  {isFailed && <span className="text-red-700 font-extrabold">✕ HATA</span>}
                  {isRunningStep && <span className="text-amber-700 font-extrabold">● AKTİF</span>}
                  {isWaitingHuman && <span className="text-indigo-700 font-extrabold">⏱ ONAY</span>}
                  {!isDone && !isFailed && !isRunningStep && !isWaitingHuman && <span className="text-slate-400">BEKLİYOR</span>}
                </div>

                <div className="font-extrabold text-[11px] tracking-tight leading-snug">
                  {st.name}
                </div>
              </div>

              <div className="mt-2 pt-1.5 border-t border-current/10 text-[8px] font-mono space-y-0.5">
                <div className="truncate opacity-80">{st.authority}</div>
                {st.durationMs > 0 && <div className="font-bold">{st.durationMs}ms</div>}
                {st.proofHash && <div className="text-emerald-800 font-bold truncate">[{st.proofHash.substring(0, 10)}]</div>}
              </div>
            </div>
          );
        })}
      </div>

      {/* HATA VEYA İNSAN ONAYI DETAY PANELİ (KANITLI VE AÇIKLAYICI) */}
      {executionResult && executionResult.failureDetails && (
        <div className="p-4 rounded-xl border border-red-200 bg-red-50 text-red-900 space-y-2">
          <div className="flex items-start justify-between">
            <div className="flex items-center space-x-2">
              <XCircle className="w-5 h-5 text-red-600 shrink-0" />
              <div>
                <h4 className="text-xs font-black tracking-tight flex items-center space-x-2">
                  <span>Aşama {executionResult.failureDetails.failedStep} Reddedildi / Başarısız:</span>
                  <span className="font-mono bg-red-200/70 text-red-800 px-2 py-0.5 rounded text-[10px]">
                    {executionResult.failureDetails.errorCode}
                  </span>
                </h4>
              </div>
            </div>

            {executionResult.overallStatus === 'WAITING_APPROVAL' && (
              <button
                type="button"
                onClick={handleGrantHumanApproval}
                className="px-3 py-1 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-lg shadow-sm flex items-center space-x-1"
              >
                <span>🛡️</span>
                <span>Merkez 1 İnsan Onayı Ver (Mühürle)</span>
              </button>
            )}
          </div>

          <div className="text-xs space-y-1 pl-7">
            <p><strong>Neden:</strong> {executionResult.failureDetails.reason}</p>
            <p className="text-red-700 font-semibold">
              <strong>Çözüm Adımı:</strong> {executionResult.failureDetails.resolutionStep}
            </p>
          </div>
        </div>
      )}

      {/* BAŞARILI SONUÇ VE MERKLE KANIT ÖZETİ */}
      {executionResult && executionResult.overallStatus === 'SUCCESS' && (
        <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl flex flex-wrap items-center justify-between gap-3 text-xs text-emerald-950 font-mono">
          <div className="flex items-center space-x-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <div>
              <span>10 Aşamalı Döngü Başarılı · </span>
              <strong>Ajan: {executionResult.assignedAgent?.name || 'Usta 1'}</strong>
              <span> · Süre: <strong>{executionResult.totalDurationMs}ms</strong></span>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <span className="text-[11px] bg-emerald-200/60 px-2 py-0.5 rounded text-emerald-900 font-bold">
              Merkle Root: {executionResult.merkleProofHash.substring(0, 16)}...
            </span>
            <span className="text-[11px] bg-slate-900 text-amber-300 px-2 py-0.5 rounded font-bold">
              Teslim: {executionResult.targetDomain}
            </span>
          </div>
        </div>
      )}

      {/* CANLI DAĞITIM MÜHÜR VE SAĞLIK ÇUBUĞU */}
      <div className="p-3 bg-slate-900 text-slate-300 rounded-xl flex flex-wrap items-center justify-between gap-3 text-xs font-mono">
        <div className="flex items-center space-x-2">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
          <span>
            Aktif Protokol: <strong className="text-amber-400">MIOS-EYZA-CORE-002</strong> · Hedef: <strong className="text-emerald-300">{activeTarget}</strong>
          </span>
        </div>
        <div className="flex items-center space-x-3 text-[11px] text-slate-400">
          <span>Siper Pasaportu: <strong className="text-white">{activePassport.tier} ({activePassport.passportId})</strong></span>
          <span>•</span>
          <span>CFEL Durumu: <strong className="text-emerald-400">MERKLE_NOTERİ_DEVREDE</strong></span>
        </div>
      </div>
    </div>
  );
};
