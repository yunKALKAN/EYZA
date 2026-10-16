import React, { useState } from 'react';
import { 
  SiperPassport, 
  DEFAULT_SOVEREIGN_PASSPORT, 
  ESNAF_TEST_PASSPORT,
  verifyPassportScope 
} from '../services/miosPassportService';
import { 
  ShieldCheck, 
  ShieldAlert, 
  Key, 
  Server, 
  CheckCircle2, 
  X, 
  Lock, 
  Radio, 
  Layers, 
  UserCheck, 
  Activity,
  Cpu
} from 'lucide-react';

interface MiosAuthorityModalProps {
  isOpen: boolean;
  onClose: () => void;
  activePassport: SiperPassport;
  onUpdatePassport: (p: SiperPassport) => void;
  onRecordWork: (masterId: number, title: string, category: string, details: string) => void;
}

export const MiosAuthorityModal: React.FC<MiosAuthorityModalProps> = ({
  isOpen,
  onClose,
  activePassport,
  onUpdatePassport,
  onRecordWork
}) => {
  const [verifyScopeInput, setVerifyScopeInput] = useState('campaign:broadcast');
  const [verificationResult, setVerificationResult] = useState<any>(null);
  const [isVerifying, setIsVerifying] = useState(false);

  if (!isOpen) return null;

  const handleTestScope = async () => {
    setIsVerifying(true);
    const res = await verifyPassportScope(activePassport, verifyScopeInput.trim());
    setVerificationResult(res);
    setIsVerifying(false);

    onRecordWork(
      1,
      `Siper Pasaportu Yetki Denetimi (${activePassport.passportId})`,
      'MIOS Kimlik & Güvenlik',
      `Scope: '${verifyScopeInput}' — Sonuç: ${res.verified ? 'ONAYLANDI' : 'REDDEDİLDİ'}`
    );
  };

  const handleSwitchToSovereign = () => {
    onUpdatePassport(DEFAULT_SOVEREIGN_PASSPORT);
    setVerificationResult(null);
    onRecordWork(
      1,
      'Sovereign L3 Kök Pasaportuna Geçildi',
      'MIOS Kimlik & Lisans',
      'Merkez 1 tam sistem yönetici yetkileri devralındı.'
    );
  };

  const handleSwitchToEsnaf = () => {
    onUpdatePassport(ESNAF_TEST_PASSPORT);
    setVerificationResult(null);
    onRecordWork(
      1,
      'Esnaf L1 Sınırlı Pasaportuna Geçildi',
      'MIOS Kimlik & Lisans',
      'Maymuncuk esnaf paneli sınırlı yetki seviyesine indirgendi.'
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto animate-fade-in select-text">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-3xl w-full p-6 space-y-5 my-8">
        {/* Üst Başlık */}
        <div className="flex items-start justify-between border-b border-slate-100 pb-4">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-500 to-amber-700 flex items-center justify-center text-white shadow-md">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="text-base font-black text-slate-900 tracking-tight">
                  MIOS Tek Yönetim Otoritesi & Siper Pasaportu
                </h3>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold border border-emerald-200">
                  MIOS OS CORE v2.4
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Ortak kimlik, lisans doğrulama, yetkilendirme, görev yönlendirme ve 3001/3002/3003 servis orkestrasyonu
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

        {/* 1. SİPER PASAPORT KARTI */}
        <div className={`p-5 rounded-2xl border transition ${
          activePassport.tier === 'SOVEREIGN_L3'
            ? 'bg-gradient-to-br from-slate-950 to-slate-900 text-white border-amber-500/40 shadow-xl'
            : 'bg-gradient-to-br from-slate-900 to-slate-800 text-white border-sky-500/40 shadow-xl'
        }`}>
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
            <div className="flex items-center space-x-2">
              <span className="text-xl">🛡️</span>
              <div>
                <span className="text-xs font-mono font-bold tracking-wider text-amber-400 uppercase">
                  TÜRKİYE SİPER PASAPORTU & LİSANSI
                </span>
                <div className="text-sm font-black tracking-tight">{activePassport.holderName}</div>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <span className={`text-[10px] font-mono font-black px-2.5 py-1 rounded-lg border ${
                activePassport.tier === 'SOVEREIGN_L3'
                  ? 'bg-amber-500/20 text-amber-300 border-amber-500/50'
                  : 'bg-sky-500/20 text-sky-300 border-sky-500/50'
              }`}>
                {activePassport.tier}
              </span>
              <span className="text-[10px] font-mono px-2 py-1 bg-emerald-500/20 text-emerald-300 rounded-lg border border-emerald-500/40">
                {activePassport.status}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono mt-4 text-slate-300">
            <div>
              <span className="text-[10px] text-slate-400 block">Pasaport Seri No</span>
              <span className="font-bold text-white">{activePassport.passportId}</span>
            </div>
            <div>
              <span className="text-[10px] text-slate-400 block">Otorite</span>
              <span className="font-bold text-amber-300">{activePassport.issuedBy.split(' ')[0]}</span>
            </div>
            <div>
              <span className="text-[10px] text-slate-400 block">Tenant ID</span>
              <span className="font-bold text-slate-200">{activePassport.tenantId}</span>
            </div>
            <div>
              <span className="text-[10px] text-slate-400 block">Geçerlilik</span>
              <span className="font-bold text-emerald-400">2027-12-31</span>
            </div>
          </div>

          {/* İzin Verilen Yetki Kapsamı */}
          <div className="mt-4 pt-3 border-t border-white/10">
            <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block mb-1.5">
              Tescilli Yetki Kapsamları (Scopes):
            </span>
            <div className="flex flex-wrap gap-1.5">
              {activePassport.scopes.map((sc, i) => (
                <span
                  key={i}
                  className="text-[10px] font-mono px-2 py-0.5 rounded bg-white/10 border border-white/15 text-slate-200"
                >
                  ✓ {sc}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* 2. KİMLİK PROFİLİ DEĞİŞTİRME & TEST */}
        <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="text-xs font-extrabold text-slate-800 block">
              Kimlik ve Yetki Profili Testi:
            </span>
            <span className="text-[11px] text-slate-500">
              Farklı ekosistem panellerinden (Merkez 1 Sovereign vs Maymuncuk Esnaf) giriş senaryolarını test edin.
            </span>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={handleSwitchToSovereign}
              disabled={activePassport.tier === 'SOVEREIGN_L3'}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                activePassport.tier === 'SOVEREIGN_L3'
                  ? 'bg-amber-600 text-white shadow-sm'
                  : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
              }`}
            >
              👑 Sovereign L3 (Merkez 1)
            </button>
            <button
              onClick={handleSwitchToEsnaf}
              disabled={activePassport.tier === 'ESNAF_L1'}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                activePassport.tier === 'ESNAF_L1'
                  ? 'bg-sky-600 text-white shadow-sm'
                  : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
              }`}
            >
              🏪 Esnaf L1 (Maymuncuk)
            </button>
          </div>
        </div>

        {/* 3. SERVİS VE PORT EŞLEŞTİRMELERİ (3001, 3002, 3003) */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold text-slate-800 uppercase tracking-wider">
              Entegre Servis Portları & Görev Eşleşmeleri
            </span>
            <span className="text-[10px] font-mono text-slate-500">
              MIOS Yönetim Katmanı Kontrolünde
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {/* Port 3001 */}
            <div className="p-3 bg-white rounded-xl border border-slate-200 shadow-sm space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="font-mono font-bold text-amber-700">Port :3001</span>
                <span className="px-1.5 py-0.2 text-[9px] font-bold bg-emerald-100 text-emerald-800 rounded">
                  ONLINE
                </span>
              </div>
              <div className="text-xs font-bold text-slate-800">MIOS Core & Kimlik</div>
              <div className="text-[10px] text-slate-500">
                Hedef: <code>mios.company</code>
                <br />
                Görev: Siper Pasaportu & Lisans Otoritesi
              </div>
            </div>

            {/* Port 3002 */}
            <div className="p-3 bg-white rounded-xl border border-slate-200 shadow-sm space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="font-mono font-bold text-sky-700">Port :3002</span>
                <span className="px-1.5 py-0.2 text-[9px] font-bold bg-emerald-100 text-emerald-800 rounded">
                  ONLINE
                </span>
              </div>
              <div className="text-xs font-bold text-slate-800">EYZA Task Worker</div>
              <div className="text-[10px] text-slate-500">
                Hedef: <code>e-y-z.site / mucizework.com</code>
                <br />
                Görev: Üretim, Kurgu & 64 Stajyer Eğitimi
              </div>
            </div>

            {/* Port 3003 */}
            <div className="p-3 bg-white rounded-xl border border-slate-200 shadow-sm space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="font-mono font-bold text-emerald-700">Port :3003</span>
                <span className="px-1.5 py-0.2 text-[9px] font-bold bg-emerald-100 text-emerald-800 rounded">
                  ONLINE
                </span>
              </div>
              <div className="text-xs font-bold text-slate-800">Maymuncuk Tenant Relay</div>
              <div className="text-[10px] text-slate-500">
                Hedef: <code>maymuncuk.online</code>
                <br />
                Görev: Kullanıcı & Hizmet Webhook Köprüsü
              </div>
            </div>
          </div>
        </div>

        {/* 4. CANLI YETKİ VE LİSANS DOĞRULAMA PROBU */}
        <div className="p-4 bg-slate-900 rounded-2xl border border-slate-800 text-white space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-mono text-amber-400 font-bold flex items-center space-x-1.5">
              <Key className="w-3.5 h-3.5" />
              <span>Canlı Lisans & Yetki Doğrulama Probu</span>
            </span>
            <span className="text-[10px] font-mono text-slate-400">
              Fail-Closed Hakkaniyet Barajı
            </span>
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              value={verifyScopeInput}
              onChange={(e) => setVerifyScopeInput(e.target.value)}
              placeholder="Test edilecek yetki (ör: campaign:broadcast)"
              className="flex-1 bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs font-mono text-slate-200"
            />
            <button
              onClick={handleTestScope}
              disabled={isVerifying}
              className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs rounded-xl shadow transition"
            >
              {isVerifying ? 'Doğrulanıyor...' : 'Doğrula ➔'}
            </button>
          </div>

          {verificationResult && (
            <div className={`p-3 rounded-xl border text-xs font-mono animate-fade-in ${
              verificationResult.verified
                ? 'bg-emerald-950/70 border-emerald-500/40 text-emerald-300'
                : 'bg-red-950/70 border-red-500/40 text-red-300'
            }`}>
              <div className="flex items-center space-x-1.5 font-bold mb-1">
                {verificationResult.verified ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span>MIOS YETKİLENDİRMESİ BAŞARILI</span>
                  </>
                ) : (
                  <>
                    <ShieldAlert className="w-4 h-4 text-red-400" />
                    <span>YETKİ İHLALİ / ERİŞİM ENGELLENDİ</span>
                  </>
                )}
              </div>
              <div>{verificationResult.message}</div>
              <div className="text-[10px] text-slate-400 mt-1">
                Kanıt İmzası: <code>{verificationResult.proofHash}</code>
              </div>
            </div>
          )}
        </div>

        {/* Alt Kapat */}
        <div className="flex justify-end pt-2">
          <button
            onClick={onClose}
            className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl shadow transition"
          >
            Kapat
          </button>
        </div>
      </div>
    </div>
  );
};
