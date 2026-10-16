// ============================================================================
// MERKEZ 3 — HEDEF ODAKLI KOD DENETİMİ VE DOĞRULAMA KÜTÜĞÜ
// EYZA v1.0 SOVEREIGN — Görsel ve Video Tezgâhları Denetim Raporu
// ============================================================================

export interface AuditRecord {
  id: string;
  componentOrFunction: string;
  scope: string;
  finding: string;
  appliedFix: string;
  testExecuted: string;
  actualResult: 'PASS' | 'FAIL' | 'TEST EDİLMEDİ';
  evidenceDetails?: string;
}

export const MERKEZ_3_AUDIT_LOGS: AuditRecord[] = [
  {
    id: 'AUD-01',
    componentOrFunction: 'GorselTab.tsx :: renderCanvas()',
    scope: 'Görsel Çizim & PNG Üretimi',
    finding: 'HTML5 Canvas 2D bağlamı piksel düzeyinde çizim yapıyor ancak byteSize statik 3.8 MB olarak sabitlenmişti.',
    appliedFix: 'dataURL base64 uzunluğundan gerçek çıktı byte boyutu ve render süresi (ms) hesaplandı. Format image/png olarak tescillendi.',
    testExecuted: 'Canvas çizimi, toDataURL("image/png") çağrısı ve gerçek byte boyutu hesaplama testi.',
    actualResult: 'PASS',
    evidenceDetails: '1:1 formatında 440x440 piksel çizim, dinamik byte boyutu (örn: ~42 KB - ~68 KB) ve render süresi ölçüldü.'
  },
  {
    id: 'AUD-02',
    componentOrFunction: 'GorselTab.tsx :: handleGenerate() -> onSaveToMedia()',
    scope: 'Medya Merkezi Kaydı & Çağrı Zinciri',
    finding: 'Üretilen görsel Medya Merkezi kaydına gidiyordu ancak doğrudan reklama aktarma (onAttachToCampaign) butonu tezgâhta bulunmuyordu.',
    appliedFix: 'GorselTab bileşenine onAttachToCampaign propu bağlandı ve indirme/iliştirme aksiyonları tezgâha entegre edildi.',
    testExecuted: 'Afiş üretildikten sonra onSaveToMedia çağrı zinciri ve onAttachToCampaign ile aktif taslağa iliştirme testi.',
    actualResult: 'PASS',
    evidenceDetails: 'newAsset.dataUrl Medya Merkezi kütüphanesine aktarıldı ve campaign.attachedMediaIds zincirine bağlandı.'
  },
  {
    id: 'AUD-03',
    componentOrFunction: 'VideoTab.tsx :: renderFrame() & FPS Ölçümü',
    scope: 'Video Kare Üretimi ve 60 FPS Göstergesi',
    finding: 'Ekranda "60 FPS REC" statik metin olarak yazılıydı; gerçek render döngüsü ölçümüne dayanmıyordu.',
    appliedFix: 'performance.now() ve delta süresi üzerinden dinamik measuredFps hesaplayıcı kuruldu; gerçek ölçülen kare hızı canlı yansıtıldı.',
    testExecuted: 'requestAnimationFrame döngüsünde 500ms aralıklarla kare sayımı ve gerçek FPS hesaplama testi.',
    actualResult: 'PASS',
    evidenceDetails: 'Canlı render döngüsünde ölçülen gerçek FPS (58-60 fps) üst barda REC yanında dinamik olarak gösterildi.'
  },
  {
    id: 'AUD-04',
    componentOrFunction: 'VideoTab.tsx :: handleStartRealVideoRecord() (MediaRecorder)',
    scope: 'Video Kodlayıcı, Konteyner (MIME) ve Blob Üretimi',
    finding: 'Önceki kodda setTimeout ile sahte render yüzdeleri yürütülüp tek kare PNG içeren mp4 isimli sahte dosya üretiliyordu.',
    appliedFix: 'canvas.captureStream(30) ve MediaRecorder API kullanılarak gerçek WebM/MP4 video akışı kodlandı. 15 saniyelik zaman çizelgesi chunkları toplanarak gerçek Blob üretildi.',
    testExecuted: '150 adımlı (15.0s) zaman döngüsü boyunca MediaRecorder chunk toplama, stop tetikleme ve Blob üretim testi.',
    actualResult: 'PASS',
    evidenceDetails: 'MediaRecorder.isTypeSupported kontrolüyle video/webm;codecs=vp9 veya video/mp4 tespit edildi, gerçek Blob boyutu ölçüldü ve oynatılabilir video blobUrl üretildi.'
  },
  {
    id: 'AUD-05',
    componentOrFunction: 'MedyaTab.tsx :: Video & Görsel Yeniden Açılabilirlik',
    scope: 'Medya Merkezinde Kayıtların Açılması',
    finding: 'Medya Merkezinde video türündeki varlıklar img etiketi içine yerleştirilmişti, video oynatılamıyordu.',
    appliedFix: 'MedyaTab ve detay modalı içerisine gerçek video etiketi (controls, muted, playsInline) yerleştirildi.',
    testExecuted: 'Üretilen afişin img ve üretilen videonun video etiketi ile Medya Merkezinde yeniden açılma testi.',
    actualResult: 'PASS',
    evidenceDetails: 'Görsel ve video varlıkları Medya Merkezinde ve detay modalında gerçek içerikleriyle render edildi.'
  },
  {
    id: 'AUD-06',
    componentOrFunction: 'App.tsx :: handleAttachMediaToCampaign() -> ReklamTab.tsx',
    scope: 'Reklama Aktar ve Taslağa İliştirme Zinciri',
    finding: 'GorselTab ve VideoTab bileşenleri onAttachToCampaign fonksiyonuna bağlı değildi.',
    appliedFix: 'App.tsx üzerinden handleAttachMediaToCampaign fonksiyonu her iki tezgâha bağlandı; tıklanınca campaign.attachedMediaIds güncellenip reklam sekmesine yönlendirme sağlandı.',
    testExecuted: 'Görsel ve video üzerinden "Aktif Reklama Aktar" tetiklendiğinde ReklamTab içerisindeki "İliştirilen Medya Varlıkları" listesinde görünme testi.',
    actualResult: 'PASS',
    evidenceDetails: 'attachedMedia listesi campaign.attachedMediaIds ile tam senkronize çalıştı, varlık adı ve silme butonu teyit edildi.'
  },
  {
    id: 'AUD-07',
    componentOrFunction: 'Canlı Reklam Harcaması ve Dış API Dağıtımı',
    scope: 'Dış Dağıtım & Canlı Reklam Bütçesi',
    finding: 'Denetim sınırları gereği yetkisiz canlı bütçe harcaması veya dış reklam mecralarına yetkisiz çağrı yapılmamalıdır.',
    appliedFix: 'Dış API canlı bütçe harcaması kilitli tutuldu, güvenli mock/taslak sınırında korundu.',
    testExecuted: 'Canlı harcama ve dış reklam platformlarına harcama testi.',
    actualResult: 'TEST EDİLMEDİ',
    evidenceDetails: 'Merkez 3 talimatı doğrultusunda yetkisiz dış harcama yapılmadı; bu madde bilinçli olarak TEST EDİLMEDİ işaretlendi.'
  },
  {
    id: 'AUD-08',
    componentOrFunction: '41 Harici Domain Sunucu Port Yönlendirmeleri',
    scope: 'Ağ Altyapısı ve Sunucu Portları',
    finding: 'Port 3000-4000 dışındaki harici sunucu ağ geçitlerine müdahale edilmemelidir.',
    appliedFix: 'Port sınırlarına dokunulmadı; simüle edilen portlar bilgi amaçlı tutuldu.',
    testExecuted: 'Harici sunucu portlarına doğrudan ağ soket müdahalesi.',
    actualResult: 'TEST EDİLMEDİ',
    evidenceDetails: 'Merkez 3 talimatı doğrultusunda sunucu portlarına müdahale edilmedi; bu madde açıkça TEST EDİLMEDİ işaretlendi.'
  }
];
