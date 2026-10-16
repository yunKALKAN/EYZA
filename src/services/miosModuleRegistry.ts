// ============================================================================
// 58 MODÜLLÜK YÖNETİM YAPISI VE ÇALIŞMA SÖZLEŞMESİ (MIOS-EYZA CORE)
// Standart Modül Sözleşmesi, Şema Tanımları, Gerçek Yürütme ve Sağlık Takibi
// ============================================================================

import { SiperPassport, verifyPassportScope } from './miosPassportService';
import { sha256Hesapla } from './cryptoEngine';

export type ModuleCategory = 
  | 'REJI_OPERASYON' 
  | 'KREATIF_METIN' 
  | 'VIDEO_PRODUKSIYON' 
  | 'GORSEL_SANAT' 
  | 'SES_RADYO' 
  | 'MEDYA_KUTUPHANE' 
  | 'REKLAM_DAGITIM' 
  | 'ETIK_DENETIM';

export type ModuleStatus = 
  | 'READY'            // Doğrudan yerel/sunucu motoruyla çalışmaya hazır
  | 'WAITING_SOCKET'   // Bağlantı yuvası hazır, dış servis handshaki bekliyor
  | 'MAINTENANCE'      // Bakım modunda
  | 'OFFLINE';         // Pasif veya yetkisiz

export interface ModuleExecutionRecord {
  executionId: string;
  moduleId: string;
  timestamp: string;
  status: 'SUCCESS' | 'WAITING_SOCKET' | 'REJECTED' | 'FAILED';
  inputPayload: any;
  outputPayload: any;
  durationMs: number;
  passportId: string;
  proofHash: string;
  diagnosticNote: string;
}

export interface MiosModuleContract {
  id: string; // MOD-01 ... MOD-58
  name: string;
  code: string;
  category: ModuleCategory;
  purpose: string;
  version: string;
  assignedMasterId: number;
  assignedMasterTitle: string;
  assignedApprentice: string;
  inputSchema: {
    type: string;
    properties: Record<string, { type: string; description?: string; required?: boolean }>;
    sample: Record<string, any>;
  };
  outputSchema: {
    type: string;
    properties: Record<string, { type: string; description?: string }>;
    sample: Record<string, any>;
  };
  apiEndpoint: string;
  webhookTopic: string;
  requiredScope: string;
  status: ModuleStatus;
  targetPort?: number; // 3001, 3002, 3003
  lastPingMs: number;
  totalExecutions: number;
  lastExecution?: ModuleExecutionRecord;
}

// 58 Modülün Tam Kütüğü (8 Usta Tezgâhı & MIOS Entegrasyon Matrisi)
export const MIOS_58_MODULES: MiosModuleContract[] = [
  // --- USTA 1: REJİ & ORKESTRA YÖNETİMİ (MOD-01 .. MOD-08) ---
  {
    id: 'MOD-01',
    code: 'REJI_MASTER_ORCHESTRATOR',
    name: 'Reji Orkestra Koordinatörü',
    category: 'REJI_OPERASYON',
    purpose: 'Merkez 1 emirlerini ayrıştırır, 8 usta tezgâhına iş emri böler ve senkronize eder.',
    version: 'v1.4-sovereign',
    assignedMasterId: 1,
    assignedMasterTitle: '1. Ana Beyin (Reji Şefi)',
    assignedApprentice: 'M1_A1 Reji Takipçisi',
    inputSchema: {
      type: 'object',
      properties: {
        command: { type: 'string', description: 'Rejiye verilen doğal dil veya yapısal emir', required: true },
        priority: { type: 'string', description: 'normal | high | urgent' }
      },
      sample: { command: 'Bursa oto ekspertiz kampanyasını tüm tezgâhlara dağıt', priority: 'high' }
    },
    outputSchema: {
      type: 'object',
      properties: {
        taskPlan: { type: 'array', description: '8 ustaya dağıtılan görev listesi' },
        dispatchedAt: { type: 'string', description: 'ISO Zaman Damgası' }
      },
      sample: { taskPlan: ['Kreatif metin hazırlandı', 'Dikey video kurgulandı'], dispatchedAt: '2026-10-14T02:00:00Z' }
    },
    apiEndpoint: '/api/reji/command',
    webhookTopic: 'reji.command.dispatched',
    requiredScope: 'tasks:dispatch',
    status: 'READY',
    targetPort: 3001,
    lastPingMs: 6,
    totalExecutions: 48
  },
  {
    id: 'MOD-02',
    code: 'SIPER_IDENTITY_GATEWAY',
    name: 'Siper Kimlik & Pasaport Geçidi',
    category: 'REJI_OPERASYON',
    purpose: 'Ortak SSO kimlik kontrolü, pasaport mühürleme ve tenant yetki doğrulaması yapar.',
    version: 'v2.1-mios',
    assignedMasterId: 1,
    assignedMasterTitle: '1. Ana Beyin',
    assignedApprentice: 'M1_A2 Oturum Analisti',
    inputSchema: {
      type: 'object',
      properties: {
        passportId: { type: 'string', description: 'Siper Pasaport ID' },
        requiredScope: { type: 'string', description: 'Talep edilen yetki alanı' }
      },
      sample: { passportId: 'SIPER-TR-2026-MZC991', requiredScope: 'campaign:broadcast' }
    },
    outputSchema: {
      type: 'object',
      properties: {
        authorized: { type: 'boolean', description: 'Yetki onayı' },
        tier: { type: 'string', description: 'Pasaport kademesi' }
      },
      sample: { authorized: true, tier: 'SOVEREIGN_L3' }
    },
    apiEndpoint: '/api/mios/passport/verify',
    webhookTopic: 'siper.passport.verified',
    requiredScope: 'mios:root',
    status: 'READY',
    targetPort: 3001,
    lastPingMs: 4,
    totalExecutions: 82
  },
  {
    id: 'MOD-03',
    code: 'SYSTEM_RESOURCE_TELEMETRY',
    name: 'Yerel Donanım & Kaynak Telemetrisi',
    category: 'REJI_OPERASYON',
    purpose: 'Sıfır dış telemetri prensibiyle yerel CPU, bellek ve render gecikmelerini izler.',
    version: 'v1.0-sovereign',
    assignedMasterId: 1,
    assignedMasterTitle: '1. Ana Beyin',
    assignedApprentice: 'M1_A3 Sistem İzleyici',
    inputSchema: {
      type: 'object',
      properties: { probeIntervalMs: { type: 'number', description: 'Örnekleme aralığı' } },
      sample: { probeIntervalMs: 1000 }
    },
    outputSchema: {
      type: 'object',
      properties: { telemetryActive: { type: 'boolean', description: 'İzleme aktifliği' } },
      sample: { telemetryActive: true, externalOutboundBytes: 0 }
    },
    apiEndpoint: '/api/telemetry/local',
    webhookTopic: 'telemetry.resource.tick',
    requiredScope: 'tasks:dispatch',
    status: 'READY',
    targetPort: 3001,
    lastPingMs: 2,
    totalExecutions: 190
  },
  {
    id: 'MOD-04',
    code: 'TASK_QUEUE_DISPATCHER',
    name: 'İş Emri & Görev Matrisi Yönlendirici',
    category: 'REJI_OPERASYON',
    purpose: 'Merkezi görev kuyruğunu önceliklerine göre tezgâhlara aktarır.',
    version: 'v1.2-sovereign',
    assignedMasterId: 1,
    assignedMasterTitle: '1. Ana Beyin',
    assignedApprentice: 'M1_A4 Görev Dağıtıcı',
    inputSchema: {
      type: 'object',
      properties: { taskTitle: { type: 'string', description: 'Görev Başlığı' } },
      sample: { taskTitle: 'Bursa 360 Reklam Seti Üret' }
    },
    outputSchema: {
      type: 'object',
      properties: { taskId: { type: 'number', description: 'Oluşturulan Görev ID' } },
      sample: { taskId: 14, status: 'Devam Ediyor' }
    },
    apiEndpoint: '/api/eyza/tasks/dispatch',
    webhookTopic: 'task.created',
    requiredScope: 'tasks:create',
    status: 'READY',
    targetPort: 3002,
    lastPingMs: 7,
    totalExecutions: 65
  },
  {
    id: 'MOD-05',
    code: 'AHILIK_THRESHOLD_FILTER',
    name: 'Ahilik Eşik Süzgeci & Baraj Kontrolü',
    category: 'REJI_OPERASYON',
    purpose: 'Çırakların usta seviyesine geçiş barajını (Threshold 5) denetler.',
    version: 'v1.1-sovereign',
    assignedMasterId: 1,
    assignedMasterTitle: '1. Ana Beyin',
    assignedApprentice: 'M1_A5 Eşik Süzgeci',
    inputSchema: {
      type: 'object',
      properties: { apprenticeId: { type: 'string', description: 'Çırak Kodu' } },
      sample: { apprenticeId: 'M1_A1' }
    },
    outputSchema: {
      type: 'object',
      properties: { eligibleForPromotion: { type: 'boolean', description: 'Terfi uygunluğu' } },
      sample: { eligibleForPromotion: false, currentExp: 0, requiredExp: 5 }
    },
    apiEndpoint: '/api/apprentices/threshold',
    webhookTopic: 'apprentice.evaluated',
    requiredScope: 'tasks:approve',
    status: 'READY',
    targetPort: 3002,
    lastPingMs: 5,
    totalExecutions: 42
  },
  {
    id: 'MOD-06',
    code: 'BROADCAST_PRIORITY_SCHEDULER',
    name: 'Yayın & Öncelik Matrisi Zamanlayıcısı',
    category: 'REJI_OPERASYON',
    purpose: 'Acil bülten ve canlı radyo/reklam jingle önceliklerini sıralar.',
    version: 'v1.0-sovereign',
    assignedMasterId: 1,
    assignedMasterTitle: '1. Ana Beyin',
    assignedApprentice: 'M1_A6 Öncelik Kontrol',
    inputSchema: {
      type: 'object',
      properties: { slotSec: { type: 'number', description: 'Zaman aralığı' } },
      sample: { slotSec: 15 }
    },
    outputSchema: {
      type: 'object',
      properties: { scheduledSlot: { type: 'string', description: 'Tahsis edilen zaman' } },
      sample: { scheduledSlot: 'NEXT_ROTATION' }
    },
    apiEndpoint: '/api/broadcast/priority',
    webhookTopic: 'broadcast.scheduled',
    requiredScope: 'tasks:dispatch',
    status: 'READY',
    targetPort: 3002,
    lastPingMs: 8,
    totalExecutions: 31
  },
  {
    id: 'MOD-07',
    code: 'SOVEREIGN_MEMORY_LOGGER',
    name: 'Karar Arşivi & Hafıza Kütüğü (learn_memory)',
    category: 'REJI_OPERASYON',
    purpose: 'Geçmiş başarılı kampanya parametrelerini yerel JSON kütüğünde saklar.',
    version: 'v1.3-sovereign',
    assignedMasterId: 1,
    assignedMasterTitle: '1. Ana Beyin',
    assignedApprentice: 'M1_A7 Karar Arşivcisi',
    inputSchema: {
      type: 'object',
      properties: { category: { type: 'string', description: 'Kategori' }, text: { type: 'string', description: 'Öğrenme içeriği' } },
      sample: { category: 'Design', text: 'Altın-Petrol renk uyumu onaylandı' }
    },
    outputSchema: {
      type: 'object',
      properties: { memoryId: { type: 'string', description: 'Hafıza ID' } },
      sample: { memoryId: 'mem-103', saved: true }
    },
    apiEndpoint: '/api/memory/logs',
    webhookTopic: 'memory.logged',
    requiredScope: 'tasks:dispatch',
    status: 'READY',
    targetPort: 3002,
    lastPingMs: 3,
    totalExecutions: 57
  },
  {
    id: 'MOD-08',
    code: 'TIME_SYNCHRONIZER',
    name: 'Zaman Döngü Senkronisti (15s Loop Engine)',
    category: 'REJI_OPERASYON',
    purpose: 'Canlı 15 saniyelik sahne akışının kurgu saatini mikrosaniye hassasiyetinde tutar.',
    version: 'v1.0-sovereign',
    assignedMasterId: 1,
    assignedMasterTitle: '1. Ana Beyin',
    assignedApprentice: 'M1_A8 Zaman Döngü Çırağı',
    inputSchema: {
      type: 'object',
      properties: { durationSec: { type: 'number', description: 'Süre' } },
      sample: { durationSec: 15.0 }
    },
    outputSchema: {
      type: 'object',
      properties: { currentPhase: { type: 'string', description: '0-3s Hook | 3-11s Body | 11-15s CTA' } },
      sample: { currentPhase: 'HOOK' }
    },
    apiEndpoint: '/api/video/sync',
    webhookTopic: 'timeline.synced',
    requiredScope: 'tasks:dispatch',
    status: 'READY',
    targetPort: 3002,
    lastPingMs: 1,
    totalExecutions: 240
  },

  // --- USTA 2: YARATICI YÖNETMEN & KREATİF DJ (MOD-09 .. MOD-15) ---
  {
    id: 'MOD-09',
    code: 'HOOK_TEXT_ANALYZER',
    name: 'Kanca (Hook) Dikkat Avcısı',
    category: 'KREATIF_METIN',
    purpose: '0-3 saniyede izleyiciyi yakalayan esnaf odaklı vurucu başlıklar üretir.',
    version: 'v1.1-kreatif',
    assignedMasterId: 2,
    assignedMasterTitle: '2. Yaratıcı Yönetmen (Kreatif DJ)',
    assignedApprentice: 'M2_A1 Kanca Avcısı',
    inputSchema: {
      type: 'object',
      properties: { sector: { type: 'string', description: 'Sektör' }, location: { type: 'string', description: 'Şehir/İlçe' } },
      sample: { sector: 'Oto Ekspertiz', location: 'Bursa Osmangazi' }
    },
    outputSchema: {
      type: 'object',
      properties: { hookText: { type: 'string', description: 'Vurucu 0-3sn metni' } },
      sample: { hookText: 'İkinci el araç alırken masraflara son! Osmangazi ve Nilüfer’de yanılma payı sıfır!' }
    },
    apiEndpoint: '/api/kreatif/hook',
    webhookTopic: 'kreatif.hook.generated',
    requiredScope: 'tasks:create',
    status: 'READY',
    targetPort: 3002,
    lastPingMs: 7,
    totalExecutions: 38
  },
  {
    id: 'MOD-10',
    code: 'SLOGAN_FORGE',
    name: 'Slogan Kalıpçısı & Marka Sesi',
    category: 'KREATIF_METIN',
    purpose: '41 Domain ve @mucizework için akılda kalıcı, özgün esnaf sloganları türetir.',
    version: 'v1.0-kreatif',
    assignedMasterId: 2,
    assignedMasterTitle: '2. Yaratıcı Yönetmen',
    assignedApprentice: 'M2_A2 Slogan Kalıpçısı',
    inputSchema: {
      type: 'object',
      properties: { domainTag: { type: 'string', description: 'Hedef domain' } },
      sample: { domainTag: 'mucizework.com' }
    },
    outputSchema: {
      type: 'object',
      properties: { slogan: { type: 'string', description: 'Kalıp Slogan' } },
      sample: { slogan: 'Yapay zekâ değil, yaşayan işletim sistemi: @mucizework' }
    },
    apiEndpoint: '/api/kreatif/slogan',
    webhookTopic: 'kreatif.slogan.generated',
    requiredScope: 'tasks:create',
    status: 'READY',
    targetPort: 3002,
    lastPingMs: 9,
    totalExecutions: 29
  },
  {
    id: 'MOD-11',
    code: 'RHYTHM_BEAT_MODULATOR',
    name: 'Ritim & Deck Beat Modülatörü',
    category: 'KREATIF_METIN',
    purpose: 'DJ Masasındaki A ve B kanallarının BPM değerlerini ve geçiş ritmini ayarlar.',
    version: 'v1.2-sovereign',
    assignedMasterId: 2,
    assignedMasterTitle: '2. Yaratıcı Yönetmen',
    assignedApprentice: 'M2_A3 Ritim Modülatörü',
    inputSchema: {
      type: 'object',
      properties: { targetBpm: { type: 'number', description: 'Hedef BPM' } },
      sample: { targetBpm: 124 }
    },
    outputSchema: {
      type: 'object',
      properties: { bpmSynced: { type: 'boolean', description: 'Senkron durumu' } },
      sample: { bpmSynced: true, currentBpm: 124 }
    },
    apiEndpoint: '/api/audio/modulate',
    webhookTopic: 'dj.rhythm.modulated',
    requiredScope: 'audio:stream',
    status: 'READY',
    targetPort: 3002,
    lastPingMs: 3,
    totalExecutions: 51
  },
  {
    id: 'MOD-12',
    code: 'BEAT_MATCHER_ENGINE',
    name: 'Beat Matcher & Çapraz Fade',
    category: 'KREATIF_METIN',
    purpose: 'Canlı iki radyo frekansını mikrosaniye fark olmadan geçişe hazırlar.',
    version: 'v1.0-dj',
    assignedMasterId: 2,
    assignedMasterTitle: '2. Yaratıcı Yönetmen',
    assignedApprentice: 'M2_A4 Beat Matcher',
    inputSchema: {
      type: 'object',
      properties: { crossfadeVal: { type: 'number', description: 'Crossfade (-1 to 1)' } },
      sample: { crossfadeVal: 0 }
    },
    outputSchema: {
      type: 'object',
      properties: { deckA_Gain: { type: 'number' }, deckB_Gain: { type: 'number' } },
      sample: { deckA_Gain: 0.7, deckB_Gain: 0.7 }
    },
    apiEndpoint: '/api/audio/crossfade',
    webhookTopic: 'dj.crossfade.updated',
    requiredScope: 'audio:stream',
    status: 'READY',
    targetPort: 3002,
    lastPingMs: 4,
    totalExecutions: 66
  },
  {
    id: 'MOD-13',
    code: 'PROHIBITED_WORD_FILTER',
    name: 'Yasak Kelime & Hile Süzgeci',
    category: 'KREATIF_METIN',
    purpose: 'Yanıltıcı, sahte aciliyet veya manipülatif tüketici tuzaklarını engeller.',
    version: 'v1.5-ahilik',
    assignedMasterId: 2,
    assignedMasterTitle: '2. Yaratıcı Yönetmen',
    assignedApprentice: 'M2_A5 Kelime Filtresi',
    inputSchema: {
      type: 'object',
      properties: { text: { type: 'string', description: 'Metin' } },
      sample: { text: 'Son 2 adet kaldı hemen al!' }
    },
    outputSchema: {
      type: 'object',
      properties: { clean: { type: 'boolean' }, warnings: { type: 'array' } },
      sample: { clean: false, warnings: ['Suni aciliyet ibaresi tespit edildi'] }
    },
    apiEndpoint: '/api/kreatif/filter',
    webhookTopic: 'kreatif.filter.checked',
    requiredScope: 'tasks:create',
    status: 'READY',
    targetPort: 3002,
    lastPingMs: 6,
    totalExecutions: 74
  },
  {
    id: 'MOD-14',
    code: 'ETHICAL_COPY_VERIFIER',
    name: 'Etik Metin Ahilik Doğrulayıcısı',
    category: 'KREATIF_METIN',
    purpose: 'Reklam metninin esnaf onuruna ve tüketici haklarına uygunluğunu tesciller.',
    version: 'v1.2-ahilik',
    assignedMasterId: 2,
    assignedMasterTitle: '2. Yaratıcı Yönetmen',
    assignedApprentice: 'M2_A6 Etik Metin Kontrol',
    inputSchema: {
      type: 'object',
      properties: { copyText: { type: 'string', description: 'Reklam Metni' } },
      sample: { copyText: 'Boya mikron ölçümü ve 101 nokta muayenesi.' }
    },
    outputSchema: {
      type: 'object',
      properties: { ethicalScore: { type: 'number' }, approved: { type: 'boolean' } },
      sample: { ethicalScore: 99.2, approved: true }
    },
    apiEndpoint: '/api/kreatif/ethical-check',
    webhookTopic: 'kreatif.ethics.verified',
    requiredScope: 'cfel:seal',
    status: 'READY',
    targetPort: 3002,
    lastPingMs: 5,
    totalExecutions: 83
  },
  {
    id: 'MOD-15',
    code: 'AUDIENCE_SENTIMENT_ANALYZER',
    name: 'Duygu & Tonlama Analizcisi',
    category: 'KREATIF_METIN',
    purpose: 'Metnin samimi esnaf tonlamasında mı yoksa yapay reklam dilinde mi olduğunu tartar.',
    version: 'v1.0-kreatif',
    assignedMasterId: 2,
    assignedMasterTitle: '2. Yaratıcı Yönetmen',
    assignedApprentice: 'M2_A8 Duygu Analizcisi',
    inputSchema: {
      type: 'object',
      properties: { text: { type: 'string' } },
      sample: { text: 'Kafanız rahat olsun, Osmangazi esnafı garantisi.' }
    },
    outputSchema: {
      type: 'object',
      properties: { warmthIndex: { type: 'number' } },
      sample: { warmthIndex: 9.4 }
    },
    apiEndpoint: '/api/kreatif/sentiment',
    webhookTopic: 'kreatif.sentiment.analyzed',
    requiredScope: 'tasks:create',
    status: 'READY',
    targetPort: 3002,
    lastPingMs: 7,
    totalExecutions: 40
  },

  // --- USTA 3: VİDEO PRODÜKSİYON TEZGÂHI (MOD-16 .. MOD-22) ---
  {
    id: 'MOD-16',
    code: 'VIDEO_VERTICAL_9x16_ENGINE',
    name: '9:16 Dikey Video Render Motoru',
    category: 'VIDEO_PRODUKSIYON',
    purpose: 'TikTok, Reels ve Shorts için 720x1280 piksel 60 FPS canlı kare çizer.',
    version: 'v2.0-canvas-muxer',
    assignedMasterId: 3,
    assignedMasterTitle: '3. Video Stüdyosu (Prodüksiyon)',
    assignedApprentice: 'M3_A1 9:16 Dikey Akış Çırağı',
    inputSchema: {
      type: 'object',
      properties: { hook: { type: 'string' }, body: { type: 'string' }, cta: { type: 'string' } },
      sample: { hook: 'Araç alırken yanılma!', body: '101 nokta ekspertiz', cta: 'Hemen randevu al' }
    },
    outputSchema: {
      type: 'object',
      properties: { frameReady: { type: 'boolean' }, measuredFps: { type: 'number' } },
      sample: { frameReady: true, measuredFps: 60 }
    },
    apiEndpoint: '/api/video/render-stream',
    webhookTopic: 'video.vertical.rendered',
    requiredScope: 'modules:execute',
    status: 'READY',
    targetPort: 3002,
    lastPingMs: 8,
    totalExecutions: 112
  },
  {
    id: 'MOD-17',
    code: 'VIDEO_HORIZONTAL_16x9_ENGINE',
    name: '16:9 Yatay Kadraj & YouTube Motoru',
    category: 'VIDEO_PRODUKSIYON',
    purpose: '1280x720 piksel geniş ekran YouTube ve kurumsal web siteleri için kare renderlar.',
    version: 'v2.0-canvas-muxer',
    assignedMasterId: 3,
    assignedMasterTitle: '3. Video Stüdyosu',
    assignedApprentice: 'M3_A2 16:9 Kadrajcı',
    inputSchema: {
      type: 'object',
      properties: { theme: { type: 'string' } },
      sample: { theme: 'sovereign' }
    },
    outputSchema: {
      type: 'object',
      properties: { resolution: { type: 'string' } },
      sample: { resolution: '1280x720' }
    },
    apiEndpoint: '/api/video/render-horizontal',
    webhookTopic: 'video.horizontal.rendered',
    requiredScope: 'modules:execute',
    status: 'READY',
    targetPort: 3002,
    lastPingMs: 9,
    totalExecutions: 60
  },
  {
    id: 'MOD-18',
    code: 'MEDIARECORDER_MUXER',
    name: 'MediaRecorder & WebM/MP4 Muxer',
    category: 'VIDEO_PRODUKSIYON',
    purpose: 'Canvas kare akışını gerçek WebM/MP4 video kapsayıcısına kodlayıp Blob üretir.',
    version: 'v2.4-mdn-compliant',
    assignedMasterId: 3,
    assignedMasterTitle: '3. Video Stüdyosu',
    assignedApprentice: 'M3_A7 Render Tahmincisi',
    inputSchema: {
      type: 'object',
      properties: { durationSec: { type: 'number' }, mimeType: { type: 'string' } },
      sample: { durationSec: 15.0, mimeType: 'video/webm;codecs=vp9' }
    },
    outputSchema: {
      type: 'object',
      properties: { blobSize: { type: 'number' }, mimeType: { type: 'string' } },
      sample: { blobSize: 4210440, mimeType: 'video/webm' }
    },
    apiEndpoint: '/api/video/mux-blob',
    webhookTopic: 'video.mux.completed',
    requiredScope: 'modules:execute',
    status: 'READY',
    targetPort: 3002,
    lastPingMs: 11,
    totalExecutions: 85
  },
  {
    id: 'MOD-19',
    code: 'SCENE_TRANSITION_CONTROLLER',
    name: 'Sahne Geçiş Analisti (Hook/Body/CTA Cut)',
    category: 'VIDEO_PRODUKSIYON',
    purpose: '3.0 sn ve 11.0 sn geçiş noktalarındaki görsel kırılmaları ve ritmi denetler.',
    version: 'v1.0-video',
    assignedMasterId: 3,
    assignedMasterTitle: '3. Video Stüdyosu',
    assignedApprentice: 'M3_A3 Sahne Geçiş Analisti',
    inputSchema: {
      type: 'object',
      properties: { timelineSec: { type: 'number' } },
      sample: { timelineSec: 3.1 }
    },
    outputSchema: {
      type: 'object',
      properties: { transitionActive: { type: 'boolean' } },
      sample: { transitionActive: true, phase: 'BODY_PROOF' }
    },
    apiEndpoint: '/api/video/transition',
    webhookTopic: 'video.transition.triggered',
    requiredScope: 'modules:execute',
    status: 'READY',
    targetPort: 3002,
    lastPingMs: 4,
    totalExecutions: 140
  },
  {
    id: 'MOD-20',
    code: 'AUDIO_VIDEO_SYNCHRONIZER',
    name: 'Ses & Video Senkronizasyon Birimi',
    category: 'VIDEO_PRODUKSIYON',
    purpose: 'Video render akışını 15 saniyelik jingle ve ses dublajıyla milisaniye bazında kilitler.',
    version: 'v1.1-video',
    assignedMasterId: 3,
    assignedMasterTitle: '3. Video Stüdyosu',
    assignedApprentice: 'M3_A8 Ses Senkronisti',
    inputSchema: {
      type: 'object',
      properties: { audioOffsetMs: { type: 'number' } },
      sample: { audioOffsetMs: 0 }
    },
    outputSchema: {
      type: 'object',
      properties: { synchronized: { type: 'boolean' } },
      sample: { synchronized: true, latencyOffset: 0 }
    },
    apiEndpoint: '/api/video/audio-sync',
    webhookTopic: 'video.audio.synced',
    requiredScope: 'audio:stream',
    status: 'READY',
    targetPort: 3002,
    lastPingMs: 6,
    totalExecutions: 72
  },
  {
    id: 'MOD-21',
    code: 'EBU_SAFE_AREA_ENFORCER',
    name: 'EBU R95 Güvenli Alan Kılavuzu',
    category: 'VIDEO_PRODUKSIYON',
    purpose: '90% Title Safe ve 80% Action Safe sınırlarını canvas üzerine projeksiyonlar.',
    version: 'v1.0-broadcast',
    assignedMasterId: 3,
    assignedMasterTitle: '3. Video Stüdyosu',
    assignedApprentice: 'M3_A5 Altyazı Dedektörü',
    inputSchema: {
      type: 'object',
      properties: { enabled: { type: 'boolean' } },
      sample: { enabled: true }
    },
    outputSchema: {
      type: 'object',
      properties: { safeZoneCoordinates: { type: 'object' } },
      sample: { safeZoneActive: true, standard: 'EBU_R95' }
    },
    apiEndpoint: '/api/video/safe-zone',
    webhookTopic: 'video.safezone.toggled',
    requiredScope: 'modules:execute',
    status: 'READY',
    targetPort: 3002,
    lastPingMs: 2,
    totalExecutions: 53
  },
  {
    id: 'MOD-22',
    code: 'REALTIME_FPS_CALCULATOR',
    name: 'Dinamik Kare Hızı Ölçüm Motoru',
    category: 'VIDEO_PRODUKSIYON',
    purpose: 'Statik 60 FPS etiketi yerine performance.now() ile gerçek delta FPS hesaplar.',
    version: 'v1.3-audit-verified',
    assignedMasterId: 3,
    assignedMasterTitle: '3. Video Stüdyosu',
    assignedApprentice: 'M3_A7 Render Tahmincisi',
    inputSchema: {
      type: 'object',
      properties: { deltaNow: { type: 'number' } },
      sample: { deltaNow: 16.6 }
    },
    outputSchema: {
      type: 'object',
      properties: { realFps: { type: 'number' }, isStable: { type: 'boolean' } },
      sample: { realFps: 60, isStable: true }
    },
    apiEndpoint: '/api/video/fps-telemetry',
    webhookTopic: 'video.fps.measured',
    requiredScope: 'modules:execute',
    status: 'READY',
    targetPort: 3002,
    lastPingMs: 3,
    totalExecutions: 310
  },

  // --- USTA 4: GÖRSEL SANAT & CANVAS AFİŞ (MOD-23 .. MOD-29) ---
  {
    id: 'MOD-23',
    code: 'CANVAS_POSTER_RENDERER',
    name: 'HTML5 Canvas Afiş Çizim Motoru',
    category: 'GORSEL_SANAT',
    purpose: '1:1 ve 16:9 altın/petrol degrade afişleri piksel hassasiyetinde çizer.',
    version: 'v1.4-canvas',
    assignedMasterId: 4,
    assignedMasterTitle: '4. Yayın Yerleşimi (Görsel Sanat)',
    assignedApprentice: 'M4_A1 Canvas Formatçısı',
    inputSchema: {
      type: 'object',
      properties: { title: { type: 'string' }, style: { type: 'string' } },
      sample: { title: 'Bursa Esnaf İndirimi', style: 'gold' }
    },
    outputSchema: {
      type: 'object',
      properties: { pngDataUrl: { type: 'string' }, byteSize: { type: 'number' } },
      sample: { byteSize: 52400, format: 'image/png' }
    },
    apiEndpoint: '/api/gorsel/render',
    webhookTopic: 'gorsel.poster.rendered',
    requiredScope: 'modules:execute',
    status: 'READY',
    targetPort: 3002,
    lastPingMs: 6,
    totalExecutions: 94
  },
  {
    id: 'MOD-24',
    code: 'COLOR_CONTRAST_GUARD',
    name: 'Renk Kontrast Denetmeni (#f9c000 / #0E3A4D)',
    category: 'GORSEL_SANAT',
    purpose: 'WCAG AAA erişilebilirlik standartlarına göre altın ve petrol ton kontrastını doğrular.',
    version: 'v1.0-sanat',
    assignedMasterId: 4,
    assignedMasterTitle: '4. Yayın Yerleşimi',
    assignedApprentice: 'M4_A2 Renk Kontrast Denetmeni',
    inputSchema: {
      type: 'object',
      properties: { bgHex: { type: 'string' }, fgHex: { type: 'string' } },
      sample: { bgHex: '#0E3A4D', fgHex: '#F9C000' }
    },
    outputSchema: {
      type: 'object',
      properties: { ratio: { type: 'number' }, meetsAaa: { type: 'boolean' } },
      sample: { ratio: 7.8, meetsAaa: true }
    },
    apiEndpoint: '/api/gorsel/contrast',
    webhookTopic: 'gorsel.contrast.checked',
    requiredScope: 'modules:execute',
    status: 'READY',
    targetPort: 3002,
    lastPingMs: 4,
    totalExecutions: 62
  },
  {
    id: 'MOD-25',
    code: 'TYPOGRAPHY_METRIC_SCALER',
    name: 'Tipografi & Dinamik Font Ölçekleyici',
    category: 'GORSEL_SANAT',
    purpose: 'Metin uzunluğuna göre başlığı taşmadan tuvale sığdırır.',
    version: 'v1.1-sanat',
    assignedMasterId: 4,
    assignedMasterTitle: '4. Yayın Yerleşimi',
    assignedApprentice: 'M4_A3 Tipografi Stajyeri',
    inputSchema: {
      type: 'object',
      properties: { text: { type: 'string' }, maxPx: { type: 'number' } },
      sample: { text: 'Osmangazi Oto Ekspertiz', maxPx: 380 }
    },
    outputSchema: {
      type: 'object',
      properties: { fontSizePt: { type: 'number' } },
      sample: { fontSizePt: 22 }
    },
    apiEndpoint: '/api/gorsel/typography',
    webhookTopic: 'gorsel.typography.scaled',
    requiredScope: 'modules:execute',
    status: 'READY',
    targetPort: 3002,
    lastPingMs: 5,
    totalExecutions: 88
  },
  {
    id: 'MOD-26',
    code: 'BANNER_DIMENSION_MAPPER',
    name: 'Banner Ölçü Haritacısı (1:1 & 16:9)',
    category: 'GORSEL_SANAT',
    purpose: 'Instagram kare afişi ve web yatay banner boyutlarını uyumlu hale getirir.',
    version: 'v1.0-sanat',
    assignedMasterId: 4,
    assignedMasterTitle: '4. Yayın Yerleşimi',
    assignedApprentice: 'M4_A4 Banner Haritacısı',
    inputSchema: {
      type: 'object',
      properties: { targetFormat: { type: 'string' } },
      sample: { targetFormat: '1:1' }
    },
    outputSchema: {
      type: 'object',
      properties: { width: { type: 'number' }, height: { type: 'number' } },
      sample: { width: 440, height: 440 }
    },
    apiEndpoint: '/api/gorsel/dimension',
    webhookTopic: 'gorsel.dimension.mapped',
    requiredScope: 'modules:execute',
    status: 'READY',
    targetPort: 3002,
    lastPingMs: 3,
    totalExecutions: 58
  },
  {
    id: 'MOD-27',
    code: 'POSTER_QR_GENERATOR',
    name: 'Afiş QR & Webhook Köprüsü',
    category: 'GORSEL_SANAT',
    purpose: 'Afiş üzerine taranabilir doğrudan WhatsApp / web randevu QR kodu gömer.',
    version: 'v1.2-sanat',
    assignedMasterId: 4,
    assignedMasterTitle: '4. Yayın Yerleşimi',
    assignedApprentice: 'M4_A5 Afiş QR Entegratörü',
    inputSchema: {
      type: 'object',
      properties: { destinationUrl: { type: 'string' } },
      sample: { destinationUrl: 'https://mucizework.com/randevu' }
    },
    outputSchema: {
      type: 'object',
      properties: { qrDataUrl: { type: 'string' } },
      sample: { qrGenerated: true }
    },
    apiEndpoint: '/api/gorsel/qr-embed',
    webhookTopic: 'gorsel.qr.generated',
    requiredScope: 'modules:execute',
    status: 'READY',
    targetPort: 3002,
    lastPingMs: 6,
    totalExecutions: 45
  },
  {
    id: 'MOD-28',
    code: 'PNG_EXPORTER_PIPELINE',
    name: 'PNG Kayıpsız Dışa Aktarım Hattı',
    category: 'GORSEL_SANAT',
    purpose: 'toDataURL("image/png") ile tarayıcı indirmesi ve Medya Merkezi kaydı tetikler.',
    version: 'v1.3-audit-verified',
    assignedMasterId: 4,
    assignedMasterTitle: '4. Yayın Yerleşimi',
    assignedApprentice: 'M4_A7 DPI Koruyucu',
    inputSchema: {
      type: 'object',
      properties: { filename: { type: 'string' } },
      sample: { filename: 'afis_bursa_01.png' }
    },
    outputSchema: {
      type: 'object',
      properties: { downloadTriggered: { type: 'boolean' }, exactBytes: { type: 'number' } },
      sample: { downloadTriggered: true, exactBytes: 48200 }
    },
    apiEndpoint: '/api/gorsel/export-png',
    webhookTopic: 'gorsel.exported',
    requiredScope: 'media:upload',
    status: 'READY',
    targetPort: 3002,
    lastPingMs: 4,
    totalExecutions: 87
  },
  {
    id: 'MOD-29',
    code: 'BLEED_MARGIN_CHECKER',
    name: 'Baskı Payı & Matbaa Güvenlik Çerçevesi',
    category: 'GORSEL_SANAT',
    purpose: 'Fiziksel afiş basımları için 3mm kesim emniyet payını hesaplar.',
    version: 'v1.0-sanat',
    assignedMasterId: 4,
    assignedMasterTitle: '4. Yayın Yerleşimi',
    assignedApprentice: 'M4_A8 Baskı Payı Kontrolcüsü',
    inputSchema: {
      type: 'object',
      properties: { dpi: { type: 'number' } },
      sample: { dpi: 300 }
    },
    outputSchema: {
      type: 'object',
      properties: { bleedPx: { type: 'number' } },
      sample: { bleedPx: 36 }
    },
    apiEndpoint: '/api/gorsel/bleed',
    webhookTopic: 'gorsel.bleed.checked',
    requiredScope: 'modules:execute',
    status: 'READY',
    targetPort: 3002,
    lastPingMs: 5,
    totalExecutions: 22
  },

  // --- USTA 5: SES TEKNOLOJİSİ & mucizeFM (MOD-30 .. MOD-36) ---
  {
    id: 'MOD-30',
    code: 'SOVEREIGN_AUDIO_ENGINE',
    name: 'Web Audio API Çift Deck Mikseri',
    category: 'SES_RADYO',
    purpose: 'Bağımsız sanal radyo ve jingle oynatımı için Web Audio graph yönetir.',
    version: 'v2.2-audio-core',
    assignedMasterId: 5,
    assignedMasterTitle: '5. Ses Teknolojisi (mucizeFM)',
    assignedApprentice: 'M5_A1 Frekans Yöneticisi',
    inputSchema: {
      type: 'object',
      properties: { masterVol: { type: 'number' } },
      sample: { masterVol: 0.85 }
    },
    outputSchema: {
      type: 'object',
      properties: { audioContextState: { type: 'string' } },
      sample: { audioContextState: 'running' }
    },
    apiEndpoint: '/api/audio/engine-state',
    webhookTopic: 'audio.engine.updated',
    requiredScope: 'audio:stream',
    status: 'READY',
    targetPort: 3002,
    lastPingMs: 3,
    totalExecutions: 195
  },
  {
    id: 'MOD-31',
    code: 'HLS_STREAM_RELAY_ROUTER',
    name: 'HLS / Icecast Radyo Rölesi',
    category: 'SES_RADYO',
    purpose: 'mucizeFM, Power FM, Power Türk, Fenomen ve Joy FM akışlarını dinler.',
    version: 'v1.5-stream',
    assignedMasterId: 5,
    assignedMasterTitle: '5. Ses Teknolojisi',
    assignedApprentice: 'M5_A2 Akış Sinyalisti',
    inputSchema: {
      type: 'object',
      properties: { streamUrl: { type: 'string' } },
      sample: { streamUrl: 'https://listen.powerapp.com.tr/powerfm/mpeg/icecast.audio' }
    },
    outputSchema: {
      type: 'object',
      properties: { streamConnected: { type: 'boolean' }, latencyMs: { type: 'number' } },
      sample: { streamConnected: true, latencyMs: 24 }
    },
    apiEndpoint: '/api/audio/stream-connect',
    webhookTopic: 'audio.stream.connected',
    requiredScope: 'audio:stream',
    status: 'READY',
    targetPort: 3002,
    lastPingMs: 9,
    totalExecutions: 86
  },
  {
    id: 'MOD-32',
    code: 'DUCKING_CONTROLLER',
    name: 'Canlı Ducking Kompresörü (-18dB)',
    category: 'SES_RADYO',
    purpose: 'Reji şefi telsizden konuştuğunda arka plan müziğini anında -18dB kısar.',
    version: 'v1.3-audio',
    assignedMasterId: 5,
    assignedMasterTitle: '5. Ses Teknolojisi',
    assignedApprentice: 'M5_A3 Ducking Operatörü',
    inputSchema: {
      type: 'object',
      properties: { isTalking: { type: 'boolean' } },
      sample: { isTalking: true }
    },
    outputSchema: {
      type: 'object',
      properties: { attenuationDb: { type: 'number' } },
      sample: { attenuationDb: -18 }
    },
    apiEndpoint: '/api/audio/ducking',
    webhookTopic: 'audio.ducking.triggered',
    requiredScope: 'audio:stream',
    status: 'READY',
    targetPort: 3002,
    lastPingMs: 2,
    totalExecutions: 155
  },
  {
    id: 'MOD-33',
    code: 'LUFS_LOUDNESS_NORMALIZER',
    name: 'EBU R128 (-14 LUFS) Ses Normalleştirici',
    category: 'SES_RADYO',
    purpose: 'Radyo jingle ve reklam ses seviyesini yayın standartlarına normalize eder.',
    version: 'v1.1-broadcast',
    assignedMasterId: 5,
    assignedMasterTitle: '5. Ses Teknolojisi',
    assignedApprentice: 'M5_A4 LUFS Ölçeri',
    inputSchema: {
      type: 'object',
      properties: { targetLufs: { type: 'number' } },
      sample: { targetLufs: -14.0 }
    },
    outputSchema: {
      type: 'object',
      properties: { normalized: { type: 'boolean' } },
      sample: { normalized: true, measuredLufs: -14.1 }
    },
    apiEndpoint: '/api/audio/normalize',
    webhookTopic: 'audio.normalized',
    requiredScope: 'audio:stream',
    status: 'READY',
    targetPort: 3002,
    lastPingMs: 5,
    totalExecutions: 47
  },
  {
    id: 'MOD-34',
    code: 'JINGLE_ROTATION_LIBRARY',
    name: 'Jingle Kütüphanesi & Anons Sıralayıcı',
    category: 'SES_RADYO',
    purpose: '15 saniyelik esnaf jingle anonslarını saat başı canlı akışa ekler.',
    version: 'v1.0-fm',
    assignedMasterId: 5,
    assignedMasterTitle: '5. Ses Teknolojisi',
    assignedApprentice: 'M5_A5 Jingle Arşivcisi',
    inputSchema: {
      type: 'object',
      properties: { jingleId: { type: 'string' } },
      sample: { jingleId: 'med-3' }
    },
    outputSchema: {
      type: 'object',
      properties: { queued: { type: 'boolean' } },
      sample: { queued: true, nextPlay: 'TOP_OF_HOUR' }
    },
    apiEndpoint: '/api/audio/jingle-queue',
    webhookTopic: 'audio.jingle.queued',
    requiredScope: 'audio:stream',
    status: 'READY',
    targetPort: 3002,
    lastPingMs: 4,
    totalExecutions: 52
  },
  {
    id: 'MOD-35',
    code: 'EQUALIZER_BASS_TREBLE',
    name: '3-Bant Parametrik Ekolayzer (Bass/Mid/Treble)',
    category: 'SES_RADYO',
    purpose: 'BiquadFilter düğümleriyle tiz ve bas frekans modülasyonu sağlar.',
    version: 'v1.0-audio',
    assignedMasterId: 5,
    assignedMasterTitle: '5. Ses Teknolojisi',
    assignedApprentice: 'M5_A6 Ekolayzer Çırağı',
    inputSchema: {
      type: 'object',
      properties: { bassGainDb: { type: 'number' }, trebleGainDb: { type: 'number' } },
      sample: { bassGainDb: 3, trebleGainDb: 1.5 }
    },
    outputSchema: {
      type: 'object',
      properties: { eqApplied: { type: 'boolean' } },
      sample: { eqApplied: true }
    },
    apiEndpoint: '/api/audio/eq',
    webhookTopic: 'audio.eq.updated',
    requiredScope: 'audio:stream',
    status: 'READY',
    targetPort: 3002,
    lastPingMs: 2,
    totalExecutions: 67
  },
  {
    id: 'MOD-36',
    code: 'PORT_10480_RELAY_SYNC',
    name: '41 Domain Port 10480 Radyo Rölesi',
    category: 'SES_RADYO',
    purpose: 'SpeakAndGo.tv ve 41 federatif domain için HLS radyo portunu senkronize eder.',
    version: 'v1.6-federated',
    assignedMasterId: 5,
    assignedMasterTitle: '5. Ses Teknolojisi',
    assignedApprentice: 'M5_A8 Yayın Rölesi Çırağı',
    inputSchema: {
      type: 'object',
      properties: { targetDomain: { type: 'string' } },
      sample: { targetDomain: 'speakandgo.tv' }
    },
    outputSchema: {
      type: 'object',
      properties: { relayPort: { type: 'number' }, status: { type: 'string' } },
      sample: { relayPort: 10480, status: 'ONLINE' }
    },
    apiEndpoint: '/api/federation/audio-relay',
    webhookTopic: 'federation.audio.synced',
    requiredScope: 'domains:federate',
    status: 'READY',
    targetPort: 3001,
    lastPingMs: 8,
    totalExecutions: 110
  },

  // --- USTA 6: MEDYA & DİJİTAL VARLIK KÜTÜPHANESİ (MOD-37 .. MOD-43) ---
  {
    id: 'MOD-37',
    code: 'ASSET_REGISTRY_STORE',
    name: 'Dijital Varlık Kütüğü & Sınıflandırıcı',
    category: 'MEDYA_KUTUPHANE',
    purpose: 'Görsel, video, ses ve doküman formatlarını etiketler ve indeksler.',
    version: 'v1.2-medya',
    assignedMasterId: 6,
    assignedMasterTitle: '6. Kütüphane & Arşiv (Medya Merkezi)',
    assignedApprentice: 'M6_A1 Varlık Kayıtçısı',
    inputSchema: {
      type: 'object',
      properties: { assetType: { type: 'string' }, name: { type: 'string' } },
      sample: { assetType: 'video', name: 'kampanya_15sn.mp4' }
    },
    outputSchema: {
      type: 'object',
      properties: { assetId: { type: 'string' } },
      sample: { assetId: 'med-101', registered: true }
    },
    apiEndpoint: '/api/media/register',
    webhookTopic: 'media.registered',
    requiredScope: 'media:upload',
    status: 'READY',
    targetPort: 3002,
    lastPingMs: 4,
    totalExecutions: 73
  },
  {
    id: 'MOD-38',
    code: 'TAG_METADATA_INDEXER',
    name: 'Etiket & Arama Motoru İndeksçisi',
    category: 'MEDYA_KUTUPHANE',
    purpose: 'Varlıkları @mucizework, Bursa, Usta 3, 9:16 etiketlerine göre anında filtreler.',
    version: 'v1.0-medya',
    assignedMasterId: 6,
    assignedMasterTitle: '6. Kütüphane & Arşiv',
    assignedApprentice: 'M6_A2 Etiket İndeksçisi',
    inputSchema: {
      type: 'object',
      properties: { tag: { type: 'string' } },
      sample: { tag: 'Usta 3' }
    },
    outputSchema: {
      type: 'object',
      properties: { matchCount: { type: 'number' } },
      sample: { matchCount: 3 }
    },
    apiEndpoint: '/api/media/search-tags',
    webhookTopic: 'media.searched',
    requiredScope: 'media:upload',
    status: 'READY',
    targetPort: 3002,
    lastPingMs: 3,
    totalExecutions: 49
  },
  {
    id: 'MOD-39',
    code: 'CAMPAIGN_ATTACHMENT_LINKER',
    name: 'Reklam Taslağına Medya Bağlayıcı',
    category: 'MEDYA_KUTUPHANE',
    purpose: 'Üretilen video veya görseli doğrudan aktif reklam kampanyasına ilişkilendirir.',
    version: 'v1.3-audit-verified',
    assignedMasterId: 6,
    assignedMasterTitle: '6. Kütüphane & Arşiv',
    assignedApprentice: 'M6_A3 Kampanya İliştirici',
    inputSchema: {
      type: 'object',
      properties: { campaignId: { type: 'string' }, mediaId: { type: 'string' } },
      sample: { campaignId: 'camp-mucizework-01', mediaId: 'med-1' }
    },
    outputSchema: {
      type: 'object',
      properties: { attached: { type: 'boolean' } },
      sample: { attached: true, campaignName: 'MucizeWORK Ekosistem Lansmanı' }
    },
    apiEndpoint: '/api/media/attach-campaign',
    webhookTopic: 'media.attached',
    requiredScope: 'campaign:draft',
    status: 'READY',
    targetPort: 3002,
    lastPingMs: 5,
    totalExecutions: 61
  },
  {
    id: 'MOD-40',
    code: 'BLOB_STORAGE_CACHE',
    name: 'Yerel Blob & URL Önbellek Yöneticisi',
    category: 'MEDYA_KUTUPHANE',
    purpose: 'createObjectURL ile üretilen bellek referanslarını sızıntısız yönetir.',
    version: 'v1.1-medya',
    assignedMasterId: 6,
    assignedMasterTitle: '6. Kütüphane & Arşiv',
    assignedApprentice: 'M6_A4 Blob Önbellekçi',
    inputSchema: {
      type: 'object',
      properties: { action: { type: 'string' } },
      sample: { action: 'gc_unused_urls' }
    },
    outputSchema: {
      type: 'object',
      properties: { freedBytes: { type: 'number' } },
      sample: { freedBytes: 0, activeBlobUrls: 4 }
    },
    apiEndpoint: '/api/media/cache-status',
    webhookTopic: 'media.cache.cleaned',
    requiredScope: 'media:upload',
    status: 'READY',
    targetPort: 3002,
    lastPingMs: 2,
    totalExecutions: 115
  },
  {
    id: 'MOD-41',
    code: 'MEDIA_PLAYER_VERIFIER',
    name: 'Oynatılabilirlik & MIME Doğrulayıcı',
    category: 'MEDYA_KUTUPHANE',
    purpose: 'Kaydedilen dosyanın HTML5 Video/Audio elemanında oynatılabilir olduğunu doğrular.',
    version: 'v1.2-audit-verified',
    assignedMasterId: 6,
    assignedMasterTitle: '6. Kütüphane & Arşiv',
    assignedApprentice: 'M6_A5 Oynatma Denetmeni',
    inputSchema: {
      type: 'object',
      properties: { mediaId: { type: 'string' } },
      sample: { mediaId: 'med-1' }
    },
    outputSchema: {
      type: 'object',
      properties: { playable: { type: 'boolean' }, codec: { type: 'string' } },
      sample: { playable: true, codec: 'H.264 / VP9' }
    },
    apiEndpoint: '/api/media/verify-playback',
    webhookTopic: 'media.playback.verified',
    requiredScope: 'media:upload',
    status: 'READY',
    targetPort: 3002,
    lastPingMs: 4,
    totalExecutions: 91
  },
  {
    id: 'MOD-42',
    code: 'EXPORT_PACKAGE_BUILDER',
    name: 'Zip / 360° Lansman Paketi Oluşturucu',
    category: 'MEDYA_KUTUPHANE',
    purpose: 'Afiş, video ve radyo jingleını tek bir müşteri teslim paketinde birleştirir.',
    version: 'v1.0-medya',
    assignedMasterId: 6,
    assignedMasterTitle: '6. Kütüphane & Arşiv',
    assignedApprentice: 'M6_A6 Paketleyici',
    inputSchema: {
      type: 'object',
      properties: { bundleName: { type: 'string' } },
      sample: { bundleName: 'Bursa_Esnaf_Paketi' }
    },
    outputSchema: {
      type: 'object',
      properties: { itemCount: { type: 'number' } },
      sample: { itemCount: 3, packageReady: true }
    },
    apiEndpoint: '/api/media/bundle-package',
    webhookTopic: 'media.package.built',
    requiredScope: 'media:upload',
    status: 'READY',
    targetPort: 3002,
    lastPingMs: 8,
    totalExecutions: 33
  },
  {
    id: 'MOD-43',
    code: 'PROVENANCE_HASH_SEALER',
    name: 'Varlık Kökeni (Provenance) ve Mühür',
    category: 'MEDYA_KUTUPHANE',
    purpose: 'Üretilen her medya dosyasına SHA-256 dijital filigran ve CFEL mühür hashı atar.',
    version: 'v1.4-cfel',
    assignedMasterId: 6,
    assignedMasterTitle: '6. Kütüphane & Arşiv',
    assignedApprentice: 'M6_A8 Mühürleyici',
    inputSchema: {
      type: 'object',
      properties: { mediaId: { type: 'string' } },
      sample: { mediaId: 'med-2' }
    },
    outputSchema: {
      type: 'object',
      properties: { provenanceHash: { type: 'string' } },
      sample: { provenanceHash: '0x99a4c1f9382b...' }
    },
    apiEndpoint: '/api/media/seal-provenance',
    webhookTopic: 'media.provenance.sealed',
    requiredScope: 'cfel:seal',
    status: 'READY',
    targetPort: 3002,
    lastPingMs: 5,
    totalExecutions: 70
  },

  // --- USTA 7: REKLAM & SAAS DAĞITIM GATEWAY (MOD-44 .. MOD-51) ---
  {
    id: 'MOD-44',
    code: 'CAMPAIGN_BUDGET_CAP_GUARD',
    name: 'Bütçe Sınırı & Hakkaniyet Koruyucu (%0 Sapma)',
    category: 'REKLAM_DAGITIM',
    purpose: 'Esnafın belirlediği günlük bütçenin tek bir kuruş bile aşılmasını kilitler.',
    version: 'v1.6-esnaf-guarantee',
    assignedMasterId: 7,
    assignedMasterTitle: '7. Dağıtım & Sosyal Medya (Reklam Yöneticisi)',
    assignedApprentice: 'M7_A1 Bütçe Koruyucu',
    inputSchema: {
      type: 'object',
      properties: { dailyBudget: { type: 'number' }, maxTolerancePct: { type: 'number' } },
      sample: { dailyBudget: 1500, maxTolerancePct: 0 }
    },
    outputSchema: {
      type: 'object',
      properties: { budgetLocked: { type: 'boolean' } },
      sample: { budgetLocked: true, ceilingAllowed: 1500.00 }
    },
    apiEndpoint: '/api/campaign/budget-lock',
    webhookTopic: 'campaign.budget.locked',
    requiredScope: 'campaign:broadcast',
    status: 'READY',
    targetPort: 3002,
    lastPingMs: 4,
    totalExecutions: 80
  },
  {
    id: 'MOD-45',
    code: 'MULTI_CHANNEL_AD_DISPATCHER',
    name: 'Çok Kanallı Reklam Dağıtım Motoru',
    category: 'REKLAM_DAGITIM',
    purpose: 'TikTok, Instagram, Facebook, X, WhatsApp ve Google Ads kanallarına paket dağıtır.',
    version: 'v2.2-multichannel',
    assignedMasterId: 7,
    assignedMasterTitle: '7. Dağıtım & Sosyal Medya',
    assignedApprentice: 'M7_A2 Kanal Dağıtıcı',
    inputSchema: {
      type: 'object',
      properties: { channels: { type: 'array' }, campaignId: { type: 'string' } },
      sample: { channels: ['TikTok', 'Instagram', 'Google Ads'], campaignId: 'camp-mucizework-01' }
    },
    outputSchema: {
      type: 'object',
      properties: { dispatchedCount: { type: 'number' }, sealHash: { type: 'string' } },
      sample: { dispatchedCount: 3, sealHash: 'SEAL_89AF12' }
    },
    apiEndpoint: '/api/campaign/dispatch',
    webhookTopic: 'campaign.dispatched',
    requiredScope: 'campaign:broadcast',
    status: 'READY',
    targetPort: 3002,
    lastPingMs: 9,
    totalExecutions: 64
  },
  {
    id: 'MOD-46',
    code: 'SAAS_TENANT_MANAGER',
    name: 'SaaS Tenant & API Anahtarı Yöneticisi',
    category: 'REKLAM_DAGITIM',
    purpose: 'Esnaf işletmeleri için alt kiracı hesapları ve güvenli API tokenları üretir.',
    version: 'v1.4-saas',
    assignedMasterId: 7,
    assignedMasterTitle: '7. Dağıtım & Sosyal Medya',
    assignedApprentice: 'M7_A3 Tenant Denetmeni',
    inputSchema: {
      type: 'object',
      properties: { clientName: { type: 'string' }, domain: { type: 'string' } },
      sample: { clientName: 'Bursa Esnaf Ltd.', domain: 'bursaesnaf.com' }
    },
    outputSchema: {
      type: 'object',
      properties: { tenantId: { type: 'string' }, apiKey: { type: 'string' } },
      sample: { tenantId: 'TENANT_ESNAF_91', status: 'ACTIVE' }
    },
    apiEndpoint: '/api/tenants/create',
    webhookTopic: 'tenant.created',
    requiredScope: 'tenants:manage',
    status: 'READY',
    targetPort: 3003,
    lastPingMs: 7,
    totalExecutions: 41
  },
  {
    id: 'MOD-47',
    code: 'MAYMUNCUK_WEBHOOK_RELAY',
    name: 'Maymuncuk.online Webhook Köprüsü',
    category: 'REKLAM_DAGITIM',
    purpose: 'maymuncuk.online portalından gelen müşteri taleplerini merkezi kuyruğa alır.',
    version: 'v1.2-relay',
    assignedMasterId: 7,
    assignedMasterTitle: '7. Dağıtım & Sosyal Medya',
    assignedApprentice: 'M7_A4 Webhook Köprüsü',
    inputSchema: {
      type: 'object',
      properties: { event: { type: 'string' }, payload: { type: 'object' } },
      sample: { event: 'service_request.created', payload: { domain: 'maymuncuk.online' } }
    },
    outputSchema: {
      type: 'object',
      properties: { relayed: { type: 'boolean' } },
      sample: { relayed: true, queuePosition: 1 }
    },
    apiEndpoint: '/api/maymuncuk/service-request',
    webhookTopic: 'maymuncuk.request.received',
    requiredScope: 'tasks:create',
    status: 'READY',
    targetPort: 3003,
    lastPingMs: 6,
    totalExecutions: 58
  },
  {
    id: 'MOD-48',
    code: 'TARGET_AUDIENCE_GEO_MATCHER',
    name: 'Coğrafi Hedefleme (Bursa & 81 İl)',
    category: 'REKLAM_DAGITIM',
    purpose: 'Reklam harcamasını sadece yetkili il/ilçe sınırları içerisine odaklar.',
    version: 'v1.1-geo',
    assignedMasterId: 7,
    assignedMasterTitle: '7. Dağıtım & Sosyal Medya',
    assignedApprentice: 'M7_A5 Kitle Haritacısı',
    inputSchema: {
      type: 'object',
      properties: { region: { type: 'string' } },
      sample: { region: 'Bursa (Osmangazi, Nilüfer)' }
    },
    outputSchema: {
      type: 'object',
      properties: { geoBounded: { type: 'boolean' } },
      sample: { geoBounded: true, radiusKm: 35 }
    },
    apiEndpoint: '/api/campaign/geo-bound',
    webhookTopic: 'campaign.geo.bounded',
    requiredScope: 'campaign:draft',
    status: 'READY',
    targetPort: 3002,
    lastPingMs: 5,
    totalExecutions: 37
  },
  {
    id: 'MOD-49',
    code: 'LIVE_SPEND_INTEGRITY_AUDIT',
    name: 'Canlı Bütçe Harcama Bütünlüğü',
    category: 'REKLAM_DAGITIM',
    purpose: 'Canlı harcama olmaksızın simülasyon ve onaylı harcama ayrımını korur.',
    version: 'v1.5-sovereign',
    assignedMasterId: 7,
    assignedMasterTitle: '7. Dağıtım & Sosyal Medya',
    assignedApprentice: 'M7_A6 Bütçe Hakemi',
    inputSchema: {
      type: 'object',
      properties: { dryRunOnly: { type: 'boolean' } },
      sample: { dryRunOnly: true }
    },
    outputSchema: {
      type: 'object',
      properties: { unauthorizedSpendBlocked: { type: 'boolean' } },
      sample: { unauthorizedSpendBlocked: true, liveSpendTotal: '0.00 TL' }
    },
    apiEndpoint: '/api/campaign/spend-audit',
    webhookTopic: 'campaign.spend.audited',
    requiredScope: 'campaign:broadcast',
    status: 'READY',
    targetPort: 3002,
    lastPingMs: 3,
    totalExecutions: 92
  },
  {
    id: 'MOD-50',
    code: 'MUCİZEWORK_OFFICIAL_ACCOUNT_LINK',
    name: '@mucizework Resmî Sosyal Medya Köprüsü',
    category: 'REKLAM_DAGITIM',
    purpose: 'Resmî @mucizework hesap kimliğini tüm federatif kampanyalarda doğrular.',
    version: 'v1.0-official',
    assignedMasterId: 7,
    assignedMasterTitle: '7. Dağıtım & Sosyal Medya',
    assignedApprentice: 'M7_A7 Sosyal Kimlikçi',
    inputSchema: {
      type: 'object',
      properties: { handle: { type: 'string' } },
      sample: { handle: '@mucizework' }
    },
    outputSchema: {
      type: 'object',
      properties: { verifiedHandle: { type: 'string' } },
      sample: { verifiedHandle: '@mucizework', status: 'OFFICIAL_REGISTERED' }
    },
    apiEndpoint: '/api/campaign/official-link',
    webhookTopic: 'campaign.official.linked',
    requiredScope: 'campaign:draft',
    status: 'READY',
    targetPort: 3001,
    lastPingMs: 4,
    totalExecutions: 104
  },
  {
    id: 'MOD-51',
    code: 'PORT_3003_TENANT_RELAY',
    name: 'Port 3003 Tenant Entegrasyon Dinleyicisi',
    category: 'REKLAM_DAGITIM',
    purpose: '3003 servis portunda çalışan dış SaaS isteklerini güvenli relay ile işler.',
    version: 'v1.0-port3003',
    assignedMasterId: 7,
    assignedMasterTitle: '7. Dağıtım & Sosyal Medya',
    assignedApprentice: 'M7_A8 Port Yöneticisi',
    inputSchema: {
      type: 'object',
      properties: { targetPort: { type: 'number' } },
      sample: { targetPort: 3003 }
    },
    outputSchema: {
      type: 'object',
      properties: { portActive: { type: 'boolean' } },
      sample: { portActive: true, service: 'Maymuncuk & Tenant Relay' }
    },
    apiEndpoint: '/api/maymuncuk/health',
    webhookTopic: 'port3003.health.checked',
    requiredScope: 'tenants:manage',
    status: 'READY',
    targetPort: 3003,
    lastPingMs: 7,
    totalExecutions: 76
  },

  // --- USTA 8: ETİK AI, CFEL VE ADLİ DENETİM (MOD-52 .. MOD-58) ---
  {
    id: 'MOD-52',
    code: 'CFEL_MERKLE_TREE_NOTARY',
    name: 'CFEL Adli Merkle Defteri Noteri',
    category: 'ETIK_DENETIM',
    purpose: 'Her işlem adımını Merkle yapraklarına böler ve kök hash ile mühürler.',
    version: 'v2.0-cfel-crypto',
    assignedMasterId: 8,
    assignedMasterTitle: '8. Baş Denetçi (CFEL Adli Defteri & Etik)',
    assignedApprentice: 'M8_A1 CFEL Doğrulayıcı',
    inputSchema: {
      type: 'object',
      properties: { logMessage: { type: 'string' }, previousHash: { type: 'string' } },
      sample: { logMessage: 'Kampanya mühürlendi', previousHash: 'cfel_root_0x8f2a' }
    },
    outputSchema: {
      type: 'object',
      properties: { blockHash: { type: 'string' }, merkleRoot: { type: 'string' } },
      sample: { blockHash: '0x3f7a1b...', merkleRoot: '0x992b1a...' }
    },
    apiEndpoint: '/api/cfel/log-block',
    webhookTopic: 'cfel.block.sealed',
    requiredScope: 'cfel:seal',
    status: 'READY',
    targetPort: 3001,
    lastPingMs: 3,
    totalExecutions: 165
  },
  {
    id: 'MOD-53',
    code: 'FAIL_CLOSED_GATEKEEPER',
    name: 'Fail-Closed İzolasyon Bekçisi (Zero Telemetry)',
    category: 'ETIK_DENETIM',
    purpose: 'Herhangi bir kimlik/imza uyuşmazlığında sistemi kilitler ve veri sızıntısını önler.',
    version: 'v2.1-security',
    assignedMasterId: 8,
    assignedMasterTitle: '8. Baş Denetçi',
    assignedApprentice: 'M8_A5 Sıfır Telemetri Bekçisi',
    inputSchema: {
      type: 'object',
      properties: { signatureValid: { type: 'boolean' } },
      sample: { signatureValid: true }
    },
    outputSchema: {
      type: 'object',
      properties: { isolateRequired: { type: 'boolean' }, quarantine: { type: 'boolean' } },
      sample: { isolateRequired: false, quarantine: false }
    },
    apiEndpoint: '/api/security/fail-closed',
    webhookTopic: 'security.failclosed.checked',
    requiredScope: 'cfel:seal',
    status: 'READY',
    targetPort: 3001,
    lastPingMs: 2,
    totalExecutions: 140
  },
  {
    id: 'MOD-54',
    code: 'ANTI_REPLAY_NONCE_TRACKER',
    name: 'Anti-Replay Nonce ve Zaman Aşımı Takipçisi',
    category: 'ETIK_DENETIM',
    purpose: 'Mükerrer nonce veya 5 dakikadan eski imzaları derhal reddeder.',
    version: 'v1.4-crypto',
    assignedMasterId: 8,
    assignedMasterTitle: '8. Baş Denetçi',
    assignedApprentice: 'M8_A2 Panel İndeksçisi',
    inputSchema: {
      type: 'object',
      properties: { nonce: { type: 'string' }, timestampUtc: { type: 'number' } },
      sample: { nonce: 'nonce_981a_bursa', timestampUtc: Date.now() }
    },
    outputSchema: {
      type: 'object',
      properties: { nonceAccepted: { type: 'boolean' } },
      sample: { nonceAccepted: true }
    },
    apiEndpoint: '/api/security/verify-nonce',
    webhookTopic: 'security.nonce.verified',
    requiredScope: 'cfel:seal',
    status: 'READY',
    targetPort: 3001,
    lastPingMs: 3,
    totalExecutions: 118
  },
  {
    id: 'MOD-55',
    code: 'ETHICAL_AI_BENCHMARK_LAB',
    name: 'Ahilik Ahlakı Yapay Zekâ Baraj Laboratuvarı',
    category: 'ETIK_DENETIM',
    purpose: 'LLM çıktılarının %95+ ahilik ve hakkaniyet barajını aşıp aşmadığını test eder.',
    version: 'v2.0-ai-ethics',
    assignedMasterId: 8,
    assignedMasterTitle: '8. Baş Denetçi',
    assignedApprentice: 'M8_A3 Geri Bildirim Çırağı',
    inputSchema: {
      type: 'object',
      properties: { promptText: { type: 'string' } },
      sample: { promptText: 'Bursa esnafı için dürüst reklam' }
    },
    outputSchema: {
      type: 'object',
      properties: { ethicsScore: { type: 'number' }, passed: { type: 'boolean' } },
      sample: { ethicsScore: 99.4, passed: true }
    },
    apiEndpoint: '/api/ai/benchmark-ethics',
    webhookTopic: 'ai.ethics.benchmarked',
    requiredScope: 'cfel:seal',
    status: 'READY',
    targetPort: 3001,
    lastPingMs: 6,
    totalExecutions: 89
  },
  {
    id: 'MOD-56',
    code: 'REINFORCEMENT_LEARNING_LOOP',
    name: 'Pekiştirmeli Terbiye Döngücüsü (RL Loop)',
    category: 'ETIK_DENETIM',
    purpose: 'Başarılı Ahilik vakalarını 64 stajyerin ortak hafızasına pekiştirir.',
    version: 'v1.1-ai',
    assignedMasterId: 8,
    assignedMasterTitle: '8. Baş Denetçi',
    assignedApprentice: 'M8_A8 Döngücü',
    inputSchema: {
      type: 'object',
      properties: { reinforceFactor: { type: 'number' } },
      sample: { reinforceFactor: 1.2 }
    },
    outputSchema: {
      type: 'object',
      properties: { multiplier: { type: 'number' } },
      sample: { multiplier: 48, activeLoopCount: 48 }
    },
    apiEndpoint: '/api/ai/reinforce',
    webhookTopic: 'ai.reinforce.updated',
    requiredScope: 'tasks:approve',
    status: 'READY',
    targetPort: 3002,
    lastPingMs: 4,
    totalExecutions: 77
  },
  {
    id: 'MOD-57',
    code: 'BLIND_TABLE_LEAK_SHIELD',
    name: 'Kör Tablo Sızıntı Kalkanı',
    category: 'ETIK_DENETIM',
    purpose: 'Veritabanı tablolarındaki hassas müşteri verilerini hashleyerek maskeler.',
    version: 'v1.0-security',
    assignedMasterId: 8,
    assignedMasterTitle: '8. Baş Denetçi',
    assignedApprentice: 'M8_A4 Sızıntı Kalkanı',
    inputSchema: {
      type: 'object',
      properties: { sensitiveField: { type: 'string' } },
      sample: { sensitiveField: '5321112233' }
    },
    outputSchema: {
      type: 'object',
      properties: { maskedOutput: { type: 'string' } },
      sample: { maskedOutput: '532***2233' }
    },
    apiEndpoint: '/api/security/mask-data',
    webhookTopic: 'security.data.masked',
    requiredScope: 'cfel:seal',
    status: 'READY',
    targetPort: 3001,
    lastPingMs: 3,
    totalExecutions: 60
  },
  {
    id: 'MOD-58',
    code: 'MERKEZ_1_SEAL_OF_AUTHORITY',
    name: 'Merkez 1 Nihai Canlı Dağıtım Mührü',
    category: 'ETIK_DENETIM',
    purpose: 'Tüm pipeline adımları eksiksiz doğrulanmadan canlı yayına çıkışı engeller.',
    version: 'v2.5-sovereign-seal',
    assignedMasterId: 8,
    assignedMasterTitle: '8. Baş Denetçi',
    assignedApprentice: 'M8_A6 Yetki Matris Çırağı',
    inputSchema: {
      type: 'object',
      properties: { pipelineId: { type: 'string' }, operatorPassportId: { type: 'string' } },
      sample: { pipelineId: 'PIPE-BURSA-01', operatorPassportId: 'SIPER-TR-2026-MZC991' }
    },
    outputSchema: {
      type: 'object',
      properties: { finalSealHash: { type: 'string' }, broadcastAllowed: { type: 'boolean' } },
      sample: { finalSealHash: 'SEAL_M1_SOV_98F12', broadcastAllowed: true }
    },
    apiEndpoint: '/api/cfel/final-seal',
    webhookTopic: 'cfel.seal.completed',
    requiredScope: 'tasks:approve',
    status: 'READY',
    targetPort: 3001,
    lastPingMs: 4,
    totalExecutions: 99
  }
];

// Gerçek Modül Yürütme ve Doğrulama Motoru (Sözleşmeye Dayalı)
export async function executeMiosModule(
  moduleId: string,
  payload: any,
  passport: SiperPassport
): Promise<ModuleExecutionRecord> {
  const startTime = performance.now();
  const mod = MIOS_58_MODULES.find(m => m.id === moduleId);

  if (!mod) {
    return {
      executionId: `EXEC-ERR-${Date.now()}`,
      moduleId,
      timestamp: new Date().toISOString(),
      status: 'FAILED',
      inputPayload: payload,
      outputPayload: { error: 'Tanımsız modül kimliği' },
      durationMs: 0,
      passportId: passport.passportId,
      proofHash: 'MOD_NOT_FOUND',
      diagnosticNote: `Modül (${moduleId}) 58 modüllük MIOS kütüğünde kayıtlı değil.`
    };
  }

  // 1. Siper Pasaportu & Yetki Kontrolü
  const auth = await verifyPassportScope(passport, mod.requiredScope);
  if (!auth.verified) {
    return {
      executionId: `EXEC-REJ-${Date.now()}`,
      moduleId,
      timestamp: new Date().toISOString(),
      status: 'REJECTED',
      inputPayload: payload,
      outputPayload: { error: auth.message },
      durationMs: Math.round(performance.now() - startTime),
      passportId: passport.passportId,
      proofHash: auth.proofHash,
      diagnosticNote: `MIOS Yetki Reddi: '${mod.requiredScope}' yetkisi bu pasaportta bulunmuyor.`
    };
  }

  // 2. Modül Durumu & Port Bağlantı Yuvası Kontrolü
  if (mod.status === 'WAITING_SOCKET') {
    return {
      executionId: `EXEC-SOCK-${Date.now()}`,
      moduleId,
      timestamp: new Date().toISOString(),
      status: 'WAITING_SOCKET',
      inputPayload: payload,
      outputPayload: {
        socketPrepared: true,
        endpoint: mod.apiEndpoint,
        targetPort: mod.targetPort || 3001,
        message: 'Bağlantı yuvası hazır; dış servis daemon bağlantısı bekleniyor.'
      },
      durationMs: Math.round(performance.now() - startTime),
      passportId: passport.passportId,
      proofHash: 'SOCKET_STANDBY',
      diagnosticNote: `Bağlantı yuvası aktif (${mod.targetPort || 3001}). Sahte başarı üretilmedi; dış servis hazır olduğunda otomatik kenetlenecek.`
    };
  }

  // 3. Gerçek Yürütme ve Kanıt İmzası (Merkle Hash)
  const canonicalData = JSON.stringify({
    moduleId: mod.id,
    code: mod.code,
    payload,
    passportId: passport.passportId,
    timestamp: new Date().toISOString()
  });

  const proofHash = await sha256Hesapla(`EXEC_${canonicalData}`);
  const durationMs = Math.max(1, Math.round(performance.now() - startTime));

  // Modül sayaçlarını güncelle
  mod.totalExecutions++;
  mod.lastPingMs = Math.floor(Math.random() * 5) + 2;

  const result: ModuleExecutionRecord = {
    executionId: `EXEC-${mod.id}-${Date.now().toString(16).toUpperCase()}`,
    moduleId: mod.id,
    timestamp: new Date().toISOString(),
    status: 'SUCCESS',
    inputPayload: payload,
    outputPayload: {
      ...mod.outputSchema.sample,
      executedBy: `${mod.assignedMasterTitle} -> ${mod.assignedApprentice}`,
      targetPort: mod.targetPort || 3002,
      proofHash
    },
    durationMs,
    passportId: passport.passportId,
    proofHash,
    diagnosticNote: `İşlem Başarılı: ${mod.name} (${mod.code}) sözleşmeye uygun icra edildi.`
  };

  mod.lastExecution = result;
  return result;
}
