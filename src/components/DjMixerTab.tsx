import React, { useState, useRef } from 'react';
import { SovereignAudioEngine } from '../services/audioEngine';

interface DjMixerTabProps {
  audioEngine: SovereignAudioEngine;
  onRecordWork: (masterId: number, title: string, category: string, details: string) => void;
  hasError: string | null;
  onError: (msg: string) => void;
  onClearError: () => void;
}

const LIVE_STATIONS = [
  { id: 'power', name: 'Power FM (Yabancı Hit & Pop)', url: 'https://listen.powerapp.com.tr/powerfm/mpeg/icecast.audio' },
  { id: 'powerturk', name: 'Power Türk (Türkçe Pop)', url: 'https://listen.powerapp.com.tr/powerturk/mpeg/icecast.audio' },
  { id: 'powerpop', name: 'Power Pop (Hit Pop & Dance)', url: 'https://listen.powerapp.com.tr/powerpop/mpeg/icecast.audio' },
  { id: 'powerlove', name: 'Power Love (Slow & Akustik)', url: 'https://listen.powerapp.com.tr/powerlove/mpeg/icecast.audio' },
  { id: 'fenomen', name: 'Radyo Fenomen (Club & DJ Set)', url: 'https://listen.radyofenomen.com/fenomen/128/icecast.audio' },
  { id: 'fenomenturk', name: 'Fenomen Türk (Yerli Trend)', url: 'https://listen.radyofenomen.com/fenomenturk/128/icecast.audio' },
  { id: 'joy', name: 'Joy FM (Easy Listening / Caz)', url: 'https://playerservices.streamtheworld.com/api/livestream-redirect/JOY_FMAAC.aac' },
  { id: 'virgin', name: 'Virgin Radio TR (Global Hit)', url: 'https://playerservices.streamtheworld.com/api/livestream-redirect/VIRGIN_RADIOAAC.aac' },
  { id: 'metro', name: 'Metro FM (Hit Müzik)', url: 'https://playerservices.streamtheworld.com/api/livestream-redirect/METRO_FMAAC.aac' },
  { id: 'super', name: 'Süper FM (En İyi Türkçe)', url: 'https://playerservices.streamtheworld.com/api/livestream-redirect/SUPER_FMAAC.aac' }
];

export const DjMixerTab: React.FC<DjMixerTabProps> = ({
  audioEngine,
  onRecordWork,
  hasError,
  onError,
  onClearError
}) => {
  // Deck A State (Varsayılan: Power FM)
  const [deckAStation, setDeckAStation] = useState(LIVE_STATIONS[0].url);
  const [deckAPlaying, setDeckAPlaying] = useState(false);
  const [deckABpm, setDeckABpm] = useState(128.0);

  // Deck B State (Varsayılan: Power Türk - Çalışan Canlı Hat)
  const [deckBStation, setDeckBStation] = useState(LIVE_STATIONS[1].url);
  const [deckBPlaying, setDeckBPlaying] = useState(false);
  const [deckBBpm, setDeckBBpm] = useState(124.0);

  // Mixer
  const [crossfader, setCrossfader] = useState(50);
  const [micActive, setMicActive] = useState(false);
  const [activePad, setActivePad] = useState<string | null>(null);

  // Özel Kullanıcı Padleri (MP3 / WAV yükleme)
  const [customPad1Name, setCustomPad1Name] = useState<string>('Özel Pad 1 (Dosya Seç)');
  const [customPad2Name, setCustomPad2Name] = useState<string>('Özel Pad 2 (Dosya Seç)');

  const fileInputRef1 = useRef<HTMLInputElement>(null);
  const fileInputRef2 = useRef<HTMLInputElement>(null);

  const toggleDeckA = () => {
    if (!deckAPlaying) {
      onClearError();
      audioEngine.playStreamA(deckAStation);
      setDeckAPlaying(true);
      onRecordWork(2, 'Deck A Canlı Frekansı Açıldı', 'PRO DJ Masası', 'Deck A yayına bağlandı.');
    } else {
      audioEngine.stopStreamA();
      setDeckAPlaying(false);
    }
  };

  const toggleDeckB = () => {
    if (!deckBPlaying) {
      onClearError();
      audioEngine.playStreamB(deckBStation);
      setDeckBPlaying(true);
      onRecordWork(2, 'Deck B Canlı Frekansı Açıldı', 'PRO DJ Masası', 'Deck B yayına bağlandı.');
    } else {
      audioEngine.stopStreamB();
      setDeckBPlaying(false);
    }
  };

  const handleCrossfader = (val: number) => {
    setCrossfader(val);
    audioEngine.setCrossfader(val);
  };

  const triggerPad = (type: string) => {
    setActivePad(type);
    audioEngine.playPadSound(type);
    setTimeout(() => setActivePad(null), 250);
  };

  const toggleMic = async () => {
    const newState = !micActive;
    const ok = await audioEngine.toggleMicrophone(newState);
    if (ok || !newState) {
      setMicActive(newState);
      if (newState) {
        onRecordWork(1, 'Canlı Reji Mikrofonu Açıldı', 'Reji & Anons', 'Mikrofon devresi aktif, müzik -18dB ducking ile kısıldı.');
      }
    }
  };

  const handleCustomFileUpload = async (padId: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const success = await audioEngine.loadCustomPadFile(padId, file);
    if (success) {
      if (padId === 'custom_1') setCustomPad1Name(file.name);
      if (padId === 'custom_2') setCustomPad2Name(file.name);
      onRecordWork(2, `Özel Ses Yüklendi (${padId})`, 'Sampler Pad', `"${file.name}" padi tezgâha bağlandı.`);
    }
  };

  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6">
      {/* Üst Başlık & Kontroller */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
        <div>
          <h2 className="text-base font-black text-slate-900 flex items-center space-x-2">
            <span>🎛️</span>
            <span>EYZA PRO DJ MIXER — Master Reji Konsolu</span>
          </h2>
          <p className="text-xs text-slate-500">
            2 Deck Turntable, Canlı Sampler Padleri, Mikrofon (Ducking -18dB) ve Özel MP3/WAV Pad Yuvaları (Usta 2 İcrası)
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={toggleMic}
            className={`px-4 py-2.5 rounded-xl text-xs font-black transition flex items-center space-x-2 shadow-sm ${
              micActive
                ? 'bg-red-600 text-white animate-pulse shadow-md ring-2 ring-red-300'
                : 'bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300'
            }`}
          >
            <span>🎙️</span>
            <span>{micActive ? 'MİKROFON AÇIK (DUCKING -18dB)' : 'MİKROFONU AÇ (DUCKING)'}</span>
          </button>
        </div>
      </div>

      {hasError && (
        <div className="p-3 bg-red-50 border border-red-300 text-red-800 rounded-xl text-xs font-bold error-blink">
          🔴 ARIZA: {hasError}
        </div>
      )}

      {/* Ana Mikser Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* DECK A */}
        <div className="lg:col-span-4 bg-slate-50 p-5 rounded-2xl border border-slate-200 flex flex-col items-center justify-between">
          <div className="w-full flex items-center justify-between mb-2">
            <span className="font-black text-amber-800 text-xs">DECK A: CANLI RADYO FREKANSI</span>
            <span className="font-mono text-xs font-bold text-slate-500">{deckABpm.toFixed(1)} BPM</span>
          </div>

          <select
            value={deckAStation}
            onChange={(e) => {
              setDeckAStation(e.target.value);
              if (deckAPlaying) {
                onClearError();
                audioEngine.playStreamA(e.target.value);
              }
            }}
            className="w-full bg-white border border-slate-300 rounded-xl p-2 text-xs font-bold text-slate-700 mb-2"
          >
            {LIVE_STATIONS.map(s => (
              <option key={s.id} value={s.url}>{s.name}</option>
            ))}
          </select>

          {/* Dönen Vinil Plak */}
          <div
            className={`w-40 h-40 rounded-full bg-slate-900 border-4 border-amber-400 flex items-center justify-center my-4 shadow-xl relative ${
              deckAPlaying ? 'spin-active' : ''
            }`}
          >
            <div className="w-16 h-16 rounded-full bg-amber-500 border-2 border-white flex items-center justify-center font-black text-slate-950 text-xs shadow-inner">
              DECK A
            </div>
            <div className="absolute top-2 w-1.5 h-6 bg-white/40 rounded-full"></div>
          </div>

          {/* Pitch ve Oynat Butonu */}
          <div className="w-full space-y-3">
            <div className="flex items-center justify-between text-[11px] font-mono text-slate-600">
              <span>Tempo / BPM:</span>
              <span>{((deckABpm - 128) / 128 * 100).toFixed(1)}%</span>
            </div>
            <input
              type="range"
              min="120"
              max="136"
              step="0.5"
              value={deckABpm}
              onChange={(e) => {
                const bpm = parseFloat(e.target.value);
                setDeckABpm(bpm);
                audioEngine.setDeckRate('A', bpm / 128.0);
              }}
              className="w-full accent-amber-500 cursor-pointer"
            />
            <button
              onClick={toggleDeckA}
              className={`w-full py-2.5 rounded-xl font-black text-xs transition shadow-sm ${
                deckAPlaying
                  ? 'bg-amber-600 text-white'
                  : 'bg-emerald-600 hover:bg-emerald-500 text-white'
              }`}
            >
              {deckAPlaying ? '⏸ DECK A RADYOYU DURDUR' : '▶ CANLI RADYOYU BAŞLAT (Deck A)'}
            </button>
          </div>
        </div>

        {/* ORTA MİKSER: CROSSFADER & PADLER */}
        <div className="lg:col-span-4 bg-slate-50 p-5 rounded-2xl border border-slate-200 flex flex-col justify-between space-y-5">
          {/* Canlı Sampler Padleri */}
          <div>
            <div className="text-center font-extrabold text-xs text-slate-700 uppercase tracking-wider mb-2">
              Çok Sesli Radyo Sampler Padleri
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {[
                { id: 'jingle', label: 'POLY CHIME', icon: '🎵' },
                { id: 'horn', label: 'BRASS HIT', icon: '📢' },
                { id: 'spot', label: 'ESNAF BELL', icon: '🔔' },
                { id: 'scratch', label: 'VINYL SPIN', icon: '⚡' }
              ].map(pad => (
                <button
                  key={pad.id}
                  onClick={() => triggerPad(pad.id)}
                  className={`p-3 rounded-xl border font-black text-xs flex flex-col items-center justify-center space-y-1 transition active:scale-95 shadow-sm ${
                    activePad === pad.id
                      ? 'bg-amber-500 text-white border-amber-600 ring-2 ring-amber-300'
                      : 'bg-white hover:bg-amber-50 text-slate-800 border-slate-200'
                  }`}
                >
                  <span className="text-base">{pad.icon}</span>
                  <span className="text-[10px] tracking-tight">{pad.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* KULLANICININ KENDİ MP3/WAV EFEKTLERİNİ YÜKLEYEBİLECEĞİ CANLI PAD YUVALARI */}
          <div className="pt-3 border-t border-slate-200">
            <span className="text-[10px] font-black uppercase text-amber-800 block text-center mb-1.5">
              Kullanıcı Özel MP3/WAV Pad Yuvaları
            </span>
            <div className="grid grid-cols-2 gap-2 text-[10px]">
              {/* Pad 1 */}
              <div className="bg-white p-2 rounded-xl border border-slate-200 flex flex-col space-y-1">
                <input
                  type="file"
                  ref={fileInputRef1}
                  accept="audio/mp3,audio/wav,audio/*"
                  onChange={(e) => handleCustomFileUpload('custom_1', e)}
                  className="hidden"
                />
                <button
                  onClick={() => triggerPad('custom_1')}
                  className="w-full py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-900 font-bold rounded-lg truncate border border-amber-200"
                  title="Yüklenen sesi çal"
                >
                  ▶ {customPad1Name}
                </button>
                <button
                  onClick={() => fileInputRef1.current?.click()}
                  className="text-slate-400 hover:text-slate-700 underline text-[9px] text-center"
                >
                  Dosya Yükle (.mp3/.wav)
                </button>
              </div>

              {/* Pad 2 */}
              <div className="bg-white p-2 rounded-xl border border-slate-200 flex flex-col space-y-1">
                <input
                  type="file"
                  ref={fileInputRef2}
                  accept="audio/mp3,audio/wav,audio/*"
                  onChange={(e) => handleCustomFileUpload('custom_2', e)}
                  className="hidden"
                />
                <button
                  onClick={() => triggerPad('custom_2')}
                  className="w-full py-1.5 bg-sky-50 hover:bg-sky-100 text-sky-900 font-bold rounded-lg truncate border border-sky-200"
                  title="Yüklenen sesi çal"
                >
                  ▶ {customPad2Name}
                </button>
                <button
                  onClick={() => fileInputRef2.current?.click()}
                  className="text-slate-400 hover:text-slate-700 underline text-[9px] text-center"
                >
                  Dosya Yükle (.mp3/.wav)
                </button>
              </div>
            </div>
          </div>

          {/* CROSSFADER */}
          <div className="pt-3 border-t border-slate-200">
            <div className="flex items-center justify-between text-xs font-mono font-bold text-slate-600 mb-1.5">
              <span className={crossfader < 50 ? 'text-amber-700' : ''}>
                ◀ DECK A (%{100 - crossfader})
              </span>
              <span className="text-[10px] text-slate-400">CROSSFADER</span>
              <span className={crossfader > 50 ? 'text-sky-700' : ''}>
                DECK B (%{crossfader}) ▶
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={crossfader}
              onChange={(e) => handleCrossfader(parseInt(e.target.value, 10))}
              className="w-full accent-amber-500 cursor-pointer h-2 bg-slate-200 rounded-lg"
            />
          </div>
        </div>

        {/* DECK B */}
        <div className="lg:col-span-4 bg-slate-50 p-5 rounded-2xl border border-slate-200 flex flex-col items-center justify-between">
          <div className="w-full flex items-center justify-between mb-2">
            <span className="font-black text-sky-800 text-xs">DECK B: İKİNCİ RADYO KANALI</span>
            <span className="font-mono text-xs font-bold text-slate-500">{deckBBpm.toFixed(1)} BPM</span>
          </div>

          <select
            value={deckBStation}
            onChange={(e) => {
              setDeckBStation(e.target.value);
              if (deckBPlaying) {
                onClearError();
                audioEngine.playStreamB(e.target.value);
              }
            }}
            className="w-full bg-white border border-slate-300 rounded-xl p-2 text-xs font-bold text-slate-700 mb-2"
          >
            {LIVE_STATIONS.map(s => (
              <option key={s.id} value={s.url}>{s.name}</option>
            ))}
          </select>

          {/* Dönen Vinil Plak */}
          <div
            className={`w-40 h-40 rounded-full bg-slate-900 border-4 border-sky-400 flex items-center justify-center my-4 shadow-xl relative ${
              deckBPlaying ? 'spin-active' : ''
            }`}
          >
            <div className="w-16 h-16 rounded-full bg-sky-500 border-2 border-white flex items-center justify-center font-black text-slate-950 text-xs shadow-inner">
              DECK B
            </div>
            <div className="absolute top-2 w-1.5 h-6 bg-white/40 rounded-full"></div>
          </div>

          {/* Pitch ve Oynat Butonu */}
          <div className="w-full space-y-3">
            <div className="flex items-center justify-between text-[11px] font-mono text-slate-600">
              <span>Tempo / BPM:</span>
              <span>{((deckBBpm - 124) / 124 * 100).toFixed(1)}%</span>
            </div>
            <input
              type="range"
              min="116"
              max="132"
              step="0.5"
              value={deckBBpm}
              onChange={(e) => {
                const bpm = parseFloat(e.target.value);
                setDeckBBpm(bpm);
                audioEngine.setDeckRate('B', bpm / 124.0);
              }}
              className="w-full accent-sky-500 cursor-pointer"
            />
            <button
              onClick={toggleDeckB}
              className={`w-full py-2.5 rounded-xl font-black text-xs transition shadow-sm ${
                deckBPlaying
                  ? 'bg-amber-600 text-white'
                  : 'bg-sky-600 hover:bg-sky-500 text-white'
              }`}
            >
              {deckBPlaying ? '⏸ DECK B RADYOYU DURDUR' : '▶ CANLI RADYOYU BAŞLAT (Deck B)'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
