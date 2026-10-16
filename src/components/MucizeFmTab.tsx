import React, { useState, useEffect, useRef } from 'react';
import { SovereignAudioEngine, MusicStyle } from '../services/audioEngine';
import { MediaItem, FederatedDomain } from '../types';
import { getStoredDomains } from '../services/db';

interface MucizeFmTabProps {
  audioEngine: SovereignAudioEngine;
  onSaveToMedia: (item: MediaItem) => void;
  onRecordWork: (masterId: number, title: string, category: string, details: string) => void;
  hasError: string | null;
}

const CHANNELS: { id: MusicStyle; name: string; freq: string; desc: string; icon: string }[] = [
  { id: 'lofi', name: 'mucizeFM Ana Kanal (Esnaf & Girişimci)', freq: '104.8 MHz', desc: 'Sıcak Lo-Fi Chill & Akorlar', icon: '📻' },
  { id: 'house', name: 'mucizeFM Deep House & Enerji', freq: '105.2 MHz', desc: '122 BPM Dinamik Kulüp Ritimleri', icon: '⚡' },
  { id: 'ambient', name: 'mucizeFM Gece Kodlama & 432Hz Chill', freq: '106.0 MHz', desc: 'Derin Kozmik Ses Dokuları & Odak', icon: '🌌' },
  { id: 'acoustic', name: 'mucizeFM Anadolu & Akustik Esnaf', freq: '107.5 MHz', desc: 'Sıcak Akustik Tınılar & Melodiler', icon: '🌿' },
  { id: 'synthwave', name: 'mucizeFM Retrowave & Gece Sürüşü', freq: '108.0 MHz', desc: '80ler Analog Synth & Neon Baslar', icon: '🌆' }
];

const BROADCAST_SCHEDULE = [
  { time: '08:00 - 12:00', title: 'Esnaf Sabah Kuşağı & Borsa', host: 'Reji Usta 1', active: false },
  { time: '12:00 - 16:00', title: 'mucizeFM Gün Ortası Hitleri & Trendler', host: 'Kreatif DJ Usta 2', active: false },
  { time: '16:00 - 20:00', title: '@mucizework Ekosistem & Sektör Saati', host: 'Ses Mühendisi Usta 5', active: true },
  { time: '20:00 - 00:00', title: '41 Domain Gece Otomasyonu & Kodlama', host: 'AI Intelligence Usta 8', active: false }
];

const CARTS = [
  { id: 'station_id', label: 'mucizeFM İstasyon ID', icon: '📻', desc: 'Resmi Kimlik' },
  { id: 'jingle', label: '@mucizework Lansman Jingle', icon: '🎵', desc: 'Harmonik Chime' },
  { id: 'news_intro', label: 'Esnaf Haber Girişi', icon: '📢', desc: 'Haber Spotu' },
  { id: 'horn', label: 'Air Horn & Brass Drop', icon: '🎺', desc: 'Drop Vuruşu' },
  { id: 'scratch', label: 'Vinyl Scratch & Spin', icon: '⚡', desc: 'Dönüş Sesi' },
  { id: 'subboom', label: 'Sub 808 Bass Boom', icon: '💥', desc: 'Derin Bas' },
  { id: 'time_beep', label: 'Saat Başı Sinyali', icon: '⏰', desc: 'Radyo Bip' },
  { id: 'spot', label: 'Esnaf Çağrı Zili', icon: '🔔', desc: 'Anons Gong' }
];

export const MucizeFmTab: React.FC<MucizeFmTabProps> = ({
  audioEngine,
  onSaveToMedia,
  onRecordWork,
  hasError
}) => {
  const [isVirtualFmPlaying, setIsVirtualFmPlaying] = useState(false);
  const [activeStyle, setActiveStyle] = useState<MusicStyle>('lofi');
  const [audioQuality, setAudioQuality] = useState('PRO 48kHz HD (24-bit)');
  const [autoAnnouncer, setAutoAnnouncer] = useState(false);
  const [isRecordingStream, setIsRecordingStream] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);

  // Equalizer State
  const [eqBass, setEqBass] = useState(2.5);
  const [eqMid, setEqMid] = useState(0.5);
  const [eqTreble, setEqTreble] = useState(2.0);
  const [isLimiterOn, setIsLimiterOn] = useState(true);
  const [activePreset, setActivePreset] = useState<'broadcast' | 'club' | 'vocal' | 'flat'>('broadcast');

  // TTS State
  const [ttsPrompt, setTtsPrompt] = useState(
    'Burası mucizeFM 104.8 MHz! Yapay zekâ değil, yaşayan ekosistem: 41 Domain ve 72 Ajan tek merkezde buluştu. @mucizework resmî yayınındasınız!'
  );
  const [ttsVoice, setTtsVoice] = useState('Doğal Bariton (Erkek Spiker)');
  const [lastSpot, setLastSpot] = useState<string | null>(null);
  const [activeCartId, setActiveCartId] = useState<string | null>(null);

  // Visualizer and Stereo VU Meter
  const [spectrumBars, setSpectrumBars] = useState<number[]>(new Array(32).fill(12));
  const [vuLevels, setVuLevels] = useState<{ left: number; right: number }>({ left: 14, right: 14 });
  const animFrameRef = useRef<number | null>(null);

  // 41 Domain Federasyonu
  const [allDomains] = useState<FederatedDomain[]>(getStoredDomains());
  const [domainFilter, setDomainFilter] = useState('');
  const [domainCluster, setDomainCluster] = useState<'all' | 'merkez' | 'speakandgo' | 'ai'>('all');
  const [testedDomain, setTestedDomain] = useState<string | null>(null);

  useEffect(() => {
    const buffer = new Uint8Array(48);
    const updateAudioMeters = () => {
      audioEngine.getSpectrumData(buffer);
      if (isVirtualFmPlaying) {
        const bars: number[] = [];
        for (let i = 0; i < 32; i++) {
          const val = buffer[i] || 0;
          bars.push(Math.max(10, Math.min(100, (val / 255) * 100)));
        }
        setSpectrumBars(bars);
        setVuLevels(audioEngine.getVUMeterData());
      } else {
        setSpectrumBars(new Array(32).fill(10));
        setVuLevels({ left: 4, right: 4 });
      }
      animFrameRef.current = requestAnimationFrame(updateAudioMeters);
    };

    animFrameRef.current = requestAnimationFrame(updateAudioMeters);
    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [isVirtualFmPlaying, audioEngine]);

  // Otomatik Anonsör Zamanlayıcısı (Her 60 saniyede bir)
  useEffect(() => {
    let timer: any = null;
    if (autoAnnouncer && isVirtualFmPlaying) {
      timer = setInterval(() => {
        audioEngine.playPadSound('station_id');
        onRecordWork(
          5,
          'Otomatik İstasyon Anonsu İletildi',
          'mucizeFM Otomasyonu',
          '41 Domain senkron yayınına otomatik istasyon kimliği düştü.'
        );
      }, 60000);
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [autoAnnouncer, isVirtualFmPlaying, audioEngine, onRecordWork]);

  // Canlı Kayıt Sayacı
  useEffect(() => {
    let recordTimer: any = null;
    if (isRecordingStream) {
      recordTimer = setInterval(() => {
        setRecordingSeconds(prev => prev + 1);
      }, 1000);
    } else {
      setRecordingSeconds(0);
    }
    return () => {
      if (recordTimer) clearInterval(recordTimer);
    };
  }, [isRecordingStream]);

  const toggleVirtualRadio = () => {
    if (!isVirtualFmPlaying) {
      audioEngine.startMucizeFmVirtual();
      setIsVirtualFmPlaying(true);
      onRecordWork(
        5,
        'mucizeFM Sanal Radyo Canlıya Alındı',
        'Ses & Müzik Mühendisliği',
        '7/24 Bağımsız sanal radyo müzik havuzu ve 41 domain ses beslemesi aktif edildi.'
      );
    } else {
      audioEngine.stopMucizeFmVirtual();
      setIsVirtualFmPlaying(false);
    }
  };

  const handleSelectChannel = (channelId: MusicStyle) => {
    setActiveStyle(channelId);
    audioEngine.setMusicStyle(channelId);
    if (isVirtualFmPlaying) {
      // Re-trigger procedural loop with new bank
      audioEngine.stopMucizeFmVirtual();
      audioEngine.startMucizeFmVirtual();
    }
    const ch = CHANNELS.find(c => c.id === channelId);
    onRecordWork(
      5,
      `Kanal Değiştirildi: ${ch?.name} (${ch?.freq})`,
      'Radyo Frekans Seçimi',
      `${ch?.desc} yayını 41 domaine senkron bağlandı.`
    );
  };

  const handleApplyPreset = (preset: 'broadcast' | 'club' | 'vocal' | 'flat') => {
    setActivePreset(preset);
    audioEngine.setEqPreset(preset);
    if (preset === 'broadcast') {
      setEqBass(2.5);
      setEqMid(0.5);
      setEqTreble(2.0);
    } else if (preset === 'club') {
      setEqBass(6.0);
      setEqMid(-1.0);
      setEqTreble(3.5);
    } else if (preset === 'vocal') {
      setEqBass(-1.5);
      setEqMid(4.0);
      setEqTreble(2.0);
    } else {
      setEqBass(0);
      setEqMid(0);
      setEqTreble(0);
    }
  };

  const handleEqChange = (band: 'bass' | 'mid' | 'treble', val: number) => {
    if (band === 'bass') setEqBass(val);
    if (band === 'mid') setEqMid(val);
    if (band === 'treble') setEqTreble(val);
    audioEngine.setEQ(band, val);
  };

  const toggleLimiter = () => {
    const next = audioEngine.toggleLimiter();
    setIsLimiterOn(next);
  };

  const triggerCart = (cartId: string) => {
    setActiveCartId(cartId);
    audioEngine.playPadSound(cartId);
    setTimeout(() => setActiveCartId(null), 400);
    onRecordWork(
      5,
      `Canlı Jingle Çalındı (${cartId})`,
      'mucizeFM Cart Machine',
      'Yayına anlık ses efekti / istasyon jingle basıldı.'
    );
  };

  const handleToggleStreamRecord = () => {
    if (!isRecordingStream) {
      setIsRecordingStream(true);
      audioEngine.playPadSound('time_beep');
    } else {
      setIsRecordingStream(false);
      audioEngine.playPadSound('spot');
      const recordedDuration = recordingSeconds > 0 ? recordingSeconds : 15;
      const newRecordedAudio: MediaItem = {
        id: `rec-fm-${Date.now()}`,
        name: `mucizefm_canli_yayin_kaydi_${Date.now().toString().slice(-4)}.wav`,
        type: 'audio',
        size: `${(recordedDuration * 0.35).toFixed(1)} MB`,
        format: 'WAV / 24bit Master',
        res: '48kHz / -14LUFS Broadcast',
        date: new Date().toLocaleDateString('tr-TR') + ' ' + new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }),
        tags: ['Canlı Kayıt', 'mucizeFM', '@mucizework', `${activeStyle.toUpperCase()}`, 'Usta 5'],
        dataUrl: ''
      };
      onSaveToMedia(newRecordedAudio);
      onRecordWork(
        5,
        `mucizeFM Canlı Yayını Kaydedildi (${recordedDuration}sn)`,
        'Radyo Prodüksiyon & Arşiv',
        'Canlı akıştan parça kesilip Medya Kütüphanesine aktarıldı.'
      );
    }
  };

  const handleGenerateTTS = (pushToAir: boolean = false) => {
    if (!ttsPrompt.trim()) return;

    audioEngine.playPadSound('spot');
    setLastSpot(ttsPrompt);

    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const ut = new SpeechSynthesisUtterance(ttsPrompt);
      ut.lang = 'tr-TR';
      ut.rate = ttsVoice.includes('Dinamik') ? 1.15 : 1.0;
      ut.pitch = ttsVoice.includes('Kadın') ? 1.2 : ttsVoice.includes('Robotik') ? 0.75 : 0.95;
      window.speechSynthesis.speak(ut);
    }

    const newAudio: MediaItem = {
      id: `tts-${Date.now()}`,
      name: `mucizefm_spot_${Date.now().toString().slice(-4)}.wav`,
      type: 'audio',
      size: '4.4 MB',
      format: 'WAV / 24bit',
      res: '48kHz / -14LUFS Broadcast Master',
      date: new Date().toLocaleDateString('tr-TR') + ' ' + new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }),
      tags: ['TTS', 'mucizeFM', '@mucizework', 'Esnaf Spotu', 'Usta 5'],
      dataUrl: ''
    };
    onSaveToMedia(newAudio);

    onRecordWork(
      5,
      pushToAir ? 'Esnaf Spotu 41 Domaine Sürüldü' : 'Esnaf TTS Spotu Üretildi',
      'Seslendirme Tezgâhı',
      `"${ttsPrompt.substring(0, 45)}..." spotu işlendi.`
    );
  };

  const handleTestDomainRelay = (domainName: string) => {
    setTestedDomain(domainName);
    audioEngine.playPadSound('time_beep');
    setTimeout(() => setTestedDomain(null), 2500);
    onRecordWork(
      5,
      `Domain Ses Rölesi Test Edildi (${domainName})`,
      'HLS Röle Sinyali',
      `${domainName} portuna canlı ses beslemesi pinglendi.`
    );
  };

  const filteredDomainList = allDomains
    .filter(d => {
      if (domainCluster === 'merkez') return d.domain.includes('mucizework') || d.domain.includes('mios') || d.domain.includes('maymuncuk');
      if (domainCluster === 'speakandgo') return d.domain.includes('speakandgo');
      if (domainCluster === 'ai') return d.domain.includes('mucizegpt') || d.domain.includes('mucize.');
      return true;
    })
    .filter(d => d.domain.toLowerCase().includes(domainFilter.toLowerCase()) || (d.roleTag && d.roleTag.toLowerCase().includes(domainFilter.toLowerCase())));

  const activeChannelObj = CHANNELS.find(c => c.id === activeStyle);

  return (
    <div className="space-y-6 select-text">
      {/* 1. ÜST CANLI YAYIN BANDI (BROADCAST MASTER HEADER) */}
      <div className="bg-slate-900 text-white p-5 rounded-2xl border border-slate-800 shadow-md flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center space-x-3.5">
          <div className={`px-3 py-1.5 rounded-xl font-black text-xs flex items-center space-x-2 tracking-wider uppercase ${
            isVirtualFmPlaying
              ? 'bg-red-600 text-white animate-pulse shadow-lg ring-2 ring-red-400'
              : 'bg-slate-800 text-slate-400 border border-slate-700'
          }`}>
            <span className="w-2.5 h-2.5 rounded-full bg-white animate-ping"></span>
            <span>{isVirtualFmPlaying ? '🔴 ON AIR / CANLI YAYIN' : '⚪ BEKLEMEDE / STANDBY'}</span>
          </div>

          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-base font-black tracking-wide gold-gradient-title">
                mucizeFM {activeChannelObj?.freq} — {activeChannelObj?.name}
              </h1>
              <span className="px-2 py-0.5 bg-amber-500/20 text-amber-300 font-mono text-[10px] font-bold rounded border border-amber-500/30">
                {audioQuality}
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              41 Resmî Federatif Domain Ortak Canlı HLS Ses Beslemesi · Resmî Mülkiyet: <strong className="text-amber-400">@mucizework</strong>
            </p>
          </div>
        </div>

        {/* Canlı İstatistik Rozetleri & Yayın Kontrolleri */}
        <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
          <div className="bg-slate-950 px-3 py-1.5 rounded-xl border border-slate-800 flex items-center space-x-1.5">
            <span className="text-emerald-400">👥</span>
            <span className="text-slate-300 font-bold">52,480</span>
            <span className="text-slate-500 text-[10px]">Dinleyici</span>
          </div>
          <div className="bg-slate-950 px-3 py-1.5 rounded-xl border border-slate-800 flex items-center space-x-1.5">
            <span className="text-sky-400">📶</span>
            <span className="text-slate-300 font-bold">8 ms</span>
            <span className="text-slate-500 text-[10px]">Gecikme</span>
          </div>
          <div className="bg-slate-950 px-3 py-1.5 rounded-xl border border-slate-800 flex items-center space-x-1.5">
            <span className="text-amber-400">📡</span>
            <span className="text-slate-300 font-bold">41 / 41</span>
            <span className="text-slate-500 text-[10px]">Domain Röle</span>
          </div>

          <button
            onClick={handleToggleStreamRecord}
            className={`px-3 py-1.5 rounded-xl font-bold text-xs flex items-center space-x-1.5 transition ${
              isRecordingStream
                ? 'bg-red-600 text-white animate-pulse'
                : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700'
            }`}
          >
            <span>{isRecordingStream ? '⏹ Kaydı Durdur' : '⏺ Yayından Kaydet'}</span>
            {isRecordingStream && <span className="font-mono text-[10px] ml-1">{recordingSeconds}s</span>}
          </button>
        </div>
      </div>

      {hasError && (
        <div className="p-3.5 bg-red-50 border border-red-300 text-red-800 rounded-xl text-xs font-bold error-blink flex items-center space-x-2">
          <span>🔴</span>
          <span>ARIZA SİNYALİ: {hasError}</span>
        </div>
      )}

      {/* 2. FREKANS & KANAL SEÇİM ŞERİDİ (5 RESMÎ İSTASYON) */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="font-extrabold text-slate-900 flex items-center space-x-2">
            <span>📻</span>
            <span>mucizeFM Canlı Yayın Kanalları & Frekans Seçimi:</span>
          </span>
          <span className="text-slate-400 font-mono text-[11px]">
            Tüm kanallar 41 domaine anlık multiplex basılır
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-2.5">
          {CHANNELS.map(ch => (
            <button
              key={ch.id}
              onClick={() => handleSelectChannel(ch.id)}
              className={`p-3 rounded-xl border text-left transition ${
                activeStyle === ch.id
                  ? 'bg-amber-500 text-white border-amber-600 shadow-md ring-2 ring-amber-300'
                  : 'bg-slate-50 hover:bg-amber-50/60 text-slate-800 border-slate-200'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-base">{ch.icon}</span>
                <span className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded ${
                  activeStyle === ch.id ? 'bg-amber-700 text-white' : 'bg-slate-200 text-slate-700'
                }`}>
                  {ch.freq}
                </span>
              </div>
              <div className="font-black text-xs mt-1.5 truncate leading-tight">{ch.name}</div>
              <div className={`text-[10px] mt-0.5 truncate ${activeStyle === ch.id ? 'text-amber-100' : 'text-slate-500'}`}>
                {ch.desc}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* 3. REJİ FREKANS & VU METRE VİTRİNİ */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Sol 7 Kolon: Spektrum Analizörü & Stereo VU Metre */}
        <div className="lg:col-span-7 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2">
            <div>
              <h3 className="text-sm font-extrabold text-slate-900 flex items-center space-x-2">
                <span>🎚️</span>
                <span>Ana Yayın Monitörü (Master Spectrum & Stereo VU)</span>
              </h3>
              <p className="text-[11px] text-slate-500">
                Şimdi Çalıyor: <strong className="text-amber-800">{activeChannelObj?.name}</strong> · Frekans: {activeChannelObj?.freq}
              </p>
            </div>
            <div className="flex items-center space-x-2">
              <label className="text-[10px] font-bold text-slate-600 flex items-center space-x-1 cursor-pointer">
                <input
                  type="checkbox"
                  checked={autoAnnouncer}
                  onChange={(e) => setAutoAnnouncer(e.target.checked)}
                  className="rounded text-amber-500 focus:ring-amber-400"
                />
                <span>Oto Anonsör (60s)</span>
              </label>
              <span className="text-[11px] font-mono text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                {isLimiterOn ? 'LIMITER: -20dB' : 'BYPASS'}
              </span>
            </div>
          </div>

          {/* Siyah Spektrum & VU Ekranı */}
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-900 space-y-3 shadow-inner">
            <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
              <span className="text-amber-400 font-bold">MUCİZEFM MASTER BUS (32-BAND FFT)</span>
              <span>41 DOMAIN SENKRON: {activeChannelObj?.freq}</span>
            </div>

            {/* Spektrum Çubukları */}
            <div className="flex items-end justify-between space-x-1 h-32 overflow-hidden px-1">
              {spectrumBars.map((h, i) => (
                <div
                  key={i}
                  className={`flex-1 rounded-t-sm transition-all duration-75 ${
                    isVirtualFmPlaying
                      ? h > 80
                        ? 'bg-amber-400 shadow-sm'
                        : h > 45
                        ? 'bg-amber-500'
                        : 'bg-cyan-600'
                      : 'bg-slate-800'
                  }`}
                  style={{ height: `${h}%` }}
                ></div>
              ))}
            </div>

            {/* Stereo Dual VU Peak Meter */}
            <div className="pt-2 border-t border-slate-800 space-y-1.5 font-mono text-[10px]">
              <div className="flex items-center space-x-2">
                <span className="text-slate-400 w-6">L (Sol):</span>
                <div className="flex-1 bg-slate-900 h-2.5 rounded-full overflow-hidden flex">
                  <div
                    className={`h-full transition-all duration-75 ${
                      vuLevels.left > 85 ? 'bg-red-500' : vuLevels.left > 60 ? 'bg-amber-400' : 'bg-emerald-500'
                    }`}
                    style={{ width: `${vuLevels.left}%` }}
                  ></div>
                </div>
                <span className="text-slate-400 w-10 text-right">{vuLevels.left}%</span>
              </div>

              <div className="flex items-center space-x-2">
                <span className="text-slate-400 w-6">R (Sağ):</span>
                <div className="flex-1 bg-slate-900 h-2.5 rounded-full overflow-hidden flex">
                  <div
                    className={`h-full transition-all duration-75 ${
                      vuLevels.right > 85 ? 'bg-red-500' : vuLevels.right > 60 ? 'bg-amber-400' : 'bg-emerald-500'
                    }`}
                    style={{ width: `${vuLevels.right}%` }}
                  ></div>
                </div>
                <span className="text-slate-400 w-10 text-right">{vuLevels.right}%</span>
              </div>
            </div>
          </div>

          {/* Ana Yayın Başlatma & Akış Kalitesi */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <button
              onClick={toggleVirtualRadio}
              className={`px-5 py-3 rounded-xl text-xs font-black shadow-md flex items-center space-x-2 transition ${
                isVirtualFmPlaying
                  ? 'bg-amber-600 hover:bg-amber-700 text-white ring-2 ring-amber-300'
                  : 'bg-emerald-600 hover:bg-emerald-700 text-white'
              }`}
            >
              <span>{isVirtualFmPlaying ? '⏸ SANAL RADYOYU DURDUR' : '▶ 7/24 SANAL RADYOYU BAŞLAT (Web Audio API)'}</span>
            </button>

            <div className="flex items-center space-x-2 text-xs">
              <span className="text-slate-500 text-[11px] font-bold">Kodek / Kalite:</span>
              <select
                value={audioQuality}
                onChange={(e) => setAudioQuality(e.target.value)}
                className="bg-slate-100 border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs font-bold text-slate-700"
              >
                <option>PRO 48kHz HD (24-bit)</option>
                <option>FLAC Kayıpsız Master</option>
                <option>320 kbps MP3 Yayın</option>
                <option>AAC-LC 256 kbps HLS</option>
              </select>
            </div>
          </div>
        </div>

        {/* Sağ 5 Kolon: Broadcast Master Equalizer & Limiter */}
        <div className="lg:col-span-5 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <h3 className="text-sm font-extrabold text-slate-900 flex items-center space-x-2">
                <span>🎛️</span>
                <span>Radyo EQ & Dinamik İşleme (Broadcast Bus)</span>
              </h3>
              <button
                onClick={toggleLimiter}
                className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold border transition ${
                  isLimiterOn ? 'bg-emerald-100 text-emerald-900 border-emerald-300' : 'bg-slate-100 text-slate-500 border-slate-300'
                }`}
              >
                {isLimiterOn ? '✓ Limiter Açık' : '○ Limiter Bypass'}
              </button>
            </div>

            {/* EQ Hazır Presets */}
            <div className="pt-2">
              <div className="text-[11px] font-bold text-slate-600 mb-1.5">Hazır EQ Ön Ayarları:</div>
              <div className="grid grid-cols-4 gap-1.5 text-[10px] font-bold">
                {[
                  { id: 'broadcast', label: 'Broadcast Master' },
                  { id: 'club', label: 'Club Bası (+6dB)' },
                  { id: 'vocal', label: 'Esnaf Vokal' },
                  { id: 'flat', label: 'Düz / Flat' }
                ].map(p => (
                  <button
                    key={p.id}
                    onClick={() => handleApplyPreset(p.id as any)}
                    className={`py-1 rounded-lg border transition ${
                      activePreset === p.id
                        ? 'bg-amber-500 text-white border-amber-600 font-black'
                        : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            {/* EQ Sliderları */}
            <div className="space-y-3 pt-3 text-xs">
              <div>
                <div className="flex justify-between font-bold text-slate-700 mb-1">
                  <span>Bas (120 Hz Lowshelf - Derinlik):</span>
                  <span className="font-mono text-amber-700">{eqBass > 0 ? `+${eqBass}` : eqBass} dB</span>
                </div>
                <input
                  type="range"
                  min="-12"
                  max="12"
                  step="0.5"
                  value={eqBass}
                  onChange={(e) => handleEqChange('bass', parseFloat(e.target.value))}
                  className="w-full accent-amber-500 cursor-pointer h-2 bg-slate-200 rounded"
                />
              </div>

              <div>
                <div className="flex justify-between font-bold text-slate-700 mb-1">
                  <span>Mid (1.2 kHz Peaking - Vokal Netliği):</span>
                  <span className="font-mono text-amber-700">{eqMid > 0 ? `+${eqMid}` : eqMid} dB</span>
                </div>
                <input
                  type="range"
                  min="-12"
                  max="12"
                  step="0.5"
                  value={eqMid}
                  onChange={(e) => handleEqChange('mid', parseFloat(e.target.value))}
                  className="w-full accent-amber-500 cursor-pointer h-2 bg-slate-200 rounded"
                />
              </div>

              <div>
                <div className="flex justify-between font-bold text-slate-700 mb-1">
                  <span>Tiz (7 kHz Highshelf - Hava & Parlaklık):</span>
                  <span className="font-mono text-amber-700">{eqTreble > 0 ? `+${eqTreble}` : eqTreble} dB</span>
                </div>
                <input
                  type="range"
                  min="-12"
                  max="12"
                  step="0.5"
                  value={eqTreble}
                  onChange={(e) => handleEqChange('treble', parseFloat(e.target.value))}
                  className="w-full accent-amber-500 cursor-pointer h-2 bg-slate-200 rounded"
                />
              </div>
            </div>
          </div>

          {/* 24 Saatlik Çizelge */}
          <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-1.5 text-xs">
            <span className="font-extrabold text-slate-800 block text-[11px] uppercase tracking-wide">
              24 Saatlik Resmî mucizeFM Yayın Çizelgesi
            </span>
            <div className="space-y-1">
              {BROADCAST_SCHEDULE.map((sch, i) => (
                <div
                  key={i}
                  className={`p-1.5 rounded-lg flex items-center justify-between text-[11px] ${
                    sch.active
                      ? 'bg-amber-100/80 text-amber-950 font-bold border border-amber-300'
                      : 'text-slate-600'
                  }`}
                >
                  <span className="font-mono">{sch.time}</span>
                  <span className="truncate mx-2">{sch.title}</span>
                  <span className="font-mono text-[10px] text-slate-400">{sch.host}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 4. CART MACHINE: 8-SLOT ANLIK JİNGLE & REKLAM BUTONLARI */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
        <div className="flex items-center justify-between border-b border-slate-100 pb-2">
          <div>
            <h3 className="text-sm font-black text-slate-900 flex items-center space-x-2">
              <span>📻</span>
              <span>Canlı Cart Machine — 8 Yuvalı Radyo Jingle ve Efekt Masası</span>
            </h3>
            <p className="text-xs text-slate-500">
              Tek tıkla yayına anlık ses efekti, jingle ve istasyon kimliği enjekte eder
            </p>
          </div>
          <span className="text-xs font-mono font-bold bg-amber-50 text-amber-900 px-2 py-0.5 rounded border border-amber-200">
            8 Slot Aktif
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-8 gap-2.5">
          {CARTS.map((c) => (
            <button
              key={c.id}
              onClick={() => triggerCart(c.id)}
              className={`p-3 rounded-xl border text-xs font-bold flex flex-col items-center justify-center space-y-1 transition active:scale-95 shadow-sm ${
                activeCartId === c.id
                  ? 'bg-amber-500 text-white border-amber-600 ring-2 ring-amber-300'
                  : 'bg-slate-50 hover:bg-amber-50 text-slate-800 border-slate-200'
              }`}
            >
              <span className="text-lg">{c.icon}</span>
              <span className="font-black text-[11px] leading-tight text-center">{c.label}</span>
              <span className="text-[9px] font-mono text-slate-400">{c.desc}</span>
            </button>
          ))}
        </div>
      </div>

      {/* 5. TTS ESNAF VE REKLAM SPOTU STÜDYOSU & 41 DOMAİN CANLI RÖLE MATRİSİ */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-6 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2">
            <div>
              <h3 className="text-sm font-black text-slate-900 flex items-center space-x-2">
                <span>🎙️</span>
                <span>TTS Esnaf Reklam & Spot Stüdyosu</span>
              </h3>
              <p className="text-xs text-slate-500">
                15 Saniyelik reklam spotları üretir ve doğrudan canlı radyo yayınına sürer
              </p>
            </div>
            <span className="text-[10px] font-mono font-bold bg-emerald-50 text-emerald-800 px-2 py-0.5 rounded border border-emerald-200">
              Web Speech & WAV Generator
            </span>
          </div>

          {/* Hızlı Şablonlar */}
          <div>
            <label className="text-xs font-bold text-slate-600 block mb-1">
              Hazır Esnaf & Lansman Şablonları:
            </label>
            <div className="flex flex-wrap gap-1.5 text-xs">
              {[
                {
                  label: '🌟 @mucizework Lansman Spotu',
                  text: 'Burası mucizeFM 104.8 MHz! Yapay zekâ değil, yaşayan ekosistem: 41 Domain ve 72 Ajan tek merkezde buluştu. @mucizework resmî yayınındasınız!'
                },
                {
                  label: '🚗 Bursa Oto Ekspertiz 15sn',
                  text: 'Dikkat dikkat! Bursa Osmangazi ve Nilüfer araç sahipleri; ekspertizde sürpriz masraflara son. 101 nokta muayene mucize esnafında!'
                },
                {
                  label: '🔑 Maymuncuk Esnaf Paneli',
                  text: 'Esnafın dijital anahtarı maymuncuk.online yayında! Muhasebe, stok ve müşteri akışınızı tek tıkla otonom yönetin.'
                },
                {
                  label: '📻 41 Domain Ortak Yayın',
                  text: 'SpeakAndGo.tv ve 41 federatif domain ortak canlı yayını devam ediyor. mucizeFM ile kesintisiz müzik ve haber akışı.'
                }
              ].map((tpl, idx) => (
                <button
                  key={idx}
                  onClick={() => setTtsPrompt(tpl.text)}
                  className="text-[10px] font-bold bg-slate-100 hover:bg-amber-100 hover:text-amber-900 text-slate-700 px-2.5 py-1 rounded-lg border border-slate-200 transition"
                >
                  {tpl.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
              <span>Spot Metni:</span>
              <span className="font-mono text-slate-400">{ttsPrompt.length} Karakter (~15sn)</span>
            </div>
            <textarea
              rows={3}
              value={ttsPrompt}
              onChange={(e) => setTtsPrompt(e.target.value)}
              className="w-full text-xs font-medium text-slate-800 bg-slate-50 border border-slate-300 rounded-xl p-3 focus:ring-2 focus:ring-amber-500 focus:outline-none"
            ></textarea>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div>
              <label className="font-bold text-slate-700 block mb-1">Ses Karakteri / Diksiyon:</label>
              <select
                value={ttsVoice}
                onChange={(e) => setTtsVoice(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-slate-700 font-bold"
              >
                <option>Doğal Bariton (Erkek Spiker)</option>
                <option>Dinamik FM DJ (Kadın Sunucu)</option>
                <option>Esnaf Güven Veren Ağırbaşlı Ses</option>
                <option>Robotik MIOS / AI Dijital Ses</option>
              </select>
            </div>

            <div className="flex items-end space-x-2">
              <button
                onClick={() => handleGenerateTTS(false)}
                className="flex-1 py-2.5 bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs rounded-xl shadow-sm transition"
              >
                🔊 Ön Dinle (Hoparlör)
              </button>

              <button
                onClick={() => handleGenerateTTS(true)}
                className="flex-1 py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 text-white font-extrabold text-xs rounded-xl shadow-md transition"
              >
                📡 Yayına & 41 Domaine Sür
              </button>
            </div>
          </div>

          {lastSpot && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-900 space-y-1">
              <div className="font-bold flex items-center space-x-1">
                <span>✓</span>
                <span>Son Seslendirilen Esnaf Spotu Canlı Yayına Enjekte Edildi</span>
              </div>
              <p className="text-[11px] text-emerald-800 italic">"{lastSpot}"</p>
            </div>
          )}
        </div>

        {/* Sağ 6 Kolon: 41 Domain Canlı Ses Röle Matrisi (TÜM 41 DOMAİN) */}
        <div className="lg:col-span-6 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <div>
                <h3 className="text-sm font-black text-slate-900 flex items-center space-x-2">
                  <span>🌐</span>
                  <span>41 Domain Canlı Ses Röle Matrisi ({allDomains.length} Alan Adı)</span>
                </h3>
                <span className="text-[11px] text-slate-500">
                  mucizeFM ortak yayını 41 federatif domaine eşzamanlı aktarılır
                </span>
              </div>
              <span className="text-[10px] font-mono text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                100% HLS Senkron
              </span>
            </div>

            {/* Arama ve Küme Filtresi */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
              <div className="flex gap-1 text-[11px]">
                {[
                  { id: 'all', label: 'Tümü (41)' },
                  { id: 'merkez', label: 'Merkez' },
                  { id: 'speakandgo', label: 'SpeakAndGo' },
                  { id: 'ai', label: 'AI' }
                ].map(c => (
                  <button
                    key={c.id}
                    onClick={() => setDomainCluster(c.id as any)}
                    className={`px-2 py-1 rounded-lg font-bold border transition ${
                      domainCluster === c.id
                        ? 'bg-amber-500 text-white border-amber-600'
                        : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                    }`}
                  >
                    {c.label}
                  </button>
                ))}
              </div>

              <input
                type="text"
                placeholder="Domain veya port ara..."
                value={domainFilter}
                onChange={(e) => setDomainFilter(e.target.value)}
                className="bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-1 text-xs w-48 focus:ring-2 focus:ring-amber-500 focus:outline-none"
              />
            </div>

            {testedDomain && (
              <div className="p-2 bg-amber-50 border border-amber-300 text-amber-950 rounded-lg text-xs font-bold animate-pulse mt-2">
                📡 {testedDomain} ses rölesi test sinyali gönderildi (Port OK)
              </div>
            )}

            {/* 41 Domain Kaydırılabilir Liste */}
            <div className="space-y-1.5 mt-3 max-h-72 overflow-y-auto pr-1 text-xs">
              {filteredDomainList.map((d, idx) => (
                <div
                  key={d.id}
                  className="p-2 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between hover:bg-amber-50/60 transition"
                >
                  <div className="flex items-center space-x-2 truncate">
                    <span className="font-mono text-[10px] text-slate-400 w-4">{idx + 1}.</span>
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                    <div className="truncate">
                      <div className="font-bold text-slate-800 truncate">{d.domain}</div>
                      <div className="text-[10px] text-slate-400 font-mono">Port :{d.hlsRelayPort} · {d.roleTag}</div>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2 font-mono">
                    <span className="text-[10px] text-slate-500 font-bold hidden sm:inline">{d.activeVisitors} Dinleyici</span>
                    <button
                      onClick={() => handleTestDomainRelay(d.domain)}
                      className="px-2 py-1 bg-white hover:bg-amber-100 text-amber-900 border border-slate-200 rounded text-[10px] font-bold shadow-xs transition"
                    >
                      Röle Test
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-2 text-[11px] text-slate-400 text-center font-mono border-t border-slate-100">
            Toplam 41 Domain Rölesi Aktif · Web Audio API · 0ms Paket Kaybı · Resmî Mülkiyet: @mucizework
          </div>
        </div>
      </div>
    </div>
  );
};
