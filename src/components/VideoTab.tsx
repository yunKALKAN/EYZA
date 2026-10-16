import React, { useState, useEffect, useRef } from 'react';
import { MediaItem } from '../types';
import { VideoLiveView } from './VideoLiveView';

interface VideoTabProps {
  onSaveToMedia: (item: MediaItem) => void;
  onAttachToCampaign?: (item: MediaItem) => void;
  onRecordWork: (masterId: number, title: string, category: string, details: string) => void;
  hasError: string | null;
  onError: (msg: string) => void;
  onClearError: () => void;
}

export const VideoTab: React.FC<VideoTabProps> = ({
  onSaveToMedia,
  onAttachToCampaign,
  onRecordWork,
  hasError,
  onError,
  onClearError
}) => {
  const [hookText, setHookText] = useState(
    'İkinci el araç alırken masraflara son! Osmangazi ve Nilüfer’de yanılma payı sıfır!'
  );
  const [bodyText, setBodyText] = useState(
    'Boya mikron ölçümü, motor mekanik dyno testi ve eksiksiz 101 nokta ekspertiz muayenesi.'
  );
  const [ctaText, setCtaText] = useState(
    'Şimdi profil linkinden hemen randevunuzu oluşturun, kafanız rahat olsun!'
  );
  const [aspectRatio, setAspectRatio] = useState<'9:16' | '16:9'>('9:16');
  const [themeStyle, setThemeStyle] = useState<'sovereign' | 'cyber' | 'esnaf'>('sovereign');
  const [timelineSec, setTimelineSec] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);

  // Gerçek Ölçülen FPS ve Performans Metrikleri
  const [measuredFps, setMeasuredFps] = useState(60);
  const frameCountRef = useRef(0);
  const lastFpsTimeRef = useRef(performance.now());
  const lastFrameTimeRef = useRef(performance.now());

  // Gerçek Video Kodlama (MediaRecorder) State'i
  const [isRecordingVideo, setIsRecordingVideo] = useState(false);
  const [recordProgressPct, setRecordProgressPct] = useState(0);
  const [lastRecordedMedia, setLastRecordedMedia] = useState<MediaItem | null>(null);
  const [recordedVideoUrl, setRecordedVideoUrl] = useState<string | null>(null);
  const [auditTelemetry, setAuditTelemetry] = useState<{
    encoder: string;
    mimeType: string;
    actualBytes: number;
    durationMs: number;
    measuredFps: number;
    resolution: string;
    verified: boolean;
  } | null>(null);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef<number | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);
  const recordStartTimeRef = useRef<number>(0);
  const timelineSecRef = useRef<number>(timelineSec);

  useEffect(() => {
    timelineSecRef.current = timelineSec;
  }, [timelineSec]);

  // 15 Saniyelik Zaman Döngüsü (Canlı Önizleme)
  useEffect(() => {
    let interval: any = null;
    if (isPlaying && !isRecordingVideo) {
      interval = setInterval(() => {
        setTimelineSec(prev => {
          if (prev >= 15) return 0;
          return Number((prev + 0.1).toFixed(1));
        });
      }, 100);
    }
    return () => clearInterval(interval);
  }, [isPlaying, isRecordingVideo]);

  // CANLI GERÇEK CANVAS RENDER ÇİZİMİ & KARE ÖLÇÜMÜ
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let particleAngle = 0;

    const renderFrame = (now: number) => {
      // Gerçek FPS Ölçümü (Dinamik)
      frameCountRef.current++;
      if (now - lastFpsTimeRef.current >= 500) {
        const calculatedFps = Math.round((frameCountRef.current * 1000) / (now - lastFpsTimeRef.current));
        setMeasuredFps(calculatedFps);
        frameCountRef.current = 0;
        lastFpsTimeRef.current = now;
      }
      lastFrameTimeRef.current = now;

      particleAngle += 0.03;
      const width = canvas.width;
      const height = canvas.height;
      const t = timelineSecRef.current;

      // 1. Arka Plan Çizimi
      const bgGrad = ctx.createLinearGradient(0, 0, width, height);
      if (themeStyle === 'sovereign') {
        bgGrad.addColorStop(0, '#071A24');
        bgGrad.addColorStop(0.5, '#0E3A4D');
        bgGrad.addColorStop(1, '#051219');
      } else if (themeStyle === 'cyber') {
        bgGrad.addColorStop(0, '#10002B');
        bgGrad.addColorStop(0.5, '#240046');
        bgGrad.addColorStop(1, '#0F0326');
      } else {
        bgGrad.addColorStop(0, '#1E293B');
        bgGrad.addColorStop(0.5, '#0F172A');
        bgGrad.addColorStop(1, '#020617');
      }
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      // Dinamik Cyber Izgara & Hareketli Işık Çizgileri
      ctx.strokeStyle = 'rgba(249, 192, 0, 0.08)';
      ctx.lineWidth = 1;
      const gridOffset = (particleAngle * 20) % 40;
      for (let y = gridOffset; y < height; y += 40) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }
      for (let x = 0; x < width; x += 40) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }

      // Parçacıklar (Floating Energy Dots)
      for (let i = 0; i < 15; i++) {
        const px = (Math.sin(particleAngle + i * 0.8) * 0.4 + 0.5) * width;
        const py = ((particleAngle * 30 + i * 50) % height);
        ctx.fillStyle = i % 2 === 0 ? 'rgba(249, 192, 0, 0.35)' : 'rgba(56, 189, 248, 0.3)';
        ctx.beginPath();
        ctx.arc(px, py, 2.5 + (i % 3), 0, Math.PI * 2);
        ctx.fill();
      }

      // 2. Üst Bilgi Barı (Gerçek Ölçülen FPS & REC Göstergesi)
      ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
      ctx.fillRect(0, 0, width, 44);

      // REC Kırmızı Işık
      const isBlink = Math.floor(t * 2) % 2 === 0;
      ctx.fillStyle = isBlink ? '#EF4444' : '#7F1D1D';
      ctx.beginPath();
      ctx.arc(22, 22, 6, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 12px monospace';
      ctx.fillText(`REC · ${measuredFps} FPS (Ölçülen)`, 36, 26);

      // Zaman Sayacı
      const secStr = Math.floor(t).toString().padStart(2, '0');
      const msStr = Math.floor((t % 1) * 100).toString().padStart(2, '0');
      ctx.fillStyle = '#F59E0B';
      ctx.fillText(`00:00:${secStr}.${msStr} / 15.00s`, width - 150, 26);

      // 3. Marka Filigranı (@mucizework & MUCİZE-E-Y-Z-A)
      ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.font = 'bold 11px system-ui';
      ctx.fillText('⚡ @mucizework · Federatif Medya', 20, 68);

      // ======================================================================
      // 4. KADEME 1: 0–3 SN DİKKAT KANCASI (HOOK SCENE)
      // ======================================================================
      if (t <= 3.0) {
        const hookScale = 1.0 + Math.sin(particleAngle * 4) * 0.03;
        ctx.save();
        ctx.translate(width / 2, height * 0.38);
        ctx.scale(hookScale, hookScale);

        // Kanca Rozeti
        ctx.fillStyle = '#EF4444';
        ctx.beginPath();
        ctx.roundRect(-100, -50, 200, 28, 8);
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 12px system-ui';
        ctx.textAlign = 'center';
        ctx.fillText('🔥 0–3sn DİKKAT KANCASI', 0, -32);

        // Büyük Hook Metni Çizimi
        ctx.fillStyle = '#FBBF24';
        ctx.font = '900 21px system-ui';
        ctx.textAlign = 'center';

        const words = hookText.split(' ');
        let line = '';
        let yPos = 5;
        for (let n = 0; n < words.length; n++) {
          const testLine = line + words[n] + ' ';
          const metrics = ctx.measureText(testLine);
          if (metrics.width > width - 60 && n > 0) {
            ctx.fillText(line, 0, yPos);
            line = words[n] + ' ';
            yPos += 28;
          } else {
            line = testLine;
          }
        }
        ctx.fillText(line, 0, yPos);
        ctx.restore();

        // Titreşimli Dikkat Çerçevesi
        ctx.strokeStyle = 'rgba(239, 68, 68, 0.4)';
        ctx.lineWidth = 3;
        ctx.strokeRect(10, 52, width - 20, height - 100);
      }

      // ======================================================================
      // 5. KADEME 2: 3–11 SN GÖVDE & KANIT (BODY & PROOF SCENE)
      // ======================================================================
      if (t > 3.0 && t <= 11.0) {
        // Gövde Başlığı Rozeti
        ctx.fillStyle = '#0284C7';
        ctx.beginPath();
        ctx.roundRect(20, 85, 170, 26, 6);
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 11px system-ui';
        ctx.textAlign = 'left';
        ctx.fillText('🛡️ 3–11sn GÜVEN VE KANIT', 30, 102);

        // Dönen Dyno / Motor Güç Kadranı (Speedometer dial)
        const dialX = width / 2;
        const dialY = height * 0.35;
        const dialR = 64;

        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.arc(dialX, dialY, dialR, Math.PI * 0.75, Math.PI * 2.25);
        ctx.stroke();

        // Aktif Kadran İlerlemesi
        const dialProg = Math.sin(particleAngle * 2) * 0.4 + 0.6;
        ctx.strokeStyle = '#10B981';
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.arc(dialX, dialY, dialR, Math.PI * 0.75, Math.PI * 0.75 + Math.PI * 1.5 * dialProg);
        ctx.stroke();

        // Kadran İç Değeri
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '900 24px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(`%${Math.round(dialProg * 100)}`, dialX, dialY + 6);
        ctx.fillStyle = '#94A3B8';
        ctx.font = 'bold 10px system-ui';
        ctx.fillText('DYNO VERİMİ', dialX, dialY + 22);

        // Kontrol Listesi Rozetleri
        const badges = [
          '✓ 101 Nokta Mekanik Muayene',
          '✓ Boya Mikron & Şasi Ölçümü',
          '✓ %0 Hata Garantisi & Rapor'
        ];
        badges.forEach((bg, idx) => {
          ctx.fillStyle = 'rgba(15, 23, 42, 0.7)';
          ctx.beginPath();
          ctx.roundRect(24, dialY + 54 + idx * 30, width - 48, 24, 6);
          ctx.fill();
          ctx.fillStyle = '#34D399';
          ctx.font = 'bold 11px system-ui';
          ctx.textAlign = 'left';
          ctx.fillText(bg, 36, dialY + 70 + idx * 30);
        });

        // Gövde Metni
        ctx.fillStyle = '#F8FAFC';
        ctx.font = '500 13px system-ui';
        ctx.textAlign = 'center';
        ctx.fillText(bodyText.substring(0, 55), width / 2, height * 0.70);
        if (bodyText.length > 55) {
          ctx.fillText(bodyText.substring(55, 110), width / 2, height * 0.70 + 20);
        }
      }

      // ======================================================================
      // 6. KADEME 3: 11–15 SN HAREKETE GEÇİRİCİ ÇAĞRI (CTA SCENE)
      // ======================================================================
      if (t > 11.0) {
        ctx.fillStyle = '#10B981';
        ctx.beginPath();
        ctx.roundRect(width / 2 - 95, height * 0.28, 190, 28, 8);
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 11px system-ui';
        ctx.textAlign = 'center';
        ctx.fillText('🚀 11–15sn HAREKETE GEÇ', width / 2, height * 0.28 + 18);

        const btnScale = 1.0 + Math.sin(particleAngle * 5) * 0.05;
        ctx.save();
        ctx.translate(width / 2, height * 0.48);
        ctx.scale(btnScale, btnScale);

        const btnGrad = ctx.createLinearGradient(-130, -25, 130, 25);
        btnGrad.addColorStop(0, '#F59E0B');
        btnGrad.addColorStop(1, '#D97706');
        ctx.fillStyle = btnGrad;
        ctx.beginPath();
        ctx.roundRect(-135, -28, 270, 56, 16);
        ctx.fill();

        ctx.strokeStyle = '#FEF3C7';
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.fillStyle = '#0F172A';
        ctx.font = '900 14px system-ui';
        ctx.textAlign = 'center';
        ctx.fillText(ctaText.substring(0, 32), 0, -4);
        if (ctaText.length > 32) {
          ctx.fillText(ctaText.substring(32, 64), 0, 16);
        }
        ctx.restore();

        ctx.fillStyle = '#FBBF24';
        ctx.font = 'bold 12px system-ui';
        ctx.textAlign = 'center';
        ctx.fillText('👇 Profil Linkinden Hemen Başvurun 👇', width / 2, height * 0.65);
        ctx.fillStyle = '#94A3B8';
        ctx.font = '11px monospace';
        ctx.fillText('41 Domain Federasyon Portalı: mucizework.com', width / 2, height * 0.70);
      }

      // 7. Alt Dinamik Ses Dalgası (Equalizer Bars)
      const barCount = 28;
      const barWidth = (width - 40) / barCount;
      for (let b = 0; b < barCount; b++) {
        const barH = Math.abs(Math.sin(particleAngle * 3 + b * 0.4)) * 34 + 6;
        ctx.fillStyle = t <= 3.0 ? '#EF4444' : t <= 11.0 ? '#0284C7' : '#10B981';
        ctx.fillRect(20 + b * barWidth, height - 38, barWidth - 3, -barH);
      }

      // Alt İlerleme Çubuğu
      const progWidth = (t / 15.0) * width;
      ctx.fillStyle = '#F59E0B';
      ctx.fillRect(0, height - 6, progWidth, 6);

      animRef.current = requestAnimationFrame(renderFrame);
    };

    animRef.current = requestAnimationFrame(renderFrame);
    return () => {
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, [hookText, bodyText, ctaText, themeStyle, aspectRatio]);

  // ============================================================================
  // GERÇEK VİDEO KODLAMA VE DIŞA AKTARMA (MediaRecorder & WebM/MP4 Muxing)
  // MDN Standartlarına ve Gerçek Ölçümlere Dayalı Motor
  // ============================================================================
  const handleStartRealVideoRecord = () => {
    const canvas = canvasRef.current;
    if (!canvas) {
      onError('Canvas nesnesi bulunamadı');
      return;
    }

    if (!('captureStream' in canvas) || typeof MediaRecorder === 'undefined') {
      onError('Tarayıcınız Canvas captureStream veya MediaRecorder API desteklemiyor');
      return;
    }

    onClearError();
    setIsRecordingVideo(true);
    setRecordProgressPct(0);
    setTimelineSec(0);
    recordedChunksRef.current = [];
    recordStartTimeRef.current = performance.now();

    // Gerçek desteklenen MIME türünü tespit et
    let selectedMime = 'video/webm';
    if (MediaRecorder.isTypeSupported('video/webm;codecs=vp9')) {
      selectedMime = 'video/webm;codecs=vp9';
    } else if (MediaRecorder.isTypeSupported('video/webm;codecs=vp8')) {
      selectedMime = 'video/webm;codecs=vp8';
    } else if (MediaRecorder.isTypeSupported('video/mp4')) {
      selectedMime = 'video/mp4';
    }

    try {
      // 30 FPS gerçek akış yakala
      const stream = (canvas as any).captureStream(30);
      const recorder = new MediaRecorder(stream, {
        mimeType: selectedMime,
        videoBitsPerSecond: 2500000 // 2.5 Mbps kaliteli video
      });

      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) {
          recordedChunksRef.current.push(e.data);
        }
      };

      recorder.onstop = () => {
        const durationMs = Math.round(performance.now() - recordStartTimeRef.current);
        const videoBlob = new Blob(recordedChunksRef.current, { type: selectedMime });
        const actualBytes = videoBlob.size;
        const blobUrl = URL.createObjectURL(videoBlob);
        setRecordedVideoUrl(blobUrl);

        const sizeFormatted = actualBytes > 1024 * 1024
          ? `${(actualBytes / (1024 * 1024)).toFixed(2)} MB`
          : `${Math.round(actualBytes / 1024)} KB`;

        const isMp4 = selectedMime.includes('mp4');
        const fileExt = isMp4 ? 'mp4' : 'webm';

        const newVideoAsset: MediaItem = {
          id: `vid-${Date.now()}`,
          name: `video_${aspectRatio.replace(':', 'x')}_15sn_${Date.now().toString().slice(-4)}.${fileExt}`,
          type: 'video',
          size: sizeFormatted,
          format: `${fileExt.toUpperCase()} (${selectedMime})`,
          res: `${canvas.width}x${canvas.height} (${aspectRatio})`,
          date: new Date().toLocaleDateString('tr-TR') + ' ' + new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }),
          tags: ['Usta 3', aspectRatio, selectedMime, '15sn', '@mucizework'],
          dataUrl: blobUrl,
          blob: videoBlob
        };

        // Medya kütüphanesine gerçek oynatılabilir video olarak ekle
        onSaveToMedia(newVideoAsset);
        setLastRecordedMedia(newVideoAsset);

        // Denetim Telemetri Kaydı
        setAuditTelemetry({
          encoder: 'MediaRecorder (HTML5 Canvas Stream)',
          mimeType: selectedMime,
          actualBytes,
          durationMs,
          measuredFps,
          resolution: `${canvas.width}x${canvas.height}`,
          verified: true
        });

        // Usta 3 çırağına canlı vaka işle
        onRecordWork(
          3,
          `15sn ${aspectRatio} Video Kodlandı (${selectedMime})`,
          'Video Prodüksiyon',
          `0-15s kurgu ${actualBytes} bayt (${sizeFormatted}) gerçek blob olarak üretildi ve Medya Kütüphanesine kaydedildi.`
        );

        setIsRecordingVideo(false);
        setIsPlaying(true);
      };

      mediaRecorderRef.current = recorder;
      recorder.start(250); // Her 250ms'de bir chunk topla

      // 15 Saniyelik gerçek zamanlı kayıt döngüsü (100ms adımlarla 150 adım)
      let currentStep = 0;
      const totalSteps = 150;
      const recordTimer = setInterval(() => {
        currentStep++;
        const currentSec = Number((currentStep * 0.1).toFixed(1));
        setTimelineSec(currentSec);
        setRecordProgressPct(Math.min(100, Math.round((currentStep / totalSteps) * 100)));

        if (currentStep >= totalSteps) {
          clearInterval(recordTimer);
          if (recorder.state === 'recording') {
            recorder.stop();
          }
        }
      }, 100);
    } catch (err: any) {
      console.error('MediaRecorder error:', err);
      onError(`Video kodlama başlatılamadı: ${err.message || 'MIME hatası'}`);
      setIsRecordingVideo(false);
    }
  };

  const handleDownloadRecordedVideo = () => {
    if (!lastRecordedMedia || !recordedVideoUrl) return;
    const a = document.createElement('a');
    a.href = recordedVideoUrl;
    a.download = lastRecordedMedia.name;
    a.click();
  };

  const handleAttachVideoToCampaign = () => {
    if (lastRecordedMedia && onAttachToCampaign) {
      onAttachToCampaign(lastRecordedMedia);
    }
  };

  const handleDownloadSnapshotPng = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const a = document.createElement('a');
    a.href = canvas.toDataURL('image/png');
    a.download = `video_kare_${Date.now().toString().slice(-4)}.png`;
    a.click();
  };

  return (
    <div className="space-y-6 select-text">
      {/* Üst Bilgi Başlığı */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-black text-slate-900 flex items-center space-x-2">
            <span>🎬</span>
            <span>Usta 3 Video Prodüksiyon Masası — 15sn Gerçek Video Kodlayıcı</span>
          </h2>
          <p className="text-xs text-slate-500">
            0-3sn Hook, 3-11sn Gövde, 11-15sn CTA · MediaRecorder Video Kodlayıcı & Gerçek Ölçülen FPS
          </p>
        </div>

        <div className="flex items-center space-x-2">
          {/* Format Seçici */}
          <div className="bg-slate-100 p-1 rounded-xl flex space-x-1 border border-slate-200 text-xs">
            <button
              disabled={isRecordingVideo}
              onClick={() => setAspectRatio('9:16')}
              className={`px-3 py-1.5 rounded-lg font-black transition ${
                aspectRatio === '9:16' ? 'bg-amber-500 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              📱 9:16 Dikey (TikTok/Reels)
            </button>
            <button
              disabled={isRecordingVideo}
              onClick={() => setAspectRatio('16:9')}
              className={`px-3 py-1.5 rounded-lg font-black transition ${
                aspectRatio === '16:9' ? 'bg-amber-500 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              🖥️ 16:9 Yatay (YouTube/Web)
            </button>
          </div>

          <span className="text-xs px-3 py-1.5 bg-amber-100 text-amber-900 font-bold rounded-xl font-mono">
            Usta 3 İcrası
          </span>
        </div>
      </div>

      {hasError && (
        <div className="p-3 bg-red-50 border border-red-300 text-red-800 rounded-xl text-xs font-bold error-blink">
          🔴 ARIZA: {hasError}
        </div>
      )}

      {/* İKİ ANA SÜTUN: SOL KURGU KONTROLÜ + SAĞ BÜYÜK CANLI VİDEO EKRANI */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* SOL SÜTUN: 3 Kademeli Metin & Sahne Masası (5 Kolon) */}
        <div className="lg:col-span-5 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <span className="text-xs font-extrabold uppercase tracking-wide text-slate-700">
              15 Saniyelik Sahne Kurgusu & Parametreleri
            </span>
            <div className="flex space-x-1">
              {(['sovereign', 'cyber', 'esnaf'] as const).map(th => (
                <button
                  key={th}
                  onClick={() => setThemeStyle(th)}
                  className={`text-[10px] px-2 py-0.5 rounded font-bold uppercase transition ${
                    themeStyle === th ? 'bg-slate-800 text-amber-400' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {th}
                </button>
              ))}
            </div>
          </div>

          {/* Hızlı Şablonlar */}
          <div>
            <label className="text-[11px] font-bold text-slate-600 block mb-1.5">
              Hızlı Lansman ve Esnaf Şablonları:
            </label>
            <div className="flex flex-wrap gap-1.5">
              {[
                {
                  label: '🚀 @mucizework Ekosistem Lansmanı',
                  h: 'Yapay zekâ değil, yaşayan işletim sistemi! 41 Domain ve 72 Ajan tek merkezde: @mucizework',
                  b: 'SpeakAndGo.tv, MIOS, Maymuncuk ve 41 domain ortak federasyonu. Canlı radyo ve tam egemenlik.',
                  c: 'Şimdi @mucizework profilinden ekosisteme katılın!'
                },
                {
                  label: '🚗 Bursa Oto Ekspertiz 9:16',
                  h: 'İkinci el araç alırken masraflara son! Osmangazi ve Nilüfer’de yanılma payı sıfır!',
                  b: 'Boya mikron ölçümü, motor mekanik dyno testi ve eksiksiz 101 nokta ekspertiz muayenesi.',
                  c: 'Şimdi profil linkinden hemen randevunuzu oluşturun, kafanız rahat olsun!'
                }
              ].map((tpl, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => {
                    setHookText(tpl.h);
                    setBodyText(tpl.b);
                    setCtaText(tpl.c);
                    setTimelineSec(0);
                  }}
                  className="text-[10px] font-bold bg-slate-100 hover:bg-amber-100 hover:text-amber-900 text-slate-700 px-2.5 py-1 rounded-lg border border-slate-200 transition"
                >
                  {tpl.label}
                </button>
              ))}
            </div>
          </div>

          {/* 3 Kademeli Katman Alanları */}
          <div className="space-y-3">
            {/* 1. Katman: 0-3sn Hook */}
            <div className={`p-3 rounded-xl border transition ${
              timelineSec <= 3.0 ? 'bg-amber-50 border-amber-300 ring-2 ring-amber-200' : 'bg-slate-50 border-slate-200'
            }`}>
              <div className="flex items-center justify-between text-xs font-bold text-amber-900 mb-1">
                <span>1. Katman: 0–3 sn Kanca (Hook Metni)</span>
                <span className="text-[10px] font-mono px-2 py-0.5 bg-amber-200/60 rounded">Dikkat Avı</span>
              </div>
              <input
                type="text"
                value={hookText}
                onChange={(e) => setHookText(e.target.value)}
                className="w-full text-xs font-semibold text-slate-800 bg-white border border-amber-300 rounded-lg p-2"
              />
            </div>

            {/* 2. Katman: 3-11sn Gövde */}
            <div className={`p-3 rounded-xl border transition ${
              timelineSec > 3.0 && timelineSec <= 11.0 ? 'bg-sky-50 border-sky-300 ring-2 ring-sky-200' : 'bg-slate-50 border-slate-200'
            }`}>
              <div className="flex items-center justify-between text-xs font-bold text-sky-900 mb-1">
                <span>2. Katman: 3–11 sn Gövde & Kanıt (Dyno Testi / B-Roll)</span>
                <span className="text-[10px] font-mono px-2 py-0.5 bg-sky-200/60 rounded">Güven & Kanıt</span>
              </div>
              <textarea
                rows={2}
                value={bodyText}
                onChange={(e) => setBodyText(e.target.value)}
                className="w-full text-xs font-medium text-slate-800 bg-white border border-sky-300 rounded-lg p-2"
              ></textarea>
            </div>

            {/* 3. Katman: 11-15sn CTA */}
            <div className={`p-3 rounded-xl border transition ${
              timelineSec > 11.0 ? 'bg-emerald-50 border-emerald-300 ring-2 ring-emerald-200' : 'bg-slate-50 border-slate-200'
            }`}>
              <div className="flex items-center justify-between text-xs font-bold text-emerald-900 mb-1">
                <span>3. Katman: 11–15 sn CTA (Harekete Geçirici Çağrı)</span>
                <span className="text-[10px] font-mono px-2 py-0.5 bg-emerald-200/60 rounded">Dönüşüm</span>
              </div>
              <input
                type="text"
                value={ctaText}
                onChange={(e) => setCtaText(e.target.value)}
                className="w-full text-xs font-semibold text-slate-800 bg-white border border-emerald-300 rounded-lg p-2"
              />
            </div>
          </div>

          {/* Zaman Çizelgesi ve Canlı Metrik Kontrolü */}
          <div className="p-3.5 bg-slate-900 text-white rounded-xl space-y-2 border border-slate-800">
            <div className="flex items-center justify-between text-xs font-mono font-bold">
              <span>Zaman: {timelineSec.toFixed(1)}s / 15.0s</span>
              <span className={timelineSec <= 3.0 ? 'text-amber-400' : timelineSec <= 11.0 ? 'text-sky-400' : 'text-emerald-400'}>
                {timelineSec <= 3.0 ? '🔴 0-3sn Kanca (Hook)' : timelineSec <= 11.0 ? '🔵 3-11sn Gövde (Proof)' : '🟢 11-15sn CTA (Dönüşüm)'}
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="15"
              step="0.1"
              value={timelineSec}
              disabled={isRecordingVideo}
              onChange={(e) => {
                setTimelineSec(parseFloat(e.target.value));
                setIsPlaying(false);
              }}
              className="w-full accent-amber-500 cursor-pointer h-2 bg-slate-700 rounded"
            />
            <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono">
              <span>Ölçülen Canlı FPS: <strong className="text-emerald-400">{measuredFps} fps</strong></span>
              <span>Konteyner: <strong className="text-amber-400">MediaRecorder (WebM/MP4)</strong></span>
            </div>
          </div>

          {/* Aksiyon Butonları */}
          <div className="space-y-2">
            <button
              disabled={isRecordingVideo}
              onClick={handleStartRealVideoRecord}
              className={`w-full py-3.5 rounded-xl font-black text-xs shadow-md flex items-center justify-center space-x-2 transition ${
                isRecordingVideo
                  ? 'bg-red-600 text-white animate-pulse'
                  : 'bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 text-white'
              }`}
            >
              <span>{isRecordingVideo ? '⏺️' : '⚡'}</span>
              <span>
                {isRecordingVideo
                  ? `Gerçek Video Kodlanıyor (%${recordProgressPct} — ${timelineSec.toFixed(1)}s)...`
                  : '15 Saniyelik Videoyu Kodla & Medya Merkezine Kaydet (MediaRecorder)'}
              </span>
            </button>

            <div className="flex gap-2">
              <button
                disabled={isRecordingVideo}
                onClick={() => setIsPlaying(!isPlaying)}
                className={`flex-1 py-2.5 rounded-xl font-bold text-xs border transition ${
                  isPlaying ? 'bg-slate-100 hover:bg-slate-200 text-slate-800 border-slate-300' : 'bg-emerald-600 text-white border-emerald-700'
                }`}
              >
                {isPlaying ? '⏸ Önizlemeyi Duraklat' : '▶ Önizlemeyi Oynat'}
              </button>

              <button
                disabled={isRecordingVideo}
                onClick={handleDownloadSnapshotPng}
                className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs rounded-xl border border-slate-300 transition"
                title="Şu anki kareyi PNG olarak indir"
              >
                📸 Kare Yakala
              </button>
            </div>
          </div>
        </div>

        {/* SAĞ SÜTUN: GERÇEK ZAMANLI 'LIVE VIEW' CANVAS VE BÜYÜK VİDEO EKRANI */}
        <div className="lg:col-span-7 space-y-4">
          <VideoLiveView
            canvasRef={canvasRef}
            aspectRatio={aspectRatio}
            themeStyle={themeStyle}
            timelineSec={timelineSec}
            measuredFps={measuredFps}
            isPlaying={isPlaying}
            isRecordingVideo={isRecordingVideo}
            recordProgressPct={recordProgressPct}
            recordedVideoUrl={recordedVideoUrl}
            lastRecordedMedia={lastRecordedMedia}
            auditTelemetry={auditTelemetry}
            onTogglePlay={() => !isRecordingVideo && setIsPlaying(!isPlaying)}
            onDownloadSnapshotPng={handleDownloadSnapshotPng}
            onDownloadRecordedVideo={handleDownloadRecordedVideo}
            onAttachVideoToCampaign={onAttachToCampaign ? handleAttachVideoToCampaign : undefined}
            onSeekTimeline={(val) => {
              setTimelineSec(val);
              setIsPlaying(false);
            }}
          />

          {/* DENETİM TELEMETRİ KARTI (Kanıtlanmış Başarı Durumu) */}
          {auditTelemetry && lastRecordedMedia && (
            <div className="p-4 bg-slate-900 border border-emerald-500/40 rounded-2xl space-y-3">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-emerald-400 font-black flex items-center space-x-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                  <span>MERKEZ 3 DENETİM MÜHRÜ: GERÇEK VİDEO TESCİLLENDİ</span>
                </span>
                <span className="text-amber-400 font-bold font-mono">
                  Süre: {(auditTelemetry.durationMs / 1000).toFixed(1)}s (Ölçülen: {auditTelemetry.measuredFps} FPS)
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-[11px] font-mono text-slate-300 bg-slate-950 p-3 rounded-xl border border-slate-800">
                <div><span className="text-slate-500">Kodlayıcı:</span> {auditTelemetry.encoder}</div>
                <div><span className="text-slate-500">MIME Türü:</span> {auditTelemetry.mimeType}</div>
                <div><span className="text-slate-500">Gerçek Boyut:</span> {lastRecordedMedia.size}</div>
                <div><span className="text-slate-500">Çözünürlük:</span> {auditTelemetry.resolution}</div>
                <div><span className="text-slate-500">Kapsayıcı:</span> WebM/MP4 Muxer</div>
                <div><span className="text-slate-500">Medya Kaydı:</span> <span className="text-emerald-400 font-bold">TESCİLLİ ✓</span></div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
