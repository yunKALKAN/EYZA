import { 
  Master, 
  Apprentice, 
  ApprenticeCase, 
  FederatedDomain, 
  TenantAccount, 
  MediaItem, 
  CampaignData, 
  TaskItem, 
  MemoryLogItem, 
  CfelAuditLog, 
  EyzaAgentState 
} from '../types';

const STORAGE_KEYS = {
  MASTERS: 'mucize_sovereign_masters_v3_zero_km',
  DOMAINS: 'mucize_sovereign_domains_v41',
  TENANTS: 'mucize_sovereign_tenants_v1',
  MEDIA: 'mucize_sovereign_media_v1',
  CAMPAIGNS: 'mucize_sovereign_campaigns_v1',
  TASKS: 'mucize_sovereign_tasks_v1',
  MEMORY_LOGS: 'mucize_sovereign_memory_logs_v1',
  CFEL_LOGS: 'mucize_sovereign_cfel_logs_v1',
  AGENT: 'mucize_sovereign_agent_v1',
  THRESHOLD: 'mucize_sovereign_threshold_v1'
};

// 8 Ustaya bağlı 64 Çırak tanımı — SIFIR KM (0 KM) BAŞLANGIÇ
const INITIAL_MASTER_TEMPLATES = [
  {
    id: 1,
    title: "1. Ana Beyin",
    role: "Orkestra Şefi",
    birim: "Reji & Sistem Yönetimi",
    desc: "Genel strateji, hedef belirleme ve 72 kişilik heyet koordinasyonu.",
    badge: "Reji Şefi",
    apprentices: [
      { name: "Reji Takipçisi", unit: "Reji Akışı", initialExp: 0 },
      { name: "Oturum Analisti", unit: "Oturumlar", initialExp: 0 },
      { name: "Sistem İzleyici", unit: "Kaynaklar", initialExp: 0 },
      { name: "Görev Dağıtıcı", unit: "İş Emri", initialExp: 0 },
      { name: "Eşik Süzgeci", unit: "Threshold", initialExp: 0 },
      { name: "Öncelik Kontrol", unit: "Broadcast", initialExp: 0 },
      { name: "Karar Arşivcisi", unit: "Hafıza", initialExp: 0 },
      { name: "Zaman Döngü Çırağı", unit: "Senkron", initialExp: 0 }
    ]
  },
  {
    id: 2,
    title: "2. Yaratıcı Yönetmen",
    role: "Kreatif DJ",
    birim: "PRO DJ & Ritim Mikseri",
    desc: "Kampanya hikayesi, slogan, kreatif kanca ve PRO DJ ritmi.",
    badge: "Kreatif",
    apprentices: [
      { name: "Kanca (Hook) Avcısı", unit: "Metin", initialExp: 0 },
      { name: "Slogan Kalıpçısı", unit: "Slogan", initialExp: 0 },
      { name: "Ritim Modülatörü", unit: "Deck Beat", initialExp: 0 },
      { name: "Beat Matcher", unit: "BPM Takip", initialExp: 0 },
      { name: "Kelime Filtresi", unit: "Yasak Kelime", initialExp: 0 },
      { name: "Etik Metin Kontrol", unit: "Metin Denetim", initialExp: 0 },
      { name: "Metrik Çözücü", unit: "Etkileşim", initialExp: 0 },
      { name: "Duygu Analizcisi", unit: "Tonlama", initialExp: 0 }
    ]
  },
  {
    id: 3,
    title: "3. Video Stüdyosu",
    role: "Prodüksiyon",
    birim: "Dikey Video Render Tezgâhı",
    desc: "0-3 sn hook, 9:16 dikey ve 16:9 yatay video kurguları.",
    badge: "Video Usta",
    apprentices: [
      { name: "9:16 Dikey Akış Çırağı", unit: "9:16 Kurgu", initialExp: 0 },
      { name: "16:9 Kadrajcı", unit: "16:9 Kurgu", initialExp: 0 },
      { name: "Sahne Geçiş Analisti", unit: "Cut/Fade", initialExp: 0 },
      { name: "B-Roll Planlayıcı", unit: "Ara Sahne", initialExp: 0 },
      { name: "Altyazı & Hook Dedektörü", unit: "Hook Yazı", initialExp: 0 },
      { name: "Işık & İklim Çırağı", unit: "Filtre", initialExp: 0 },
      { name: "Render Tahmincisi", unit: "İşlem Gücü", initialExp: 0 },
      { name: "Ses Senkronisti", unit: "Video Ses", initialExp: 0 }
    ]
  },
  {
    id: 4,
    title: "4. Yayın Yerleşimi",
    role: "Görsel Sanat",
    birim: "HTML5 Canvas Afiş Tezgâhı",
    desc: "Afiş, plakat, renk paleti (#f9c000 / #0E3A4D) ve bannerlar.",
    badge: "Sanat",
    apprentices: [
      { name: "Canvas Formatçısı", unit: "Canvas Çizim", initialExp: 0 },
      { name: "Renk Kontrast Denetmeni", unit: "Altın/Petrol", initialExp: 0 },
      { name: "Tipografi Stajyeri", unit: "Yazı Tipi", initialExp: 0 },
      { name: "Banner Ölçü Haritacısı", unit: "1:1 & 16:9", initialExp: 0 },
      { name: "Afiş QR Entegratörü", unit: "QR Kod", initialExp: 0 },
      { name: "Vitrin Bakış Analisti", unit: "Kompozisyon", initialExp: 0 },
      { name: "DPI & Çözünürlük Koruyucu", unit: "PNG Dışa Aktar", initialExp: 0 },
      { name: "Baskı Payı Kontrolcüsü", unit: "Kenarlık", initialExp: 0 }
    ]
  },
  {
    id: 5,
    title: "5. Ses Mühendisi",
    role: "Radyo / TTS",
    birim: "mucizeFM & Seslendirme",
    desc: "Metinden sese reklam, jingle ve 2 kanallı radyo otomasyonu.",
    badge: "Ses & Müzik",
    apprentices: [
      { name: "Jingle Ritim Eşitleyici", unit: "Pad Sampler", initialExp: 0 },
      { name: "Frekans EQ Kalibratörü", unit: "Canlı Stream", initialExp: 0 },
      { name: "TTS Ton & Diksiyon Takipçisi", unit: "Web Speech", initialExp: 0 },
      { name: "Yayın Arası Spot Dizici", unit: "Esnaf Spotu", initialExp: 0 },
      { name: "Dip Gürültü Filtrecisi", unit: "Mikrofon Ducking", initialExp: 0 },
      { name: "LUFS Normalizer", unit: "Ses Düzeyi", initialExp: 0 },
      { name: "Mikrofon Kompresörü", unit: "Anons Hattı", initialExp: 0 },
      { name: "Akış Bekçisi (Stream Sentry)", unit: "Akış Kontrol", initialExp: 0 }
    ]
  },
  {
    id: 6,
    title: "6. Medya ve Prodüksiyon Arşivcisi",
    role: "Depolama",
    birim: "Medya Merkezi & Yerel CDN",
    desc: "Ekran kayıtları, güvenli yerel CDN ve varlık yönetimi.",
    badge: "Arşiv",
    apprentices: [
      { name: "Codec Ayrıştırıcı", unit: "Video Codec", initialExp: 0 },
      { name: "Kayıp Medya İndeksçisi", unit: "Varlık Arama", initialExp: 0 },
      { name: "Ekran Görüntüsü Kırpıcı", unit: "Önizleme", initialExp: 0 },
      { name: "Tag & Metadata Etiketleyici", unit: "Etiketleme", initialExp: 0 },
      { name: "Önbellek Sıkıştırıcı", unit: "Bellek Depo", initialExp: 0 },
      { name: "Logo Vektör Saklayıcı", unit: "Varlık Kayıt", initialExp: 0 },
      { name: "Kopya Dosya Ayıklayıcı", unit: "Tekillik", initialExp: 0 },
      { name: "İndirme Bandı Düzenleyici", unit: "PNG İndirme", initialExp: 0 }
    ]
  },
  {
    id: 7,
    title: "7. Çok Kanallı Reklam Stratejisti",
    role: "Kampanya",
    birim: "Reklam Masası & Bütçe Mührü",
    desc: "Meta, TikTok, Google Ads hedefleme ve bütçe optimizasyonu.",
    badge: "Stratejist",
    apprentices: [
      { name: "Kitle Demografi Çırağı", unit: "Osmangazi/Nilüfer", initialExp: 0 },
      { name: "Bütçe Matematikçisi", unit: "%0 Sapma", initialExp: 0 },
      { name: "ROAS & CPC Denetmeni", unit: "Maliyet", initialExp: 0 },
      { name: "Pixel Yeniden Hedefleyici", unit: "Hedef Kitle", initialExp: 0 },
      { name: "Yerel Yarıçap Filtrecisi", unit: "Coğrafya Sınırı", initialExp: 0 },
      { name: "Mecra Format Seçicisi", unit: "Meta/TikTok/Google", initialExp: 0 },
      { name: "Negatif Anahtar Avcısı", unit: "Etik Filtre", initialExp: 0 },
      { name: "Dönüşüm Hata Sinyalcisi", unit: "Kırmızı İkaz", initialExp: 0 }
    ]
  },
  {
    id: 8,
    title: "8. AI Intelligence & Etik Denetçi",
    role: "Etik Lisans",
    birim: "CFEL Adli Defteri & Karantina",
    desc: "Örüntü analizi, Threshold denetimi ve Etik Lisans Mührü.",
    badge: "Denetçi",
    apprentices: [
      { name: "CFEL Kanıt Doğrulayıcısı", unit: "Merkle Ağacı", initialExp: 0 },
      { name: "Panel Davranış İndeksçisi", unit: "Log Zinciri", initialExp: 0 },
      { name: "Pekiştirmeli Geri Bildirim", unit: "Güven Skoru", initialExp: 0 },
      { name: "Kör Tablo Sızıntı Kalkanı", unit: "Fail-Closed", initialExp: 0 },
      { name: "Sıfır Dış Telemetri Bekçisi", unit: "İzolasyon", initialExp: 0 },
      { name: "Esnaf Yetki Matris Çırağı", unit: "Yetki Kilidi", initialExp: 0 },
      { name: "Ahilik Eşik Hesaplayıcı", unit: "Threshold", initialExp: 0 },
      { name: "Kendi Kendini Eğitme Döngücüsü", unit: "Hafıza", initialExp: 0 }
    ]
  }
];

export function getInitialMasters(): Master[] {
  const threshold = getStoredThreshold();
  return INITIAL_MASTER_TEMPLATES.map(m => ({
    id: m.id,
    title: m.title,
    role: m.role,
    birim: m.birim,
    desc: m.desc,
    badge: m.badge,
    apprentices: m.apprentices.map((app, idx) => ({
      id: `M${m.id}_A${idx + 1}`,
      name: app.name,
      masterId: m.id,
      unit: app.unit,
      rank: 'Çırak' as const,
      exp: 0,
      threshold,
      score: '0%',
      cases: [],
      ethicalNotes: [
        'Ahilik Ahlakı: Yanıltıcı reklam yasaktır.',
        'Esnaf koruması: %0 bütçe sapma garantisi.',
        'Sıfır KM Stajyer: Canlı vakaları ve ustaları izliyor.'
      ]
    }))
  }));
}

// 41 Resmî Federatif Domain Listesi (Öz Mülkler Kütüğü)
const INITIAL_DOMAINS: FederatedDomain[] = [
  { id: 'dom-1', domain: 'mucizework.com', roleTag: 'Merkez Omurga', status: 'ONLINE', ssl: true, hlsRelayPort: 10481, dnsPropagation: '100%', activeVisitors: 4850, lastPingMs: 9, isOwned: true },
  { id: 'dom-2', domain: 'mucizework.online', roleTag: 'Merkez Yedek Ağ', status: 'ONLINE', ssl: true, hlsRelayPort: 10482, dnsPropagation: '100%', activeVisitors: 1920, lastPingMs: 11, isOwned: true },
  { id: 'dom-3', domain: 'mucizework.xyz', roleTag: 'Global Node', status: 'ONLINE', ssl: true, hlsRelayPort: 10483, dnsPropagation: '100%', activeVisitors: 1450, lastPingMs: 14, isOwned: true },
  { id: 'dom-4', domain: 'chatmios.fun', roleTag: 'MIOS Chat Ajanı', status: 'ONLINE', ssl: true, hlsRelayPort: 10484, dnsPropagation: '100%', activeVisitors: 3200, lastPingMs: 8, isOwned: true },
  { id: 'dom-5', domain: 'mios.company', roleTag: 'Kurumsal MIOS Çekirdeği', status: 'ONLINE', ssl: true, hlsRelayPort: 10485, dnsPropagation: '100%', activeVisitors: 2110, lastPingMs: 10, isOwned: true },
  { id: 'dom-6', domain: 'maymuncuk.online', roleTag: 'Maymuncuk Esnaf Paneli', status: 'ONLINE', ssl: true, hlsRelayPort: 10486, dnsPropagation: '100%', activeVisitors: 3640, lastPingMs: 12, isOwned: true },
  { id: 'dom-7', domain: 'e-y-z.site', roleTag: 'EYZA Etik Portal', status: 'ONLINE', ssl: true, hlsRelayPort: 10487, dnsPropagation: '100%', activeVisitors: 1780, lastPingMs: 13, isOwned: true },
  { id: 'dom-8', domain: 'mucizexis.com', roleTag: 'MucizeXis Multi-Agent', status: 'ONLINE', ssl: true, hlsRelayPort: 10488, dnsPropagation: '100%', activeVisitors: 2890, lastPingMs: 11, isOwned: true },
  { id: 'dom-9', domain: 'mucizexis.shop', roleTag: 'E-Ticaret / Shop Ajanı', status: 'ONLINE', ssl: true, hlsRelayPort: 10489, dnsPropagation: '100%', activeVisitors: 1650, lastPingMs: 15, isOwned: true },
  { id: 'dom-10', domain: 'web6xis.com', roleTag: 'Web6Xis Ajan Omurgası', status: 'ONLINE', ssl: true, hlsRelayPort: 10490, dnsPropagation: '100%', activeVisitors: 980, lastPingMs: 14, isOwned: true },
  { id: 'dom-11', domain: 'dijitalparsel.com', roleTag: 'Dijital Varlık Parselasyon', status: 'ONLINE', ssl: true, hlsRelayPort: 10491, dnsPropagation: '100%', activeVisitors: 1420, lastPingMs: 12, isOwned: true },
  { id: 'dom-12', domain: 'dijitalparsel.online', roleTag: 'Parsel Canlı Vitrini', status: 'ONLINE', ssl: true, hlsRelayPort: 10492, dnsPropagation: '100%', activeVisitors: 890, lastPingMs: 16, isOwned: true },
  { id: 'dom-13', domain: 'dijitalparsel.xyz', roleTag: 'Parsel Global Node', status: 'ONLINE', ssl: true, hlsRelayPort: 10493, dnsPropagation: '100%', activeVisitors: 760, lastPingMs: 18, isOwned: true },
  { id: 'dom-14', domain: 'speakandgo.tv', roleTag: 'Canlı Yayın & Radyo Federasyon Çatısı', status: 'ONLINE', ssl: true, hlsRelayPort: 10480, dnsPropagation: '100%', activeVisitors: 5420, lastPingMs: 7, isOwned: true },
  { id: 'dom-15', domain: 'speakandgo.tr', roleTag: 'Ulusal Yayın Hattı', status: 'ONLINE', ssl: true, hlsRelayPort: 10494, dnsPropagation: '100%', activeVisitors: 2310, lastPingMs: 9, isOwned: true },
  { id: 'dom-16', domain: 'speakandgo.com.tr', roleTag: 'Kurumsal Türkiye Portalı', status: 'ONLINE', ssl: true, hlsRelayPort: 10495, dnsPropagation: '100%', activeVisitors: 1980, lastPingMs: 10, isOwned: true },
  { id: 'dom-17', domain: 'speakandgo.net', roleTag: 'Network Altyapı Düğümü', status: 'ONLINE', ssl: true, hlsRelayPort: 10496, dnsPropagation: '100%', activeVisitors: 1120, lastPingMs: 13, isOwned: true },
  { id: 'dom-18', domain: 'speakandgo.network', roleTag: 'Federatif CDN Dağıtım', status: 'ONLINE', ssl: true, hlsRelayPort: 10497, dnsPropagation: '100%', activeVisitors: 1250, lastPingMs: 12, isOwned: true },
  { id: 'dom-19', domain: 'speakandgo.online', roleTag: 'Canlı Akış Yedek Port', status: 'ONLINE', ssl: true, hlsRelayPort: 10498, dnsPropagation: '100%', activeVisitors: 940, lastPingMs: 14, isOwned: true },
  { id: 'dom-20', domain: 'speakandgo.xyz', roleTag: 'Sınır Ötesi Relay', status: 'ONLINE', ssl: true, hlsRelayPort: 10499, dnsPropagation: '100%', activeVisitors: 810, lastPingMs: 17, isOwned: true },
  { id: 'dom-21', domain: 'speakandgo.biz', roleTag: 'B2B Esnaf İş Ortaklığı', status: 'ONLINE', ssl: true, hlsRelayPort: 10500, dnsPropagation: '100%', activeVisitors: 720, lastPingMs: 15, isOwned: true },
  { id: 'dom-22', domain: 'speakandgo.site', roleTag: 'Statik Landing Motoru', status: 'ONLINE', ssl: true, hlsRelayPort: 10501, dnsPropagation: '100%', activeVisitors: 690, lastPingMs: 16, isOwned: true },
  { id: 'dom-23', domain: 'speakandgo.info', roleTag: 'Dokümantasyon & Bilgi Hattı', status: 'ONLINE', ssl: true, hlsRelayPort: 10502, dnsPropagation: '100%', activeVisitors: 870, lastPingMs: 14, isOwned: true },
  { id: 'dom-24', domain: 'speakandgopanel.info', roleTag: 'Merkezi Yönetici Paneli', status: 'ONLINE', ssl: true, hlsRelayPort: 10503, dnsPropagation: '100%', activeVisitors: 1490, lastPingMs: 11, isOwned: true },
  { id: 'dom-25', domain: 'speakandgo-coreteam.info', roleTag: 'Çekirdek Ekip & Reji', status: 'ONLINE', ssl: true, hlsRelayPort: 10504, dnsPropagation: '100%', activeVisitors: 540, lastPingMs: 12, isOwned: true },
  { id: 'dom-26', domain: 'speakandgo-tatil.info', roleTag: 'Turizm & Tatil Rehberi', status: 'ONLINE', ssl: true, hlsRelayPort: 10505, dnsPropagation: '100%', activeVisitors: 1180, lastPingMs: 15, isOwned: true },
  { id: 'dom-27', domain: 'speakandgoe-ticaret.info', roleTag: 'E-Ticaret Gateway', status: 'ONLINE', ssl: true, hlsRelayPort: 10506, dnsPropagation: '100%', activeVisitors: 1340, lastPingMs: 13, isOwned: true },
  { id: 'dom-28', domain: 'speakandgodilkursu.email', roleTag: 'Dil Kursu & Akademi Postası', status: 'ONLINE', ssl: true, hlsRelayPort: 10507, dnsPropagation: '100%', activeVisitors: 610, lastPingMs: 16, isOwned: true },
  { id: 'dom-29', domain: 'speakandgohaber.email', roleTag: 'Haber Bülteni & Basın', status: 'ONLINE', ssl: true, hlsRelayPort: 10508, dnsPropagation: '100%', activeVisitors: 880, lastPingMs: 14, isOwned: true },
  { id: 'dom-30', domain: 'speakandgo.email', roleTag: 'Kurumsal E-Posta Köprüsü', status: 'ONLINE', ssl: true, hlsRelayPort: 10509, dnsPropagation: '100%', activeVisitors: 750, lastPingMs: 15, isOwned: true },
  { id: 'dom-31', domain: 'mucize.tr', roleTag: 'Ulusal Mucize TR Mülkü', status: 'ONLINE', ssl: true, hlsRelayPort: 10510, dnsPropagation: '100%', activeVisitors: 3120, lastPingMs: 8, isOwned: true },
  { id: 'dom-32', domain: 'mucize.info', roleTag: 'Ahilik Bilgi Bankası', status: 'ONLINE', ssl: true, hlsRelayPort: 10511, dnsPropagation: '100%', activeVisitors: 940, lastPingMs: 13, isOwned: true },
  { id: 'dom-33', domain: 'mucizegpt.com', roleTag: 'Global AI Hattı', status: 'ONLINE', ssl: true, hlsRelayPort: 10512, dnsPropagation: '100%', activeVisitors: 4120, lastPingMs: 9, isOwned: true },
  { id: 'dom-34', domain: 'mucizegpt.com.tr', roleTag: 'Türkiye AI Portali', status: 'ONLINE', ssl: true, hlsRelayPort: 10513, dnsPropagation: '100%', activeVisitors: 2850, lastPingMs: 10, isOwned: true },
  { id: 'dom-35', domain: 'mucizegpt.tr', roleTag: 'Ulusal AI Çekirdeği', status: 'ONLINE', ssl: true, hlsRelayPort: 10514, dnsPropagation: '100%', activeVisitors: 1980, lastPingMs: 9, isOwned: true },
  { id: 'dom-36', domain: 'mucizegpt.net', roleTag: 'AI Altyapı Düğümü', status: 'ONLINE', ssl: true, hlsRelayPort: 10515, dnsPropagation: '100%', activeVisitors: 1410, lastPingMs: 12, isOwned: true },
  { id: 'dom-37', domain: 'mucizegpt.online', roleTag: 'AI Canlı Servis Portu', status: 'ONLINE', ssl: true, hlsRelayPort: 10516, dnsPropagation: '100%', activeVisitors: 1230, lastPingMs: 14, isOwned: true },
  { id: 'dom-38', domain: 'mucizegpt.info', roleTag: 'AI Model Kütüğü', status: 'ONLINE', ssl: true, hlsRelayPort: 10517, dnsPropagation: '100%', activeVisitors: 980, lastPingMs: 13, isOwned: true },
  { id: 'dom-39', domain: 'mucizegpt.xyz', roleTag: 'Global AI Yedek Hub', status: 'ONLINE', ssl: true, hlsRelayPort: 10518, dnsPropagation: '100%', activeVisitors: 870, lastPingMs: 16, isOwned: true },
  { id: 'dom-40', domain: 'driverload.com.tr', roleTag: 'Lojistik & Sürücü Omurgası TR', status: 'ONLINE', ssl: true, hlsRelayPort: 10519, dnsPropagation: '100%', activeVisitors: 1820, lastPingMs: 11, isOwned: true },
  { id: 'dom-41', domain: 'driverload.online', alias: 'driverload.xyz', roleTag: 'Lojistik Canlı Portali (+driverload.xyz)', status: 'ONLINE', ssl: true, hlsRelayPort: 10520, dnsPropagation: '100%', activeVisitors: 1540, lastPingMs: 12, isOwned: true }
];

// Başlangıç Medya Kütüphanesi
const INITIAL_MEDIA_ITEMS: MediaItem[] = [
  {
    id: 'med-1',
    name: 'bursa_oto_ekspertiz_9x16_hook.mp4',
    type: 'video',
    size: '14.2 MB',
    format: 'MP4 / H.264',
    res: '1080x1920 (9:16)',
    date: '13.10.2026 01:30',
    tags: ['Dikey', 'Reels', 'Bursa', 'Usta 3'],
    dataUrl: ''
  },
  {
    id: 'med-2',
    name: 'altin_isiltili_afis_1x1.png',
    type: 'image',
    size: '3.6 MB',
    format: 'PNG (Kayıpsız)',
    res: '1080x1080 (1:1)',
    date: '13.10.2026 01:25',
    tags: ['Kare', 'Altın', 'Afiş', 'Usta 4'],
    dataUrl: ''
  },
  {
    id: 'med-3',
    name: 'mucizefm_esnaf_jingle_15sn.wav',
    type: 'audio',
    size: '4.8 MB',
    format: 'WAV / 24bit',
    res: '48kHz / -14LUFS',
    date: '13.10.2026 00:50',
    tags: ['Jingle', '15sn', 'FM', 'Usta 5'],
    dataUrl: ''
  }
];

// ============================================================================
// VERİTABANI YÖNETİM METODLARI
// ============================================================================

export function getStoredThreshold(): number {
  const val = localStorage.getItem(STORAGE_KEYS.THRESHOLD);
  return val ? parseInt(val, 10) : 5;
}

export function saveThreshold(thresh: number) {
  localStorage.setItem(STORAGE_KEYS.THRESHOLD, thresh.toString());
}

export function getStoredMasters(): Master[] {
  const raw = localStorage.getItem(STORAGE_KEYS.MASTERS);
  if (!raw) {
    const init = getInitialMasters();
    saveMasters(init);
    return init;
  }
  try {
    return JSON.parse(raw);
  } catch {
    return getInitialMasters();
  }
}

export function saveMasters(masters: Master[]) {
  localStorage.setItem(STORAGE_KEYS.MASTERS, JSON.stringify(masters));
}

export function resetApprenticesToZeroKm(): Master[] {
  const init = getInitialMasters();
  saveMasters(init);
  return init;
}

// Çırağa canlı vaka ekle ve terfi kontrolü yap
export function addApprenticeCase(
  apprenticeId: string, 
  caseTitle: string, 
  category: string, 
  details: string
): { updatedApprentice: Apprentice | null; promoted: boolean; newRank: string } {
  const masters = getStoredMasters();
  const threshold = getStoredThreshold();
  let updatedApp: Apprentice | null = null;
  let promoted = false;
  let newRank = '';

  for (const master of masters) {
    const app = master.apprentices.find(a => a.id === apprenticeId);
    if (app) {
      const oldRank = app.rank;
      app.exp += 1;
      
      if (app.exp >= threshold) {
        app.rank = 'Usta Adayı';
      } else if (app.exp >= Math.ceil(threshold / 2)) {
        app.rank = 'Kalfa';
      } else {
        app.rank = 'Çırak';
      }

      if (oldRank !== app.rank) {
        promoted = true;
        newRank = app.rank;
      }

      app.score = `${Math.min(100, Math.round((app.exp / threshold) * 100))}%`;

      const newCase: ApprenticeCase = {
        id: `CASE_${Date.now()}`,
        title: caseTitle,
        timestamp: new Date().toLocaleString('tr-TR'),
        category,
        score: Math.min(100, 85 + Math.floor(Math.random() * 15)),
        details,
        verifiedByMaster: true
      };

      app.cases.unshift(newCase);
      updatedApp = app;
      break;
    }
  }

  if (updatedApp) {
    saveMasters(masters);
  }

  return { updatedApprentice: updatedApp, promoted, newRank };
}

// Usta ID'ye göre ilk müsait çırağa vaka işleme
export function recordWorkToMasterApprentice(
  masterId: number, 
  caseTitle: string, 
  category: string, 
  details: string
): { apprenticeName: string; promoted: boolean; newRank: string } {
  const masters = getStoredMasters();
  const master = masters.find(m => m.id === masterId);
  if (!master || master.apprentices.length === 0) {
    return { apprenticeName: 'Genel Çırak', promoted: false, newRank: 'Çırak' };
  }

  // En az deneyimli çırağı seç ki o da yetişsin (Ahilik terbiyesi)
  const sorted = [...master.apprentices].sort((a, b) => a.exp - b.exp);
  const targetApprentice = sorted[0];

  const res = addApprenticeCase(targetApprentice.id, caseTitle, category, details);
  return {
    apprenticeName: targetApprentice.name,
    promoted: res.promoted,
    newRank: res.newRank
  };
}

export function getStoredDomains(): FederatedDomain[] {
  const raw = localStorage.getItem(STORAGE_KEYS.DOMAINS);
  if (!raw) {
    localStorage.setItem(STORAGE_KEYS.DOMAINS, JSON.stringify(INITIAL_DOMAINS));
    return INITIAL_DOMAINS;
  }
  try {
    return JSON.parse(raw);
  } catch {
    return INITIAL_DOMAINS;
  }
}

export function saveDomains(domains: FederatedDomain[]) {
  localStorage.setItem(STORAGE_KEYS.DOMAINS, JSON.stringify(domains));
}

export function getStoredMedia(): MediaItem[] {
  const raw = localStorage.getItem(STORAGE_KEYS.MEDIA);
  if (!raw) {
    localStorage.setItem(STORAGE_KEYS.MEDIA, JSON.stringify(INITIAL_MEDIA_ITEMS));
    return INITIAL_MEDIA_ITEMS;
  }
  try {
    return JSON.parse(raw);
  } catch {
    return INITIAL_MEDIA_ITEMS;
  }
}

export function saveMedia(items: MediaItem[]) {
  localStorage.setItem(STORAGE_KEYS.MEDIA, JSON.stringify(items));
}

export function addMediaItem(item: MediaItem) {
  const items = getStoredMedia();
  items.unshift(item);
  saveMedia(items);
}

export function getStoredTenants(): TenantAccount[] {
  const raw = localStorage.getItem(STORAGE_KEYS.TENANTS);
  if (!raw) {
    const defaultTenants: TenantAccount[] = [
      {
        id: 'TENANT_MZC_BURSA_01',
        clientName: 'Bursa Osmangazi Esnaf Birliği',
        domain: 'bursaesnaf.org',
        apiKey: 'mzck_live_9f82a17b8849',
        webhookUrl: 'https://bursaesnaf.org/api/webhook/mucize',
        status: 'ACTIVE',
        adAccounts: ['act_meta_8829', 'act_tiktok_0911', 'act_gads_4491'],
        createdAt: '13.10.2026 00:00'
      }
    ];
    localStorage.setItem(STORAGE_KEYS.TENANTS, JSON.stringify(defaultTenants));
    return defaultTenants;
  }
  try {
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

export function saveTenants(tenants: TenantAccount[]) {
  localStorage.setItem(STORAGE_KEYS.TENANTS, JSON.stringify(tenants));
}

export function addTenant(tenant: TenantAccount) {
  const list = getStoredTenants();
  list.unshift(tenant);
  saveTenants(list);
}
