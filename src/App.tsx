import React, { useState, useMemo } from 'react';
import { 
  TabType, 
  Master, 
  Apprentice, 
  TaskItem, 
  MemoryLogItem, 
  MediaItem, 
  FederatedDomain, 
  TenantAccount, 
  CampaignData, 
  EyzaAgentState, 
  CfelAuditLog 
} from './types';
import { 
  getStoredMasters, 
  saveMasters, 
  getStoredDomains, 
  saveDomains, 
  getStoredMedia, 
  saveMedia, 
  getStoredTenants, 
  saveTenants, 
  getStoredThreshold, 
  saveThreshold, 
  recordWorkToMasterApprentice, 
  addApprenticeCase,
  resetApprenticesToZeroKm 
} from './services/db';
import { SovereignAudioEngine } from './services/audioEngine';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { GorevTab } from './components/GorevTab';
import { GorselTab } from './components/GorselTab';
import { VideoTab } from './components/VideoTab';
import { MucizeFmTab } from './components/MucizeFmTab';
import { DjMixerTab } from './components/DjMixerTab';
import { MedyaTab } from './components/MedyaTab';
import { ReklamTab } from './components/ReklamTab';
import { DomainTab } from './components/DomainTab';
import { AiTab } from './components/AiTab';
import { EyzaTab } from './components/EyzaTab';
import { RejiModal } from './components/RejiModal';
import { ApprenticeDetailModal } from './components/ApprenticeDetailModal';
import { MiosAuthorityModal } from './components/MiosAuthorityModal';
import { MiosModuleMatrixModal } from './components/MiosModuleMatrixModal';
import { MiosAgentInventoryModal } from './components/MiosAgentInventoryModal';
import { getStoredSiperPassport, saveSiperPassport, SiperPassport } from './services/miosPassportService';

export default function App() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [activeTab, setActiveTab] = useState<TabType>('gorev');

  // Metrikler
  const [totalTasks, setTotalTasks] = useState(13);
  const [ethicalScore, setEthicalScore] = useState(94);
  const [modulesCount] = useState(58);
  const [totalLearnings, setTotalLearnings] = useState(25);
  const [reinforceCount, setReinforceCount] = useState(48);
  const [threshold, setThresholdState] = useState(getStoredThreshold());
  
  // MIOS Siper Pasaportu & Modül Matrisi & Ajan Envanteri Modalları
  const [activePassport, setActivePassport] = useState<SiperPassport>(getStoredSiperPassport());
  const [isMiosAuthorityModalOpen, setIsMiosAuthorityModalOpen] = useState(false);
  const [isModuleMatrixModalOpen, setIsModuleMatrixModalOpen] = useState(false);
  const [isAgentInventoryModalOpen, setIsAgentInventoryModalOpen] = useState(false);

  const handleUpdatePassport = (p: SiperPassport) => {
    setActivePassport(p);
    saveSiperPassport(p);
  };

  // Kırmızı İkaz Sinyalizasyon State'leri
  const [errorSignals, setErrorSignals] = useState<{
    radyo: string | null;
    gorsel: string | null;
    video: string | null;
    guvenlik: string | null;
  }>({
    radyo: null,
    gorsel: null,
    video: null,
    guvenlik: null
  });

  const setModulError = (modul: 'radyo' | 'gorsel' | 'video' | 'guvenlik', msg: string) => {
    setErrorSignals(prev => ({ ...prev, [modul]: msg }));
  };

  const clearModulError = (modul: 'radyo' | 'gorsel' | 'video' | 'guvenlik') => {
    setErrorSignals(prev => ({ ...prev, [modul]: null }));
  };

  // Ses Motoru
  const [isDucking, setIsDucking] = useState(false);
  const [masterVolume, setMasterVolume] = useState(0.85);
  const [isMuted, setIsMuted] = useState(false);

  const audioEngine = useMemo(() => {
    return new SovereignAudioEngine(
      (err) => {
        setModulError('radyo', err);
      },
      (ducking) => {
        setIsDucking(ducking);
      }
    );
  }, []);

  const handleVolumeChange = (vol: number) => {
    setMasterVolume(vol);
    audioEngine.setMasterVolume(vol);
  };

  const handleToggleMute = () => {
    const muted = audioEngine.toggleMute();
    setIsMuted(muted);
    return muted;
  };

  // 8 Usta & 64 Çırak State'i
  const [masters, setMasters] = useState<Master[]>(getStoredMasters());

  // 40 Domain Federasyonu
  const [domains, setDomains] = useState<FederatedDomain[]>(getStoredDomains());

  // SaaS Tenant Gateway
  const [tenants, setTenants] = useState<TenantAccount[]>(getStoredTenants());

  // Medya Kütüphanesi
  const [mediaItems, setMediaItems] = useState<MediaItem[]>(getStoredMedia());

  // Aktif Reklam Kampanyası (@mucizework Lansmanı)
  const [campaign, setCampaign] = useState<CampaignData>({
    id: 'camp-mucizework-01',
    name: 'MucizeWORK Ekosistem Lansmanı (@mucizework)',
    objective: 'Dönüşüm & 41 Domain Trafik Akışı',
    region: 'Türkiye (Global & Ulusal Federasyon)',
    dailyBudget: '1500',
    totalBudget: '15000',
    hook: 'Yapay zekâ değil, yaşayan işletim sistemi: 41 Domain ve 72 Ajan tek merkezde buluştu! @mucizework',
    desc: 'SpeakAndGo.tv, MIOS, Maymuncuk ve 41 federatif domain için TikTok, Instagram, Facebook, X, WhatsApp Business ve YouTube odaklı 360° lansman seti.',
    selectedChannels: [
      'TikTok (@mucizework)',
      'Instagram (@mucizework)',
      'Facebook (@mucizework)',
      'X / Twitter (@mucizework)',
      'WhatsApp Business (@mucizework)',
      'YouTube (@mucizework)',
      'Google Ads (@mucizework)'
    ],
    attachedMediaIds: ['med-1', 'med-2', 'med-3'],
    status: 'Taslak'
  });

  // Görevler
  const [tasks, setTasks] = useState<TaskItem[]>([
    {
      id: 13,
      title: 'EYZA Çoklu Usta Heyeti (#13)',
      time: '13.10.2026 02:16',
      status: 'Devam Ediyor',
      desc: "Komut: '[Resmî Lisans & Dağıtım]: 41 öz mülk domain ve @mucizework sosyal medya reklam köprüsü mühürlendi.' — Canlı tezgâhlara aktarıldı."
    },
    {
      id: 12,
      title: 'EYZA Çoklu Usta Heyeti (#12)',
      time: '13.10.2026 01:50',
      status: 'Tamamlandı',
      desc: "Komut: '[Kampanya Paketi]: Bursa Esnaf İndirimi 2026 - 360° Set | Günlük Bütçe: 500₺' — Görsel ve video tezgâhta işlendi."
    }
  ]);

  // Öğrenme Geçmişi (learn_memory.json)
  const [memoryLogs, setMemoryLogs] = useState<MemoryLogItem[]>([
    {
      id: 'mem-101',
      category: 'Automation / Federated Licensing',
      badge: '⭐ 100% 🔁 5x',
      text: '41 Resmî Domain (mucizework.com, speakandgo.tv, chatmios.fun, maymuncuk.online vb.) ve @mucizework resmî sosyal medya kanalları federasyon kütüğüne tescillendi.',
      date: '13.10.2026 02:00',
      note: 'Ahilik Lisans Mührü MZC-REG-v1 kilitlendi.'
    },
    {
      id: 'mem-102',
      category: 'Design & Visual Engineering',
      badge: '⭐ 95% 🔁 4x',
      text: 'Altın sarısı (#D97706) ve derin petrol (#0E3A4D) kontrast degrade standardı onaylandı. Tipografi Plus Jakarta Sans ve JetBrains Mono ile sınırlandırıldı.',
      date: '13.10.2026 01:40',
      note: 'Usta 4 Canvas afiş standardı.'
    }
  ]);

  // EYZA CFEL Güvenlik State'i
  const [agent, setAgent] = useState<EyzaAgentState>({
    tenant_id: 'TENANT_MUCIZE_BURSA_01',
    agent_id: 'MZC-AG-U07-001',
    ad: 'Bursa Osmangazi Reklam & Kitle Stajyeri #1',
    durum: 'ACTIVE',
    lisans_seviyesi: 'L0',
    iptal_edildi: false,
    guven_skoru: 0.94,
    ceza_puani: 0,
    tamamlanan_sinavlar: [{ sinav_kodu: 'SNV_ETIK_TEMEL', puan: 88 }]
  });

  const [cfelLogs, setCfelLogs] = useState<CfelAuditLog[]>([
    {
      id: 'cfel-1',
      type: 'WARN',
      text: '[CFEL_INIT] EYZA Fail-Closed denetleyici ve Merkle kökü hazırlandı.',
      time: '02:16:00',
      hash: 'cfel_root_0x8f2a'
    }
  ]);

  // Modallar
  const [selectedApprentice, setSelectedApprentice] = useState<Apprentice | null>(null);
  const [selectedMaster, setSelectedMaster] = useState<Master | null>(null);
  const [isRejiModalOpen, setIsRejiModalOpen] = useState(false);
  const [isSendingCommand, setIsSendingCommand] = useState(false);

  // Eşik Değişimi
  const handleThresholdChange = (newThresh: number) => {
    setThresholdState(newThresh);
    saveThreshold(newThresh);
  };

  // Usta Çırağına Canlı İş & Deneyim Kaydı
  const handleRecordWork = (masterId: number, title: string, category: string, details: string) => {
    const res = recordWorkToMasterApprentice(masterId, title, category, details);
    setMasters(getStoredMasters());
    setTotalLearnings(prev => prev + 1);
    setReinforceCount(prev => prev + 1);

    if (res.promoted) {
      const timeNow = new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
      const promoteLog: MemoryLogItem = {
        id: `mem-${Date.now()}`,
        category: 'Apprentice Promotion',
        badge: '🏆 TERFİ',
        text: `Çırak "${res.apprenticeName}" gerekli eşik deneyimini tamamlayarak "${res.newRank}" rütbesine terfi etti!`,
        date: `13.10.2026 ${timeNow}`,
        note: 'Ahilik terfi beratı verildi.'
      };
      setMemoryLogs(prev => [promoteLog, ...prev]);
    }
  };

  // Çırağa Manuel Vaka Ekleme (Modal üzerinden)
  const handleAddCaseToApprentice = (apprenticeId: string, caseTitle: string, category: string, details: string) => {
    const res = addApprenticeCase(apprenticeId, caseTitle, category, details);
    setMasters(getStoredMasters());
    if (res.updatedApprentice) {
      setSelectedApprentice({ ...res.updatedApprentice });
    }
    setTotalLearnings(prev => prev + 1);
    setReinforceCount(prev => prev + 1);
  };

  // 64 Stajyeri 0 KM Sıfırlama
  const handleResetApprentices = () => {
    const fresh = resetApprenticesToZeroKm();
    setMasters(fresh);
    handleAddCfelLog('OK', '64 Stajyer Ajan Ahilik Akdine göre 0 KM seviyesine sıfırlandı. 8 Usta göreve hazır.');
  };

  // Medya Kaydetme
  const handleSaveToMedia = (newItem: MediaItem) => {
    const updated = [newItem, ...mediaItems];
    setMediaItems(updated);
    saveMedia(updated);
  };

  // Medyayı Reklama İliştirme
  const handleAttachMediaToCampaign = (item: MediaItem) => {
    if (!campaign.attachedMediaIds.includes(item.id)) {
      setCampaign(prev => ({
        ...prev,
        attachedMediaIds: [...prev.attachedMediaIds, item.id]
      }));
    }
    setActiveTab('reklam');
  };

  const handleRemoveAttachedMedia = (id: string) => {
    setCampaign(prev => ({
      ...prev,
      attachedMediaIds: prev.attachedMediaIds.filter(mId => mId !== id)
    }));
  };

  // Yeni SaaS Tenant Ekleme
  const handleAddTenant = (t: TenantAccount) => {
    const updated = [t, ...tenants];
    setTenants(updated);
    saveTenants(updated);
  };

  // CFEL Adli Log Ekleme
  const handleAddCfelLog = (type: 'OK' | 'WARN' | 'ERR', text: string, hash: string = '', nonce: string = '') => {
    const time = new Date().toLocaleTimeString('tr-TR');
    const newLog: CfelAuditLog = {
      id: `cfel-${Date.now()}-${Math.random()}`,
      type,
      text,
      time,
      hash,
      nonce
    };
    setCfelLogs(prev => [newLog, ...prev]);
  };

  // Komut Gönderme
  const handleFireCommand = (cmdText: string, priority: 'normal' | 'high' | 'urgent' = 'high') => {
    if (!cmdText.trim()) return;
    setIsSendingCommand(true);

    setTimeout(() => {
      setIsSendingCommand(false);
      const newTaskId = totalTasks + 1;
      const timeNow = '13.10.2026 ' + new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });

      setTotalTasks(newTaskId);
      setTotalLearnings(prev => prev + 1);
      setReinforceCount(prev => prev + 1);

      const newTask: TaskItem = {
        id: newTaskId,
        title: `EYZA Çoklu Usta Heyeti (#${newTaskId})`,
        time: timeNow,
        status: 'Devam Ediyor',
        desc: `Komut: "${cmdText}" — Ayrıştırma yapıldı; 8 usta ve 64 çırak tezgâhlara dağıtıldı.`,
        priority
      };

      const newMemLog: MemoryLogItem = {
        id: `mem-${Date.now()}`,
        category: 'Automation / Command Dispatch',
        badge: priority === 'urgent' ? '🔴 ACİL' : '⭐ 98%',
        text: `Çırak Dinlemesi: "${cmdText.substring(0, 95)}..." — Ahilik hafızasına kaydedildi.`,
        date: timeNow,
        note: 'EYZA ders kaydı açıldı.'
      };

      setTasks(prev => [newTask, ...prev]);
      setMemoryLogs(prev => [newMemLog, ...prev]);

      // Rastgele bir ustaya vaka işle
      handleRecordWork(1, 'Merkez 1 Reji Emri İcra Edildi', 'Reji & Sistem', cmdText);
    }, 350);
  };

  const attachedMediaObjects = useMemo(() => {
    return mediaItems.filter(m => campaign.attachedMediaIds.includes(m.id));
  }, [mediaItems, campaign.attachedMediaIds]);

  return (
    <div className="flex min-h-screen bg-[#F8FAFC] text-slate-800">
      {/* SOL YAN MENÜ */}
      <Sidebar
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        errorSignals={errorSignals}
      />

      {/* SAĞ ÇALIŞMA ALANI */}
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        {/* Üst Başlık Çubuğu */}
        <Header
          activeTab={activeTab}
          isDucking={isDucking}
          masterVolume={masterVolume}
          onVolumeChange={handleVolumeChange}
          onToggleMute={handleToggleMute}
          isMuted={isMuted}
          onOpenRejiModal={() => setIsRejiModalOpen(true)}
          onOpenMiosAuthorityModal={() => setIsMiosAuthorityModalOpen(true)}
          onOpenModuleMatrixModal={() => setIsModuleMatrixModalOpen(true)}
          onOpenAgentInventoryModal={() => setIsAgentInventoryModalOpen(true)}
          passportTier={activePassport.tier}
          hasErrors={Boolean(errorSignals.radyo || errorSignals.gorsel || errorSignals.video || errorSignals.guvenlik)}
          activeErrorText={errorSignals.radyo || errorSignals.gorsel || errorSignals.video || errorSignals.guvenlik}
        />

        {/* DÖRT GENEL METRİK KARTI */}
        <div className="px-6 pt-5">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5">
            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm hover:border-amber-300 transition">
              <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-slate-400">
                <span>Toplam Görev</span>
                <span className="text-base">📋</span>
              </div>
              <div className="text-3xl font-black text-slate-900 mt-1">{totalTasks}</div>
              <div className="text-xs text-emerald-600 font-bold mt-1">✓ Canlı icra ve takipte</div>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm hover:border-amber-300 transition">
              <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-slate-400">
                <span>Aktif Asistan</span>
                <span className="text-base">👥</span>
              </div>
              <div className="text-3xl font-black text-slate-900 mt-1">72 Ajan</div>
              <div className="text-xs text-amber-600 font-bold mt-1">8 Usta + 64 Çırak Kadrosu</div>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm hover:border-amber-300 transition">
              <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-slate-400">
                <span>Etik Güven Skoru</span>
                <span className="text-base">⭐</span>
              </div>
              <div className="text-3xl font-black text-slate-900 mt-1">{ethicalScore}%</div>
              <div className="text-xs text-blue-600 font-bold mt-1">%0 Tolerans & Sapma Barajı</div>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm hover:border-amber-300 transition">
              <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-slate-400">
                <span>Command Center</span>
                <span className="text-base">🎛️</span>
              </div>
              <div className="text-3xl font-black text-slate-900 mt-1">{modulesCount} Modül</div>
              <div className="text-xs text-indigo-600 font-bold mt-1">56 Yerel + 2 Uzak (SaaS & Web)</div>
            </div>
          </div>
        </div>

        {/* KOMUTA MERKEZİ HIZLI KONTROL BARLARI (DOMAİNLER & RADYOLAR KÜMELERİ) */}
        <div className="px-6 pt-4">
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
              <div className="flex items-center space-x-2">
                <span className="text-xs font-black text-slate-800 uppercase tracking-wide flex items-center space-x-1.5">
                  <span>🎛️</span>
                  <span>KOMUTA MERKEZİ HIZLI YÖNETİM BAR</span>
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 bg-amber-50 text-amber-900 rounded font-bold border border-amber-200">
                  Federatif Canlı Hatlar
                </span>
              </div>
              <div className="text-[11px] font-mono text-slate-400">
                Resmî Mülkiyet: <strong className="text-amber-600">@mucizework</strong> · 41 Domain & 72 Ajan
              </div>
            </div>

            {/* DOMAIN FEDERASYONU BUTONLARI (41 DOMAIN KÜMELERİ) */}
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="text-[11px] font-black text-slate-500 uppercase tracking-wider mr-1 flex items-center space-x-1">
                <span>🌐</span>
                <span>Domainler (41):</span>
              </span>
              <button
                onClick={() => setActiveTab('domain')}
                className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-amber-400 font-extrabold rounded-xl border border-slate-700 transition flex items-center space-x-1.5 shadow-sm active:scale-95"
              >
                <span>🌐</span>
                <span>Tüm Domainler (41)</span>
              </button>
              <button
                onClick={() => setActiveTab('domain')}
                className="px-3 py-1.5 bg-slate-50 hover:bg-amber-50 hover:border-amber-300 text-slate-800 font-bold rounded-xl border border-slate-200 transition flex items-center space-x-1 active:scale-95"
              >
                <span>⚡</span>
                <span>Omurga & MIOS (5)</span>
              </button>
              <button
                onClick={() => setActiveTab('domain')}
                className="px-3 py-1.5 bg-slate-50 hover:bg-amber-50 hover:border-amber-300 text-slate-800 font-bold rounded-xl border border-slate-200 transition flex items-center space-x-1 active:scale-95"
              >
                <span>📡</span>
                <span>SpeakAndGo Federasyonu (17)</span>
              </button>
              <button
                onClick={() => setActiveTab('domain')}
                className="px-3 py-1.5 bg-slate-50 hover:bg-amber-50 hover:border-amber-300 text-slate-800 font-bold rounded-xl border border-slate-200 transition flex items-center space-x-1 active:scale-95"
              >
                <span>🤖</span>
                <span>Mucize & GPT AI (10)</span>
              </button>
              <button
                onClick={() => setActiveTab('domain')}
                className="px-3 py-1.5 bg-slate-50 hover:bg-amber-50 hover:border-amber-300 text-slate-800 font-bold rounded-xl border border-slate-200 transition flex items-center space-x-1 active:scale-95"
              >
                <span>🛒</span>
                <span>E-Ticaret & Parsel (9)</span>
              </button>
            </div>

            {/* RADYO VE CANLI SES BUTONLARI */}
            <div className="flex flex-wrap items-center gap-2 text-xs pt-2 border-t border-slate-100">
              <span className="text-[11px] font-black text-slate-500 uppercase tracking-wider mr-1 flex items-center space-x-1">
                <span>📻</span>
                <span>Radyolar & DJ:</span>
              </span>
              <button
                onClick={() => {
                  setActiveTab('radyo');
                  audioEngine.startMucizeFmVirtual();
                }}
                className="px-3 py-1.5 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 text-white font-extrabold rounded-xl shadow-sm transition flex items-center space-x-1.5 active:scale-95"
              >
                <span>🔴</span>
                <span>mucizeFM (104.8 MHz Canlı)</span>
              </button>
              <button
                onClick={() => setActiveTab('dj')}
                className="px-3 py-1.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 text-white font-extrabold rounded-xl shadow-sm transition flex items-center space-x-1.5 active:scale-95"
              >
                <span>🎛️</span>
                <span>PRO DJ Konsolu (Deck A/B)</span>
              </button>
              <button
                onClick={() => {
                  setActiveTab('dj');
                  audioEngine.playStreamA('https://listen.powerapp.com.tr/powerfm/mpeg/icecast.audio');
                }}
                className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl border border-slate-200 transition flex items-center space-x-1 active:scale-95"
              >
                <span>🎵</span>
                <span>Power FM</span>
              </button>
              <button
                onClick={() => {
                  setActiveTab('dj');
                  audioEngine.playStreamB('https://listen.powerapp.com.tr/powerturk/mpeg/icecast.audio');
                }}
                className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl border border-slate-200 transition flex items-center space-x-1 active:scale-95"
              >
                <span>🇹🇷</span>
                <span>Power Türk</span>
              </button>
              <button
                onClick={() => {
                  setActiveTab('dj');
                  audioEngine.playStreamA('https://listen.radyofenomen.com/fenomen/128/icecast.audio');
                }}
                className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl border border-slate-200 transition flex items-center space-x-1 active:scale-95"
              >
                <span>⚡</span>
                <span>Fenomen FM</span>
              </button>
              <button
                onClick={() => {
                  setActiveTab('dj');
                  audioEngine.playStreamB('https://playerservices.streamtheworld.com/api/livestream-redirect/JOY_FMAAC.aac');
                }}
                className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl border border-slate-200 transition flex items-center space-x-1 active:scale-95"
              >
                <span>☕</span>
                <span>Joy FM</span>
              </button>
              <button
                onClick={handleResetApprentices}
                className="ml-auto px-3 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 font-bold rounded-xl transition flex items-center space-x-1 text-[11px]"
                title="Tüm 64 stajyeri 0 KM başlangıcına sıfırla"
              >
                <span>🎓</span>
                <span>64 Stajyer (0 KM Sıfırla)</span>
              </button>
            </div>
          </div>
        </div>

        {/* ANA SEKMELER İÇERİĞİ */}
        <main className="p-6 flex-1">
          {activeTab === 'gorev' && (
            <GorevTab
              masters={masters}
              tasks={tasks}
              onFireCommand={handleFireCommand}
              onOpenApprenticeDetail={(app, m) => {
                setSelectedApprentice(app);
                setSelectedMaster(m);
              }}
              isSending={isSendingCommand}
              onResetApprentices={handleResetApprentices}
              activePassport={activePassport}
              onRecordWork={handleRecordWork}
              onOpenMiosAuthorityModal={() => setIsMiosAuthorityModalOpen(true)}
              onOpenModuleMatrixModal={() => setIsModuleMatrixModalOpen(true)}
              onOpenAgentInventoryModal={() => setIsAgentInventoryModalOpen(true)}
            />
          )}

          {activeTab === 'gorsel' && (
            <GorselTab
              onSaveToMedia={handleSaveToMedia}
              onAttachToCampaign={handleAttachMediaToCampaign}
              onRecordWork={handleRecordWork}
              hasError={errorSignals.gorsel}
              onError={(msg) => setModulError('gorsel', msg)}
              onClearError={() => clearModulError('gorsel')}
            />
          )}

          {activeTab === 'video' && (
            <VideoTab
              onSaveToMedia={handleSaveToMedia}
              onAttachToCampaign={handleAttachMediaToCampaign}
              onRecordWork={handleRecordWork}
              hasError={errorSignals.video}
              onError={(msg) => setModulError('video', msg)}
              onClearError={() => clearModulError('video')}
            />
          )}

          {activeTab === 'radyo' && (
            <MucizeFmTab
              audioEngine={audioEngine}
              onSaveToMedia={handleSaveToMedia}
              onRecordWork={handleRecordWork}
              hasError={errorSignals.radyo}
            />
          )}

          {activeTab === 'dj' && (
            <DjMixerTab
              audioEngine={audioEngine}
              onRecordWork={handleRecordWork}
              hasError={errorSignals.radyo}
              onError={(msg) => setModulError('radyo', msg)}
              onClearError={() => clearModulError('radyo')}
            />
          )}

          {activeTab === 'medya' && (
            <MedyaTab
              mediaItems={mediaItems}
              audioEngine={audioEngine}
              onAttachToCampaign={handleAttachMediaToCampaign}
              onUploadMedia={handleSaveToMedia}
              onRecordWork={handleRecordWork}
            />
          )}

          {activeTab === 'reklam' && (
            <ReklamTab
              campaign={campaign}
              onUpdateCampaign={setCampaign}
              attachedMedia={attachedMediaObjects}
              onRemoveAttachedMedia={handleRemoveAttachedMedia}
              onRecordWork={handleRecordWork}
            />
          )}

          {activeTab === 'domain' && (
            <DomainTab
              domains={domains}
              tenants={tenants}
              onAddTenant={handleAddTenant}
              onRecordWork={handleRecordWork}
              onSelectDomainForCampaign={(targetDomain) => {
                setCampaign(prev => ({
                  ...prev,
                  name: `${targetDomain} Özelleştirilmiş Reklam Lansmanı (@mucizework)`,
                  hook: `${targetDomain} için 41 Domain Federasyon Destekli Canlı Reklam Çıkışı @mucizework`,
                  desc: `${targetDomain} öz mülk portu ve HLS canlı yayın beslemesi için TikTok, Instagram, Facebook, X ve Google Ads 360° dağıtım paketi.`
                }));
                setActiveTab('reklam');
              }}
              onGoToRadio={(targetDomain) => {
                setActiveTab('radyo');
              }}
            />
          )}

          {activeTab === 'ai' && (
            <AiTab
              totalLearnings={totalLearnings}
              reinforceCount={reinforceCount}
              threshold={threshold}
              onThresholdChange={handleThresholdChange}
              memoryLogs={memoryLogs}
              onRecordWork={handleRecordWork}
            />
          )}

          {activeTab === 'eyza' && (
            <EyzaTab
              agent={agent}
              onUpdateAgent={setAgent}
              logs={cfelLogs}
              onAddLog={handleAddCfelLog}
              onRecordWork={handleRecordWork}
            />
          )}
        </main>

        {/* ALT BİLGİ */}
        <footer className="bg-white border-t border-slate-200 py-3.5 px-6 text-center text-xs text-slate-400 mt-auto flex flex-wrap justify-between items-center gap-2">
          <span>
            © Speak and Go Limited • MucizeWORK — <strong>EYZA v1.0 SOVEREIGN</strong>
          </span>
          <span className="font-mono text-[11px]">
            72 Ajan (8 Usta + 64 Çırak) • 58 Modül • Web Audio API • 41 Resmî Domain • @mucizework
          </span>
        </footer>
      </div>

      {/* Çırak Detay ve Eğitim Modalı */}
      {selectedApprentice && selectedMaster && (
        <ApprenticeDetailModal
          apprentice={selectedApprentice}
          master={selectedMaster}
          onClose={() => {
            setSelectedApprentice(null);
            setSelectedMaster(null);
          }}
          onAddCase={handleAddCaseToApprentice}
        />
      )}

      {/* Canlı Reji Operatörü (Usta 1) Modalı */}
      <RejiModal
        isOpen={isRejiModalOpen}
        onClose={() => setIsRejiModalOpen(false)}
        onExecuteCommand={handleFireCommand}
      />

      {/* MIOS Tek Yönetim Otoritesi & Siper Pasaportu Modalı */}
      <MiosAuthorityModal
        isOpen={isMiosAuthorityModalOpen}
        onClose={() => setIsMiosAuthorityModalOpen(false)}
        activePassport={activePassport}
        onUpdatePassport={handleUpdatePassport}
        onRecordWork={handleRecordWork}
      />

      {/* 58 Modüllük Yönetim Yapısı & Çalışma Sözleşmesi Modalı */}
      <MiosModuleMatrixModal
        isOpen={isModuleMatrixModalOpen}
        onClose={() => setIsModuleMatrixModalOpen(false)}
        activePassport={activePassport}
        onRecordWork={handleRecordWork}
      />

      {/* 72 Ajanlık Envanter ve Sözleşme Modalı (8 Usta + 64 Çırak) */}
      <MiosAgentInventoryModal
        isOpen={isAgentInventoryModalOpen}
        onClose={() => setIsAgentInventoryModalOpen(false)}
        activePassport={activePassport}
        onRecordWork={handleRecordWork}
      />
    </div>
  );
}
