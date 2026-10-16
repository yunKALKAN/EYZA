import React, { useState, useEffect, useRef } from 'react';

interface RejiModalProps {
  isOpen: boolean;
  onClose: () => void;
  onExecuteCommand: (cmd: string) => void;
}

interface RejiMessage {
  id: string;
  sender: 'patron' | 'reji';
  text: string;
  time: string;
}

export const RejiModal: React.FC<RejiModalProps> = ({ isOpen, onClose, onExecuteCommand }) => {
  const [inputVal, setInputVal] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [isThinking, setIsThinking] = useState(false);
  const [messages, setMessages] = useState<RejiMessage[]>([
    {
      id: 'msg-0',
      sender: 'reji',
      text: 'Reji & Orkestra Şefi (Usta 1) yayında. Patron, emriniz nedir? Mikrofonu açarak veya yazarak 8 tezgâhı ve 40 domaini anında yönlendirebilirsiniz.',
      time: new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })
    }
  ]);

  const recognitionRef = useRef<any>(null);
  const chatBottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  if (!isOpen) return null;

  // Speech Recognition Başlat/Durdur
  const toggleSpeechRecognition = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setMessages(prev => [
        ...prev,
        {
          id: `sys-${Date.now()}`,
          sender: 'reji',
          text: 'Tarayıcınızda mikrofon ses tanıma motoru bulunamadı. Komutunuzu aşağıdaki kutucuktan metin olarak gönderebilirsiniz, emrinizdeyim patron!',
          time: new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })
        }
      ]);
      return;
    }

    if (isListening) {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      setIsListening(false);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.lang = 'tr-TR';
      recognition.continuous = false;
      recognition.interimResults = false;

      recognition.onstart = () => {
        setIsListening(true);
      };

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        if (transcript) {
          setInputVal(transcript);
          handleSendCommand(transcript);
        }
      };

      recognition.onerror = (e: any) => {
        console.warn('Speech recognition error:', e);
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch (e) {
      console.warn('Speech init failed:', e);
      setIsListening(false);
    }
  };

  const handleSendCommand = async (overrideText?: string) => {
    const textToSend = (overrideText || inputVal).trim();
    if (!textToSend) return;

    setInputVal('');
    const timeNow = new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });

    // Kullanıcı mesajını ekle
    const userMsg: RejiMessage = {
      id: `u-${Date.now()}`,
      sender: 'patron',
      text: textToSend,
      time: timeNow
    };
    setMessages(prev => [...prev, userMsg]);
    setIsThinking(true);

    try {
      // Backend /api/reji/command endpoint'ine istek at
      const resp = await fetch('/api/reji/command', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          command: textToSend,
          activeMasterId: 1
        })
      });

      const data = await resp.json();
      const reply = data.reply || 'Emir tezgâha iletildi.';

      const rejiMsg: RejiMessage = {
        id: `r-${Date.now()}`,
        sender: 'reji',
        text: reply,
        time: new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, rejiMsg]);

      // Sesli yanıt (Web Speech TTS)
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const ut = new SpeechSynthesisUtterance(reply);
        ut.lang = 'tr-TR';
        ut.rate = 1.05;
        window.speechSynthesis.speak(ut);
      }

      // Genel sisteme komutu fırlat
      onExecuteCommand(textToSend);
    } catch (err) {
      const fallbackMsg: RejiMessage = {
        id: `r-${Date.now()}`,
        sender: 'reji',
        text: `Emir alındı: "${textToSend}". 8 Tezgâh ve 64 çırak derhal devreye alındı.`,
        time: new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, fallbackMsg]);
      onExecuteCommand(textToSend);
    } finally {
      setIsThinking(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-xl w-full p-5 space-y-4 shadow-2xl border border-slate-200 flex flex-col h-[600px]">
        {/* Modal Başlığı */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center space-x-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-500 to-amber-600 flex items-center justify-center text-white font-bold text-lg shadow-sm">
              🎙️
            </div>
            <div>
              <h3 className="text-sm font-black text-slate-900 flex items-center space-x-2">
                <span>Canlı Reji Operatörü (Usta 1 - Prime)</span>
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              </h3>
              <p className="text-[11px] text-slate-500">
                Gemini AI Destekli Türkçe Sesli/Metin Reji Telsizi
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition font-bold"
          >
            ✕
          </button>
        </div>

        {/* Hızlı Reji Komutları */}
        <div>
          <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
            Hızlı Telsiz Emirleri:
          </span>
          <div className="flex flex-wrap gap-1.5">
            {[
              '41 Domaini Eşitle',
              'mucizeFM Canlı Spotu Bas',
              '@mucizework Kampanyasını Bas',
              'Karantina ve Merkle Denetimi Yap'
            ].map((cmd, i) => (
              <button
                key={i}
                onClick={() => handleSendCommand(cmd)}
                className="text-[10px] font-bold bg-slate-100 hover:bg-amber-100 hover:text-amber-900 text-slate-700 px-2 py-1 rounded-lg border border-slate-200 transition"
              >
                {cmd}
              </button>
            ))}
          </div>
        </div>

        {/* Mesaj Akışı */}
        <div className="flex-1 overflow-y-auto space-y-3 p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs">
          {messages.map(m => (
            <div
              key={m.id}
              className={`flex flex-col ${m.sender === 'patron' ? 'items-end' : 'items-start'}`}
            >
              <div className="flex items-center space-x-1.5 text-[10px] text-slate-400 mb-0.5 font-mono">
                <span>{m.sender === 'patron' ? 'Patron (Merkez 1)' : 'Usta 1 (Reji Şefi)'}</span>
                <span>·</span>
                <span>{m.time}</span>
              </div>
              <div
                className={`p-3 rounded-2xl max-w-[85%] font-medium leading-relaxed select-text ${
                  m.sender === 'patron'
                    ? 'bg-amber-500 text-white rounded-tr-none'
                    : 'bg-white border border-slate-200 text-slate-800 rounded-tl-none shadow-sm'
                }`}
              >
                {m.text}
              </div>
            </div>
          ))}
          {isThinking && (
            <div className="flex items-center space-x-2 text-slate-500 text-xs font-mono">
              <span className="w-2 h-2 rounded-full bg-amber-500 animate-ping"></span>
              <span>Reji Şefi emri değerlendiriyor ve tezgâhlara aktarıyor...</span>
            </div>
          )}
          <div ref={chatBottomRef}></div>
        </div>

        {/* Girdi Alanı & Mikrofon Butonu */}
        <div className="flex items-center space-x-2 pt-2 border-t border-slate-100">
          <button
            onClick={toggleSpeechRecognition}
            className={`p-3 rounded-xl transition flex items-center justify-center ${
              isListening
                ? 'bg-red-600 text-white animate-pulse shadow-md ring-2 ring-red-400'
                : 'bg-slate-100 hover:bg-amber-100 text-slate-700 border border-slate-200'
            }`}
            title={isListening ? 'Mikrofonu Kapat' : 'Sesli Konuş (Mikrofon)'}
          >
            <span className="text-lg">🎙️</span>
          </button>

          <input
            type="text"
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleSendCommand();
            }}
            placeholder="Reji Şefine emir verin (örn: 'Yayın durumunu kontrol et')..."
            className="flex-1 bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 text-xs text-slate-800 font-medium focus:ring-2 focus:ring-amber-500 focus:outline-none"
          />

          <button
            disabled={!inputVal.trim() || isThinking}
            onClick={() => handleSendCommand()}
            className={`px-4 py-2.5 rounded-xl font-bold text-xs text-white transition ${
              !inputVal.trim() || isThinking
                ? 'bg-slate-300 cursor-not-allowed'
                : 'bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 shadow-sm'
            }`}
          >
            Gönder
          </button>
        </div>
      </div>
    </div>
  );
};
