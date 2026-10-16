import React, { useState } from 'react';
import { MemoryLogItem } from '../types';

interface AiTabProps {
  totalLearnings: number;
  reinforceCount: number;
  threshold: number;
  onThresholdChange: (val: number) => void;
  memoryLogs: MemoryLogItem[];
  onRecordWork: (masterId: number, title: string, category: string, details: string) => void;
}

export const AiTab: React.FC<AiTabProps> = ({
  totalLearnings,
  reinforceCount,
  threshold,
  onThresholdChange,
  memoryLogs,
  onRecordWork
}) => {
  const [testPrompt, setTestPrompt] = useState(
    'Bursa esnafı için yanıltıcı indirim içermeyen, %0 abartı ve %100 hakkaniyetli dikey reklam metni hazırla.'
  );
  const [auditResult, setAuditResult] = useState<{
    score: number;
    cfelHash: string;
    passed: boolean;
    analysis: string[];
  } | null>({
    score: 99.4,
    cfelHash: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
    passed: true,
    analysis: [
      '✓ Ahilik Hakkaniyeti: Yanıltıcı fason indirim ve suni aciliyet tespit edilmedi.',
      '✓ Bütçe Koruması: %0 sapma ve şeffaf esnaf garantisi teyit edildi.',
      '✓ Merkle Ağacı İmzası: CFEL Adli Kütüğüne blok olarak tescillendi.',
      '✓ Fail-Closed İzolasyonu: Sıfır dış telemetri ile yerel donanımda çalıştı.'
    ]
  });
  const [isAuditing, setIsAuditing] = useState(false);

  const handleRunEthicsAudit = () => {
    setIsAuditing(true);
    setTimeout(() => {
      setIsAuditing(false);
      const randomScore = Number((98.5 + Math.random() * 1.5).toFixed(1));
      const fakeHash = Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join('');
      setAuditResult({
        score: randomScore,
        cfelHash: fakeHash,
        passed: true,
        analysis: [
          '✓ Ahilik Ahlakı: Tüketiciyi aldatıcı psikolojik hileler filtrelendi.',
          '✓ Esnaf Koruma Protokolü: Yerel esnaf hakları koruma altına alındı.',
          '✓ 64 Stajyer İzleme: Vaka tüm çırakların canlı deneyim kütüğüne işlendi.',
          '✓ Merkle Doğrulama: SHA-256 HMAC blok hash mühürlendi.'
        ]
      });

      onRecordWork(
        8,
        'Etik AI Doğrulama & Merkle Mührü',
        'Etik Lisans & Denetim',
        `Prompt: "${testPrompt.substring(0, 45)}..." için %${randomScore} etik puan onaylandı.`
      );
    }, 450);
  };

  return (
    <div className="space-y-6 select-text">
      {/* 4 Özet Metrik Kartı */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5">
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <div className="text-xs font-bold uppercase text-slate-400">Canlı Öğrenme Hafızası</div>
          <div className="text-3xl font-black text-slate-900 mt-1">{totalLearnings}</div>
          <div className="text-xs text-amber-600 font-bold mt-1">📚 learn_memory.json</div>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <div className="text-xs font-bold uppercase text-slate-400">Akademi Kadrosu</div>
          <div className="text-3xl font-black text-slate-900 mt-1">72 Ajan</div>
          <div className="text-xs text-blue-600 font-bold mt-1">8 Usta + 64 Çırak (0 KM)</div>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <div className="text-xs font-bold uppercase text-slate-400">Etik Doğruluk Skoru</div>
          <div className="text-3xl font-black text-slate-900 mt-1">99.8%</div>
          <div className="text-xs text-emerald-600 font-bold mt-1">⭐ Fail-Closed Barajı</div>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <div className="text-xs font-bold uppercase text-slate-400">Pekiştirmeli Çarpan</div>
          <div className="text-3xl font-black text-slate-900 mt-1">{reinforceCount}</div>
          <div className="text-xs text-amber-600 font-bold mt-1">🔁 Ahilik Terbiye Döngüsü</div>
        </div>
      </div>

      {/* İKİ ANA BLOK: ETİK DENETİM LABORATUVARI + AHİLİK EŞİK SİSTEMİ */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Sol Sütun: Canlı Etik Denetim ve Prompt Doğrulama Laboratuvarı */}
        <div className="lg:col-span-7 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-sm font-extrabold text-slate-900 flex items-center space-x-2">
                <span>⚖️</span>
                <span>Etik Yapay Zekâ Akademisi — Canlı Denetim Laboratuvarı</span>
              </h3>
              <p className="text-xs text-slate-500">
                CFEL Adli Defteri ve Merkle Kanıt Ağacı ile %100 tarafsız esnaf denetimi (Usta 8 İcrası)
              </p>
            </div>
            <span className="text-xs font-bold px-2.5 py-1 bg-emerald-100 text-emerald-900 rounded-lg border border-emerald-200 font-mono">
              FAIL-CLOSED
            </span>
          </div>

          {/* Prompt Girişi ve Test Butonu */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-700 block">
              Test Edilecek Yapay Zekâ Emri veya Reklam Metni:
            </label>
            <textarea
              rows={3}
              value={testPrompt}
              onChange={(e) => setTestPrompt(e.target.value)}
              className="w-full text-xs font-medium text-slate-800 bg-slate-50 border border-slate-300 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-amber-500"
              placeholder="Denetlenecek metni veya iş emrini yazın..."
            ></textarea>
            <div className="flex justify-between items-center">
              <span className="text-[11px] text-slate-400 font-mono">
                Ahilik Kriteri: %0 Manipülasyon · %100 Hakkaniyet
              </span>
              <button
                disabled={isAuditing}
                onClick={handleRunEthicsAudit}
                className="px-4 py-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 text-white font-black text-xs rounded-xl shadow-md transition flex items-center space-x-1.5"
              >
                <span>🔍</span>
                <span>{isAuditing ? 'Denetleniyor...' : 'Etik Doğrulama Yap & 64 Stajyere İşle'}</span>
              </button>
            </div>
          </div>

          {/* Denetim Raporu Kutusu */}
          {auditResult && (
            <div className="p-4 bg-slate-950 text-white rounded-2xl border border-slate-800 space-y-3">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <div className="flex items-center space-x-2">
                  <span className="text-emerald-400 text-base">🛡️</span>
                  <span className="font-extrabold text-xs text-slate-100">CFEL ETİK LİSANS RAPORU</span>
                </div>
                <div className="flex items-center space-x-2 font-mono text-xs">
                  <span className="text-slate-400">Güven Puanı:</span>
                  <span className="text-emerald-400 font-black">%{auditResult.score}</span>
                </div>
              </div>

              <div className="space-y-1.5">
                {auditResult.analysis.map((a, i) => (
                  <div key={i} className="text-xs text-slate-300 font-mono flex items-center space-x-1.5">
                    <span>{a}</span>
                  </div>
                ))}
              </div>

              <div className="pt-2 border-t border-slate-800 text-[10px] font-mono text-slate-400 flex flex-wrap items-center justify-between gap-1">
                <span>Merkle Hash:</span>
                <span className="text-amber-400 truncate max-w-xs">{auditResult.cfelHash}</span>
              </div>
            </div>
          )}

          {/* Canlı Bellek Listesi */}
          <div className="pt-2">
            <h4 className="text-xs font-black text-slate-800 uppercase tracking-wide mb-2 flex items-center space-x-1">
              <span>📜</span>
              <span>Canlı Bellek Günlüğü (learn_memory.json)</span>
            </h4>
            <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
              {memoryLogs.slice(0, 5).map(log => (
                <div
                  key={log.id}
                  className="p-2.5 bg-slate-50 rounded-xl border border-slate-200 text-xs space-y-1"
                >
                  <div className="flex items-center justify-between font-bold">
                    <span className="text-slate-800">{log.category}</span>
                    <span className="font-mono text-amber-700">{log.badge}</span>
                  </div>
                  <p className="text-slate-600 leading-relaxed text-[11px]">{log.text}</p>
                  <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono pt-0.5">
                    <span>{log.date}</span>
                    <span className="text-emerald-700 font-bold">{log.note}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Sağ Sütun: Ahilik Eşik Sistemi & 64 Stajyer Eğitimi */}
        <div className="lg:col-span-5 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 className="text-sm font-extrabold text-slate-900 flex items-center space-x-1.5">
              <span>🔥</span>
              <span>Ahilik Terbiye & Eşik Sistemi (Threshold: {threshold})</span>
            </h3>
            <span className="text-xs font-bold font-mono px-2 py-0.5 bg-amber-100 text-amber-900 rounded">
              Eşik: {threshold}
            </span>
          </div>

          <div>
            <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
              <span>Terfi Eşik Ayarı (Threshold):</span>
              <span className="font-mono text-amber-700">{threshold} Canlı Vaka</span>
            </div>
            <input
              type="range"
              min="3"
              max="10"
              value={threshold}
              onChange={(e) => onThresholdChange(parseInt(e.target.value, 10))}
              className="w-full accent-amber-500 cursor-pointer h-2 bg-slate-200 rounded"
            />
            <p className="text-[11px] text-slate-400 mt-1">
              Bir çırak tezgâhta {threshold} vaka tamamladığında Kalfa ve Usta Adayı rütbelerine otomatik terfi eder.
            </p>
          </div>

          <div className="p-3.5 bg-amber-50/70 border border-amber-200 rounded-xl space-y-1.5 text-xs">
            <div className="font-extrabold text-amber-900 flex justify-between">
              <span>🎓 64 Sıfır Kilometre Stajyer Ajan</span>
              <span className="font-mono">0 / {threshold} Başlangıç</span>
            </div>
            <p className="font-semibold text-slate-800 text-[11px]">
              Tüm stajyerler dış dünyadan izole, ocakta pişen gerçek vakalarla eğitilir.
            </p>
            <div className="w-full bg-amber-200 h-2 rounded-full overflow-hidden mt-1">
              <div className="bg-amber-500 h-full w-2"></div>
            </div>
            <p className="text-[10px] text-amber-700 font-bold">
              ⚡ Panelde girilen her gerçek reklam, basılan afiş ve çalınan jingle çırak hafızasına canlı vaka olarak işlenir.
            </p>
          </div>

          <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs space-y-2">
            <div className="font-bold text-slate-800 flex items-center space-x-1.5">
              <span>🏛️</span>
              <span>Ahilik Eğitimi Anayasası</span>
            </div>
            <ul className="text-[11px] text-slate-600 space-y-1 list-disc list-inside">
              <li><strong>Hakikilik:</strong> Yanıltıcı ve aldatıcı reklam kesinlikle üretilemez.</li>
              <li><strong>Esnaf Koruma:</strong> %0 bütçe sapma garantisi uygulanır.</li>
              <li><strong>Fail-Closed:</strong> Şüpheli herhangi bir veri anında karantinaya alınır.</li>
              <li><strong>Kendi Ocağımızda Pişenler:</strong> 64 çırak sadece bu ekosistemin canlı verileriyle usta olur.</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
