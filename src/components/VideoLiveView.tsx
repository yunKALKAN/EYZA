import React, { useState, useRef } from 'react';
import { 
  Play, 
  Pause, 
  Camera, 
  Maximize2, 
  Minimize2, 
  Film, 
  Layers, 
  CheckCircle2, 
  Download, 
  Send, 
  Sparkles, 
  Eye, 
  Activity, 
  Sliders, 
  MonitorPlay,
  RotateCcw
} from 'lucide-react';
import { MediaItem } from '../types';

interface VideoLiveViewProps {
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  aspectRatio: '9:16' | '16:9';
  themeStyle: 'sovereign' | 'cyber' | 'esnaf';
  timelineSec: number;
  measuredFps: number;
  isPlaying: boolean;
  isRecordingVideo: boolean;
  recordProgressPct: number;
  recordedVideoUrl: string | null;
  lastRecordedMedia: MediaItem | null;
  auditTelemetry: {
    encoder: string;
    mimeType: string;
    actualBytes: number;
    durationMs: number;
    measuredFps: number;
    resolution: string;
    verified: boolean;
  } | null;
  onTogglePlay: () => void;
  onDownloadSnapshotPng: () => void;
  onDownloadRecordedVideo: () => void;
  onAttachVideoToCampaign?: () => void;
  onSeekTimeline: (val: number) => void;
}

export const VideoLiveView: React.FC<VideoLiveViewProps> = ({
  canvasRef,
  aspectRatio,
  themeStyle,
  timelineSec,
  measuredFps,
  isPlaying,
  isRecordingVideo,
  recordProgressPct,
  recordedVideoUrl,
  lastRecordedMedia,
  auditTelemetry,
  onTogglePlay,
  onDownloadSnapshotPng,
  onDownloadRecordedVideo,
  onAttachVideoToCampaign,
  onSeekTimeline
}) => {
  // Görünüm Modu: 'canvas' (Canlı Kare Motoru), 'video' (Büyük Çıktı Videosu), 'split' (Yan Yana Karşılaştırma)
  const [activeDisplayMode, setActiveDisplayMode] = useState<'canvas' | 'video' | 'split'>('canvas');
  const [isSafeZoneActive, setIsSafeZoneActive] = useState<boolean>(false);
  const [isTheaterMode, setIsTheaterMode] = useState<boolean>(false);
  const [isMuted, setIsMuted] = useState<boolean>(true);
  const largeVideoRef = useRef<HTMLVideoElement | null>(null);

  // Aktif Sahne Fazı Hesaplama
  const activeScenePhase = timelineSec <= 3.0 
    ? { title: '1. KANCA (HOOK)', sub: 'Dikkat Avı & Problem', color: 'text-amber-400 bg-amber-950/80 border-amber-500/40' }
    : timelineSec <= 11.0 
      ? { title: '2. GÖVDE & KANIT', sub: 'Dyno / Güven & İspat', color: 'text-sky-400 bg-sky-950/80 border-sky-500/40' }
      : { title: '3. CTA & DÖNÜŞÜM', sub: 'Randevu & Son Çağrı', color: 'text-emerald-400 bg-emerald-950/80 border-emerald-500/40' };

  // Kare Numarası (0-900 kare)
  const currentFrame = Math.min(900, Math.floor(timelineSec * 60));

  return (
    <div className={`bg-slate-950 rounded-2xl border border-slate-800 shadow-2xl flex flex-col transition-all duration-300 ${
      isTheaterMode ? 'fixed inset-4 z-50 overflow-y-auto p-6 bg-slate-950/98 backdrop-blur-md' : 'p-5'
    }`}>
      {/* 1. ÜST KONTROL BAR VE MOD SEÇİCİ */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 pb-4 mb-4">
        <div className="flex items-center space-x-3">
          <div className="flex items-center space-x-2">
            <span className="relative flex h-3 w-3">
              <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                isRecordingVideo ? 'bg-red-400' : 'bg-emerald-400'
              }`}></span>
              <span className={`relative inline-flex rounded-full h-3 w-3 ${
                isRecordingVideo ? 'bg-red-500' : 'bg-emerald-500'
              }`}></span>
            </span>
            <span className="text-xs font-mono font-black tracking-wider text-slate-100 flex items-center gap-1.5">
              <span>CANLI İZLEME EKRANI</span>
              <span className="text-[10px] text-slate-500 font-normal">| LIVE ENGINE</span>
            </span>
          </div>

          <span className="text-[11px] font-mono px-2.5 py-0.5 rounded-md bg-slate-900 border border-slate-800 text-amber-400 font-bold">
            {aspectRatio === '9:16' ? '9:16 DİKEY (720x1280)' : '16:9 YATAY (1280x720)'}
          </span>
        </div>

        {/* Canlı Tuval vs Büyük Video Çıktısı Ekran Seçicisi */}
        <div className="flex items-center space-x-1.5 bg-slate-900 p-1 rounded-xl border border-slate-800">
          <button
            type="button"
            onClick={() => setActiveDisplayMode('canvas')}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition ${
              activeDisplayMode === 'canvas' 
                ? 'bg-amber-500 text-slate-950 shadow' 
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Activity className="w-3.5 h-3.5" />
            <span>Canlı Kare Motoru</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveDisplayMode('video')}
            disabled={!recordedVideoUrl}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition ${
              activeDisplayMode === 'video'
                ? 'bg-emerald-500 text-slate-950 shadow'
                : recordedVideoUrl
                  ? 'text-emerald-400 hover:text-emerald-300'
                  : 'text-slate-600 opacity-50 cursor-not-allowed'
            }`}
            title={recordedVideoUrl ? 'Kodlanmış videoyu büyük ekranda oynat' : 'Henüz video kodlanmadı'}
          >
            <Film className="w-3.5 h-3.5" />
            <span>Büyük Çıktı Videosu</span>
            {recordedVideoUrl && (
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            )}
          </button>

          {recordedVideoUrl && (
            <button
              type="button"
              onClick={() => setActiveDisplayMode('split')}
              className={`flex items-center space-x-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold transition ${
                activeDisplayMode === 'split' 
                  ? 'bg-sky-500 text-slate-950 shadow' 
                  : 'text-slate-400 hover:text-slate-200'
              }`}
              title="Tuval ve Çıktıyı Yan Yana İzle"
            >
              <Sliders className="w-3.5 h-3.5" />
              <span>İkili İzleme</span>
            </button>
          )}
        </div>

        {/* Ekran Araçları */}
        <div className="flex items-center space-x-2">
          <button
            type="button"
            onClick={() => setIsSafeZoneActive(!isSafeZoneActive)}
            className={`p-1.5 rounded-lg border text-xs font-mono transition ${
              isSafeZoneActive 
                ? 'bg-amber-500/20 text-amber-400 border-amber-500/50' 
                : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-200'
            }`}
            title="EBU R95 Güvenli Alan Kılavuzlarını Aç/Kapat"
          >
            <Layers className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => setIsTheaterMode(!isTheaterMode)}
            className="p-1.5 rounded-lg border bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-200 transition"
            title={isTheaterMode ? 'Küçük Görünüme Dön' : 'Geniş Ekran / Tiyatro Modu'}
          >
            {isTheaterMode ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* 2. DEDİKE BÜYÜK EKRAN ALANI (CINEMA DISPLAY PORT) */}
      <div className={`relative flex items-center justify-center rounded-2xl bg-[#070b12] border-2 border-slate-800/90 shadow-2xl overflow-hidden min-h-[580px] w-full ${
        isTheaterMode ? 'min-h-[75vh]' : ''
      }`}>
        {/* Arka Plan Stüdyo Izgarası ve Ortam Işığı */}
        <div className="absolute inset-0 bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:24px_24px] opacity-25 pointer-events-none"></div>

        {/* A. CANLI KARE MOTORU (CANVAS) GÖRÜNÜMÜ */}
        {(activeDisplayMode === 'canvas' || activeDisplayMode === 'split') && (
          <div className={`relative flex flex-col items-center justify-center p-3 transition-all ${
            activeDisplayMode === 'split' ? 'w-1/2 border-r border-slate-800' : 'w-full'
          }`}>
            {/* Canlı Canvas Tuvali */}
            <div className="relative group flex items-center justify-center">
              <canvas
                ref={canvasRef}
                width={aspectRatio === '9:16' ? 360 : 640}
                height={aspectRatio === '9:16' ? 640 : 360}
                className={`rounded-xl shadow-2xl border-2 border-slate-700/80 bg-black object-contain cursor-pointer transition transform ${
                  aspectRatio === '9:16' 
                    ? isTheaterMode ? 'max-h-[70vh] w-auto' : 'max-h-[560px] w-auto' 
                    : isTheaterMode ? 'max-h-[65vh] w-auto' : 'max-h-[460px] w-auto'
                }`}
                onClick={onTogglePlay}
                title="Oynat / Duraklat için tıkla"
              />

              {/* Güvenli Alan (Safe Zone 90% Title Safe Overlay) */}
              {isSafeZoneActive && (
                <div className="absolute inset-6 pointer-events-none border border-dashed border-cyan-400/50 rounded-lg flex flex-col justify-between p-2">
                  <span className="text-[9px] font-mono text-cyan-400/80 font-bold bg-black/60 px-1 py-0.5 rounded self-start">
                    90% BAŞLIK GÜVENLİ ALANI
                  </span>
                  <span className="text-[9px] font-mono text-cyan-400/80 font-bold bg-black/60 px-1 py-0.5 rounded self-end">
                    EBU R95 STANDARDI
                  </span>
                </div>
              )}

              {/* Ortada Duraklatıldı İkonu (Hover veya Duraklatma) */}
              {!isPlaying && !isRecordingVideo && (
                <div 
                  onClick={onTogglePlay}
                  className="absolute inset-0 flex items-center justify-center bg-black/45 backdrop-blur-[2px] rounded-xl cursor-pointer"
                >
                  <div className="w-16 h-16 rounded-full bg-amber-500/90 text-slate-950 flex items-center justify-center shadow-2xl transform hover:scale-110 transition">
                    <Play className="w-8 h-8 ml-1 fill-current" />
                  </div>
                </div>
              )}

              {/* Canlı Kayıt Yapılıyorsa Kırmızı Tally Ekranı */}
              {isRecordingVideo && (
                <div className="absolute top-4 left-4 flex items-center space-x-2 bg-red-600/90 text-white text-xs font-mono font-black px-3 py-1.5 rounded-lg shadow-lg border border-red-400">
                  <span className="w-2.5 h-2.5 rounded-full bg-white animate-ping"></span>
                  <span>KAYIT: %{recordProgressPct}</span>
                </div>
              )}

              {/* Canlı Tuval HUD Bilgi Etiketi */}
              <div className="absolute top-4 right-4 pointer-events-none">
                <span className="px-2.5 py-1 bg-black/80 backdrop-blur text-amber-300 font-mono text-[10px] font-bold rounded-lg border border-amber-500/30 shadow">
                  CANLI KARE MOTORU
                </span>
              </div>
            </div>
          </div>
        )}

        {/* B. BÜYÜK ÇIKTI VİDEOSU GÖRÜNÜMÜ (Master Video Player) */}
        {(activeDisplayMode === 'video' || (activeDisplayMode === 'split' && recordedVideoUrl)) && (
          <div className={`relative flex flex-col items-center justify-center p-3 transition-all ${
            activeDisplayMode === 'split' ? 'w-1/2' : 'w-full'
          }`}>
            {recordedVideoUrl ? (
              <div className="relative group flex flex-col items-center justify-center w-full">
                <video
                  ref={largeVideoRef}
                  src={recordedVideoUrl}
                  controls
                  autoPlay
                  loop
                  muted={isMuted}
                  playsInline
                  className={`rounded-xl shadow-2xl border-2 border-emerald-500/70 bg-black object-contain ${
                    aspectRatio === '9:16' 
                      ? isTheaterMode ? 'max-h-[70vh] w-auto' : 'max-h-[560px] w-auto'
                      : isTheaterMode ? 'max-h-[65vh] w-auto' : 'max-h-[460px] w-auto'
                  }`}
                />

                {/* Büyük Video Üzerinde Master Badge */}
                <div className="absolute top-4 right-4 pointer-events-none flex items-center space-x-1.5">
                  <span className="px-2.5 py-1 bg-emerald-950/90 backdrop-blur text-emerald-400 font-mono text-[10px] font-bold rounded-lg border border-emerald-500/40 shadow flex items-center space-x-1">
                    <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                    <span>KODLANMIŞ NİHAİ VİDEO (MASTER)</span>
                  </span>
                </div>

                <div className="absolute bottom-16 left-4 pointer-events-none">
                  <span className="px-2.5 py-1 bg-black/80 text-slate-300 font-mono text-[10px] rounded-lg border border-slate-700 shadow">
                    {lastRecordedMedia?.size} · {lastRecordedMedia?.format}
                  </span>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center p-12 text-center space-y-3">
                <div className="w-16 h-16 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-600">
                  <Film className="w-8 h-8" />
                </div>
                <h4 className="text-sm font-bold text-slate-300">Henüz Kodlanmış Video Bulunmuyor</h4>
                <p className="text-xs text-slate-500 max-w-sm">
                  Sol paneldeki "15 Saniyelik Videoyu Kodla" butonuna basarak gerçek video akışını yakalayıp buradaki büyük ekranda izleyebilirsiniz.
                </p>
                <button
                  type="button"
                  onClick={() => setActiveDisplayMode('canvas')}
                  className="px-4 py-2 bg-amber-500 text-slate-950 font-bold text-xs rounded-xl shadow"
                >
                  Canlı Kare Motoruna Dön
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* 3. TELEMETRİ VE GERÇEK KARE VERİ ÇUBUĞU */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mt-4">
        {/* Aktif Sahne Katmanı */}
        <div className={`p-2.5 rounded-xl border font-mono text-xs ${activeScenePhase.color}`}>
          <div className="text-[10px] uppercase font-extrabold opacity-80">Aktif Sahne</div>
          <div className="font-black text-xs truncate">{activeScenePhase.title}</div>
          <div className="text-[10px] opacity-75">{activeScenePhase.sub}</div>
        </div>

        {/* Gerçek Kare Sayacı */}
        <div className="p-2.5 rounded-xl border border-slate-800 bg-slate-900/90 font-mono text-xs text-slate-200">
          <div className="text-[10px] uppercase font-bold text-slate-400">Gerçek Kare</div>
          <div className="font-black text-amber-400 text-sm">
            #{currentFrame} <span className="text-[10px] text-slate-500 font-normal">/ 900 kare</span>
          </div>
          <div className="text-[10px] text-slate-400">{timelineSec.toFixed(1)} sn / 15.0 sn</div>
        </div>

        {/* Ölçülen FPS */}
        <div className="p-2.5 rounded-xl border border-slate-800 bg-slate-900/90 font-mono text-xs text-slate-200">
          <div className="text-[10px] uppercase font-bold text-slate-400">Canlı Kare Hızı</div>
          <div className="font-black text-emerald-400 text-sm flex items-center space-x-1.5">
            <span>{measuredFps} FPS</span>
            <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
          </div>
          <div className="text-[10px] text-slate-400">Canvas 2D Donanım Hızlandırma</div>
        </div>

        {/* Çözünürlük ve Motor */}
        <div className="p-2.5 rounded-xl border border-slate-800 bg-slate-900/90 font-mono text-xs text-slate-200">
          <div className="text-[10px] uppercase font-bold text-slate-400">Format & Motor</div>
          <div className="font-black text-slate-100 text-xs">
            {aspectRatio === '9:16' ? '720x1280' : '1280x720'}
          </div>
          <div className="text-[10px] text-amber-400">MediaStream 30fps Muxer</div>
        </div>
      </div>

      {/* 4. CANLI ZAMAN ÇİZELGESİ VE HIZLI AKSİYONLAR */}
      <div className="mt-4 pt-4 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-3">
        {/* Oynatma ve Anlık Kare Butonları */}
        <div className="flex items-center space-x-2">
          <button
            type="button"
            onClick={onTogglePlay}
            disabled={isRecordingVideo}
            className={`px-4 py-2 rounded-xl font-bold text-xs flex items-center space-x-1.5 transition ${
              isPlaying 
                ? 'bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700' 
                : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-md'
            }`}
          >
            {isPlaying ? (
              <>
                <Pause className="w-3.5 h-3.5" />
                <span>Durdur</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5" />
                <span>Oynat</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              onSeekTimeline(0);
            }}
            disabled={isRecordingVideo}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition"
            title="Başa Sar (0.0s)"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={onDownloadSnapshotPng}
            disabled={isRecordingVideo}
            className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-bold flex items-center space-x-1.5 transition"
            title="Aktif kareyi PNG olarak kaydet"
          >
            <Camera className="w-3.5 h-3.5 text-amber-400" />
            <span>Kare Yakala (PNG)</span>
          </button>
        </div>

        {/* Kodlanmış Video Varsa Hızlı Dışa Aktarım Butonları */}
        {recordedVideoUrl && lastRecordedMedia && (
          <div className="flex items-center space-x-2">
            <button
              type="button"
              onClick={onDownloadRecordedVideo}
              className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl flex items-center space-x-1.5 shadow-sm transition"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Videoyu İndir ({lastRecordedMedia.format.split(' ')[0]})</span>
            </button>

            {onAttachVideoToCampaign && (
              <button
                type="button"
                onClick={onAttachVideoToCampaign}
                className="px-3.5 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-black rounded-xl flex items-center space-x-1.5 shadow-sm transition"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Aktif Reklama Aktar</span>
              </button>
            )}
          </div>
        )}
      </div>

      {/* 5. EĞER VİDEO YENİ KODLANDIYSA BÜYÜK EKRAN BİLGİLENDİRME BİLDİRİMİ */}
      {recordedVideoUrl && activeDisplayMode === 'canvas' && (
        <div className="mt-3 p-3 bg-emerald-950/50 border border-emerald-500/40 rounded-xl flex items-center justify-between text-xs text-emerald-300">
          <div className="flex items-center space-x-2">
            <Sparkles className="w-4 h-4 text-emerald-400 animate-pulse" />
            <span>
              <strong>Kodlanmış Nihai Video Hazır ({lastRecordedMedia?.size}):</strong> Çıktıyı tam boyutlu büyük ekranda incelemek için geçiş yapabilirsiniz.
            </span>
          </div>
          <button
            type="button"
            onClick={() => setActiveDisplayMode('video')}
            className="px-3 py-1 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-lg transition"
          >
            Büyük Ekranda İzle ➔
          </button>
        </div>
      )}
    </div>
  );
};
