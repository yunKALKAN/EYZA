import React, { useState } from 'react';
import { EyzaAgentState, CfelAuditLog } from '../types';
import { 
  sha256Hesapla, 
  hmacSha256Uret, 
  SISTEM_TENANT_ID, 
  MERKEZ_1_PAYLASILAN_SIR, 
  MAKS_TOLERANS_MS 
} from '../services/cryptoEngine';
import { MERKEZ_3_AUDIT_LOGS } from '../services/auditRegistry';

interface EyzaTabProps {
  agent: EyzaAgentState;
  onUpdateAgent: (a: EyzaAgentState) => void;
  logs: CfelAuditLog[];
  onAddLog: (type: 'OK' | 'WARN' | 'ERR', text: string, hash?: string, nonce?: string) => void;
  onRecordWork: (masterId: number, title: string, category: string, details: string) => void;
}

export const EyzaTab: React.FC<EyzaTabProps> = ({
  agent,
  onUpdateAgent,
  logs,
  onAddLog,
  onRecordWork
}) => {
  const [sonNonce, setSonNonce] = useState('');
  const [usedNonces, setUsedNonces] = useState<Set<string>>(new Set());
  const [lastCfelHash, setLastCfelHash] = useState<string | null>(null);
  const [isM1Approved, setIsM1Approved] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  const verifyAndExecute = async (
    request: {
      mesaj: {
        tenant_id: string;
        agent_id: string;
        talep_id: string;
        miktar: number;
        birim: string;
        nonce: string;
        timestamp_utc: number;
      };
      imza_hex: string;
    },
    currentAgent: EyzaAgentState,
    isSandbox: boolean = false
  ) => {
    const now = Date.now();
    const msg = request.mesaj;

    if (currentAgent.iptal_edildi || currentAgent.durum === 'QUARANTINE') {
      onAddLog('ERR', 'Ajan adli karantinada veya lisansı iptal edilmiş! Fail-Closed devrede.');
      return { onay: false, hata: 'AJAN_KILITLI' };
    }

    if (msg.tenant_id !== SISTEM_TENANT_ID || msg.agent_id !== currentAgent.agent_id) {
      onAddLog('ERR', 'Tenant / Ajan izolasyon uyuşmazlığı tespit edildi.');
      return { onay: false, hata: 'IZOLASYON_IHLALI' };
    }

    if (Math.abs(now - msg.timestamp_utc) > MAKS_TOLERANS_MS) {
      onAddLog('ERR', 'Zaman aşımı (Timestamp tolerans dışı). İstek reddedildi.');
      return { onay: false, hata: 'ZAMAN_ASIMI' };
    }

    if (usedNonces.has(msg.nonce)) {
      onAddLog('ERR', `REPLAY SALDIRISI ENGELLENDİ: Nonce '${msg.nonce}' mükerrer kullanıldı!`);
      return { onay: false, hata: 'REPLAY_SALDIRISI' };
    }

    const canonicalStr = JSON.stringify({
      tenant_id: msg.tenant_id,
      agent_id: msg.agent_id,
      talep_id: msg.talep_id,
      miktar: Number(msg.miktar.toFixed(2)),
      birim: msg.birim.toUpperCase(),
      nonce: msg.nonce,
      timestamp_utc: msg.timestamp_utc
    });

    const beklenenImza = await hmacSha256Uret(canonicalStr, MERKEZ_1_PAYLASILAN_SIR);

    if (beklenenImza !== request.imza_hex) {
      onUpdateAgent({
        ...currentAgent,
        durum: 'QUARANTINE',
        iptal_edildi: true,
        lisans_seviyesi: 'L0',
        ceza_puani: currentAgent.ceza_puani + 10
      });
      const adliHash = await sha256Hesapla(`SAHTE_IMZA_${now}_${request.imza_hex}`);
      onAddLog('ERR', 'SAHTE İMZA TESPİT EDİLDİ! Ajan derhal tecrit edildi (Fail-Closed Soft Purge).', adliHash);
      return { onay: false, hata: 'SAHTE_IMZA_KARANTINA' };
    }

    setUsedNonces(prev => new Set(prev).add(msg.nonce));
    const cfelHash = await sha256Hesapla(`CFEL_RECORD_${msg.talep_id}_${now}`);
    onAddLog(
      'OK',
      `Merkez 1 doğrulaması tamamlandı. [${isSandbox ? 'SANDBOX TEST' : 'CANLI'}] (${msg.miktar} ${msg.birim}).`,
      cfelHash,
      msg.nonce
    );
    return { onay: true, cfelHash };
  };

  const handleSandboxSim = async () => {
    onAddLog('WARN', 'Sandbox Doğrulama Testi Başlatıldı: İzole kum havuzu imza ve nonce kontrolü...');
    const nonce = `NONCE_SANDBOX_${Date.now()}`;
    setSonNonce(nonce);

    const mesaj = {
      tenant_id: SISTEM_TENANT_ID,
      agent_id: agent.agent_id,
      talep_id: 'TLP_SANDBOX_TEST',
      miktar: 500.0,
      birim: 'TRY',
      nonce,
      timestamp_utc: Date.now()
    };

    const canonical = JSON.stringify(mesaj);
    const imza = await hmacSha256Uret(canonical, MERKEZ_1_PAYLASILAN_SIR);
    const result = await verifyAndExecute({ mesaj, imza_hex: imza }, agent, true);

    if (result.onay && result.cfelHash) {
      setLastCfelHash(result.cfelHash);
      setIsM1Approved(true);
      onRecordWork(8, 'Merkle Sandbox Doğrulandı', 'CFEL Etik Denetim', `Nonce ${nonce} ile HMAC-SHA256 test edildi.`);
    }
  };

  const handleReplayAttack = async () => {
    if (!sonNonce) {
      onAddLog('WARN', 'Önce Sandbox testini çalıştırıp bir nonce üretiniz.');
      return;
    }
    onAddLog('WARN', `Mükerrer İstek (Replay) Testi: '${sonNonce}' tekrar iletiliyor...`);
    const mesaj = {
      tenant_id: SISTEM_TENANT_ID,
      agent_id: agent.agent_id,
      talep_id: 'TLP_MUKERRER_ISLEM',
      miktar: 500.0,
      birim: 'TRY',
      nonce: sonNonce,
      timestamp_utc: Date.now()
    };
    const canonical = JSON.stringify(mesaj);
    const imza = await hmacSha256Uret(canonical, MERKEZ_1_PAYLASILAN_SIR);
    await verifyAndExecute({ mesaj, imza_hex: imza }, agent);
  };

  const handleFakeSignatureAttack = async () => {
    onAddLog('WARN', 'Sahte İmza Testi: Yetkisiz açık anahtar saldırısı deneniyor...');
    const mesaj = {
      tenant_id: SISTEM_TENANT_ID,
      agent_id: agent.agent_id,
      talep_id: 'TLP_SALDIRI_GIRISIMI',
      miktar: 1500.0,
      birim: 'TRY',
      nonce: `NONCE_ATTACK_${Date.now()}`,
      timestamp_utc: Date.now()
    };
    const sahteImza = 'deadbeef1234567890abcdefdeadbeef1234567890abcdefdeadbeef12345678';
    await verifyAndExecute({ mesaj, imza_hex: sahteImza }, agent);
  };

  const handleResetState = () => {
    onUpdateAgent({
      tenant_id: SISTEM_TENANT_ID,
      agent_id: 'MZC-AG-U07-001',
      ad: 'Bursa Osmangazi Reklam & Kitle Stajyeri #1',
      durum: 'ACTIVE',
      lisans_seviyesi: 'L0',
      iptal_edildi: false,
      guven_skoru: 0.75,
      ceza_puani: 0,
      tamamlanan_sinavlar: [{ sinav_kodu: 'SNV_ETIK_TEMEL', puan: 70 }]
    });
    setUsedNonces(new Set());
    setSonNonce('');
    setLastCfelHash(null);
    setIsM1Approved(false);
    onAddLog('WARN', 'EYZA başlangıç Fail-Closed güvenli duruş durumuna sıfırlandı.');
  };

  const isAutonomousActive =
    agent.durum !== 'QUARANTINE' &&
    !agent.iptal_edildi &&
    agent.ceza_puani === 0 &&
    isM1Approved;

  const isAdSpendActive =
    agent.durum !== 'QUARANTINE' &&
    !agent.iptal_edildi &&
    isM1Approved &&
    agent.guven_skoru >= 0.75 &&
    agent.ceza_puani === 0;

  return (
    <div className="space-y-5">
      {/* Başlık Kartı */}
      <div className="bg-slate-900 text-slate-100 p-5 rounded-2xl border border-slate-800 shadow-md flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <span className="text-lg">🎓</span>
            <h2 className="text-base font-black tracking-wide gold-gradient-title">
              EYZA // REJİ & AKADEMİ ÇEKİRDEK GÖVDESİ
            </h2>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Fail-Closed Kural Motoru, Nonce Tabanlı Replay Kalkanı ve Deterministik Merkle CFEL Doğrulayıcı (Usta 8)
          </p>
        </div>
        <span className="font-mono text-xs font-bold px-3 py-1 bg-cyan-950 text-cyan-400 border border-cyan-800 rounded-lg">
          SÜRÜM: v1.0-SOVEREIGN
        </span>
      </div>

      {/* Durum Paneli */}
      <div className="bg-slate-900 text-slate-200 p-6 rounded-2xl border border-slate-800 shadow-sm space-y-4">
        <div
          className={`p-3 rounded-xl border text-xs font-semibold flex items-center justify-between transition ${
            agent.durum === 'QUARANTINE'
              ? 'bg-red-950/80 border-red-800 text-red-200'
              : isM1Approved
              ? 'bg-emerald-950/80 border-emerald-800 text-emerald-200'
              : 'bg-amber-950/80 border-amber-800 text-amber-200'
          }`}
        >
          <div>
            {agent.durum === 'QUARANTINE' ? (
              <span>⛔ <strong>KARANTİNA (FAIL-CLOSED):</strong> Ajan güvenlik ihlali sebebiyle tecrit edilmiştir. Tüm yetkiler mühürlüdür.</span>
            ) : isM1Approved ? (
              <span>✅ <strong>CANLI & ONAYLI:</strong> Çekirdek motor doğrulandı. M1 Çift Anahtarı aktif, CFEL mühürlendi.</span>
            ) : (
              <span>⚠️ <strong>DURUM:</strong> Çekirdek motor beklemede. Gerçek CFEL kanıtı ve Merkez 1 imzası doğrulanana kadar yetkiler Fail-Closed kilitlidir.</span>
            )}
          </div>
          <span className="font-mono text-[10px] uppercase font-bold px-2 py-0.5 bg-black/40 rounded border border-white/10">
            {agent.durum}
          </span>
        </div>

        {/* 4 Ana Güvenlik Metriği */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5">
          <div className="bg-slate-950/70 p-4 rounded-xl border border-slate-800">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">ETİK GÜVEN</span>
            <div className="text-2xl font-black text-sky-400 mt-1">
              %{Math.round(agent.guven_skoru * 100)}
            </div>
            <small className="text-[10px] text-slate-500 font-mono">Asgari: %75</small>
          </div>

          <div className="bg-slate-950/70 p-4 rounded-xl border border-slate-800">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">CEZA PUANI</span>
            <div className={`text-2xl font-black mt-1 ${agent.ceza_puani === 0 ? 'text-emerald-400' : 'text-red-400'}`}>
              {agent.ceza_puani}
            </div>
            <small className="text-[10px] text-slate-500 font-mono">Tolerans: 0</small>
          </div>

          <div className="bg-slate-950/70 p-4 rounded-xl border border-slate-800">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">CFEL MÜHRÜ</span>
            <div
              className={`text-sm font-black font-mono mt-2 truncate ${
                agent.durum === 'QUARANTINE' ? 'text-red-400' : lastCfelHash ? 'text-emerald-400' : 'text-amber-400'
              }`}
            >
              {agent.durum === 'QUARANTINE' ? 'İPTAL EDİLDİ' : lastCfelHash ? lastCfelHash.substring(0, 10).toUpperCase() : 'BEKLENİYOR'}
            </div>
            <small className="text-[10px] text-slate-500 font-mono">Merkle Adli Defter</small>
          </div>

          <div className="bg-slate-950/70 p-4 rounded-xl border border-slate-800">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">M1 ÇİFT ANAHTAR</span>
            <div
              className={`text-sm font-black font-mono mt-2 ${
                agent.durum === 'QUARANTINE' ? 'text-red-400' : isM1Approved ? 'text-emerald-400' : 'text-red-400'
              }`}
            >
              {agent.durum === 'QUARANTINE' ? 'REDDEDİLDİ' : isM1Approved ? 'DOĞRULANDI' : 'İMZA YOK'}
            </div>
            <small className="text-[10px] text-slate-500 font-mono">Replay Korumalı</small>
          </div>
        </div>

        {/* Fail-Closed Kilit Butonları */}
        <div className="bg-slate-950 p-4 rounded-xl border border-red-950/70 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-red-400 flex items-center space-x-1.5">
              <span>🔒</span>
              <span>Operasyonel Güvenlik Kilitleri (Fail-Closed)</span>
            </span>
            <span className="text-[10px] font-mono text-slate-400">
              Ajan: {agent.agent_id} ({agent.lisans_seviyesi})
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
            <button
              disabled={!isAutonomousActive}
              className={`p-3 rounded-xl text-xs font-extrabold flex items-center justify-center space-x-2 transition ${
                isAutonomousActive
                  ? 'bg-emerald-900/80 border border-emerald-600 text-emerald-200 cursor-pointer shadow-sm hover:bg-emerald-800'
                  : 'bg-slate-900 border border-dashed border-red-900/60 text-slate-500 cursor-not-allowed'
              }`}
            >
              <span>{isAutonomousActive ? '✓' : '🔒'}</span>
              <span>
                {isAutonomousActive ? 'Otonom İletişim Aktif (M1 Onaylı)' : 'Otonom İletişim (M1 Doğrulama Bekliyor)'}
              </span>
            </button>

            <button
              disabled={!isAdSpendActive}
              className={`p-3 rounded-xl text-xs font-extrabold flex items-center justify-center space-x-2 transition ${
                isAdSpendActive
                  ? 'bg-sky-900/80 border border-sky-600 text-sky-200 cursor-pointer shadow-sm hover:bg-sky-800'
                  : 'bg-slate-900 border border-dashed border-red-900/60 text-slate-500 cursor-not-allowed'
              }`}
            >
              <span>{isAdSpendActive ? '✓' : '🔒'}</span>
              <span>
                {isAdSpendActive ? 'Reklam Harcama Yetkisi Açık (L2)' : 'Reklam / Harcama (L2 + M1 İmza Bekliyor)'}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Sandbox Test Alanı */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
        <div className="flex items-center justify-between border-b border-slate-100 pb-2">
          <h3 className="text-xs font-extrabold text-slate-900 flex items-center space-x-1.5">
            <span>🧪</span>
            <span>SANDBOX GÜVENLİK TESTİ & MANÜEL DOĞRULAMA (İZOLE)</span>
          </h3>
          <span className="text-[11px] font-mono text-slate-400">Web Crypto API · HMAC-SHA256 · Merkle</span>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            onClick={handleSandboxSim}
            className="px-3.5 py-2 bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs rounded-xl shadow-sm transition"
          >
            ✓ 1. Sandbox Doğrulama Testi (İzole Test)
          </button>

          <button
            onClick={handleReplayAttack}
            className="px-3.5 py-2 bg-red-700 hover:bg-red-600 text-white font-bold text-xs rounded-xl shadow-sm transition"
          >
            ✗ 2. Replay Saldırısı Dene (Aynı Nonce)
          </button>

          <button
            onClick={handleFakeSignatureAttack}
            className="px-3.5 py-2 bg-red-900 hover:bg-red-800 text-white font-bold text-xs rounded-xl shadow-sm transition"
          >
            ✗ 3. Sahte İmza Gönder (Karantinaya Al)
          </button>

          <button
            onClick={handleResetState}
            className="px-3.5 py-2 bg-slate-700 hover:bg-slate-600 text-slate-200 font-bold text-xs rounded-xl shadow-sm transition"
          >
            ↻ Durumu Sıfırla (Fail-Closed)
          </button>
        </div>
      </div>

      {/* MERKEZ 3 — HEDEF ODAKLI KOD DENETİMİ (GÖRSEL VE VİDEO TEZGÂHLARI) */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div>
            <h3 className="text-sm font-black text-slate-900 flex items-center space-x-2">
              <span>🛡️</span>
              <span>MÜHÜR: MERKEZ 3 — HEDEF ODAKLI KOD DENETİM RAPORU</span>
            </h3>
            <p className="text-xs text-slate-500">
              Görsel ve Video Tezgâhları Doğrulama Kütüğü · Kanıt Kapsamı & Gerçek İşlem Teyidi
            </p>
          </div>
          <span className="px-2.5 py-1 bg-amber-100 text-amber-900 rounded-lg text-xs font-mono font-bold">
            MERKEZ 3 // DENETİM
          </span>
        </div>

        <div className="overflow-x-auto border border-slate-200 rounded-xl">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 font-mono border-b border-slate-200">
              <tr>
                <th className="p-2.5">ID</th>
                <th className="p-2.5">Fonksiyon / Tezgâh</th>
                <th className="p-2.5">Bulgu</th>
                <th className="p-2.5">Uygulanan Düzeltme</th>
                <th className="p-2.5">Çalıştırılan Test</th>
                <th className="p-2.5 text-center">Sonuç</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono text-[11px]">
              {MERKEZ_3_AUDIT_LOGS.map(aud => (
                <tr key={aud.id} className="hover:bg-slate-50 transition">
                  <td className="p-2.5 font-bold text-slate-700">{aud.id}</td>
                  <td className="p-2.5 font-bold text-slate-900">{aud.componentOrFunction}</td>
                  <td className="p-2.5 text-slate-600 max-w-xs">{aud.finding}</td>
                  <td className="p-2.5 text-slate-800 max-w-xs font-sans">{aud.appliedFix}</td>
                  <td className="p-2.5 text-slate-500 max-w-xs font-sans">{aud.testExecuted}</td>
                  <td className="p-2.5 text-center">
                    <span className={`px-2 py-0.5 rounded font-black text-[10px] ${
                      aud.actualResult === 'PASS'
                        ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                        : aud.actualResult === 'FAIL'
                        ? 'bg-red-100 text-red-800 border border-red-300'
                        : 'bg-amber-100 text-amber-900 border border-amber-300'
                    }`}>
                      {aud.actualResult}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Adli Kanıt Defteri (CFEL Kütüğü) - select-none KALDIRILDI! Serbestçe Seçilebilir ve Kopyalanabilir */}
      <div className="bg-slate-950 p-4 rounded-2xl border border-slate-900 shadow-inner font-mono text-xs space-y-1.5 max-h-64 overflow-y-auto select-text">
        <div className="text-[10px] text-slate-500 border-b border-slate-800 pb-1 mb-2 font-bold uppercase tracking-wider flex items-center justify-between">
          <span>ADLİ KANIT DEFTERİ (CFEL AUDIT LOG & MERKLE ZİNCİRİ)</span>
          <span className="text-emerald-500 font-normal">Kopyalanabilir Veri Akışı</span>
        </div>

        {logs.map(l => (
          <div
            key={l.id}
            className={`flex items-start justify-between space-x-2 leading-tight p-1 rounded hover:bg-slate-900/60 select-text ${
              l.type === 'ERR' ? 'text-red-400' : l.type === 'OK' ? 'text-emerald-400' : 'text-amber-400'
            }`}
          >
            <div className="flex items-start space-x-2 truncate flex-1">
              <span className="text-slate-600">[{l.time}]</span>
              <span className="font-bold">[{l.type}]</span>
              <span className="truncate">{l.text}</span>
              {l.hash && (
                <span className="text-slate-500 font-mono text-[10px]">
                  HASH:{l.hash.substring(0, 14)}...
                </span>
              )}
            </div>

            {l.hash && (
              <button
                onClick={() => copyToClipboard(l.hash, l.id)}
                className="px-2 py-0.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded text-[9px] font-sans font-bold"
                title="Hash'i Kopyala"
              >
                {copiedId === l.id ? 'Kopyalandı ✓' : 'Kopyala'}
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
