import React, { useState, useRef, useEffect } from 'react';

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@300;400;500;600&family=Space+Mono:wght@400;700&display=swap');

  * { box-sizing: border-box; margin: 0; padding: 0; }

  .app-root {
    font-family: 'IBM Plex Sans Arabic', sans-serif;
    background: #0a0e1a;
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .app-card {
    width: 100%;
    max-width: 860px;
    height: 90vh;
    border-radius: 20px;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    position: relative;
    border: 1px solid rgba(0,120,255,0.15);
  }

  .bg-grid {
    position: absolute; inset: 0;
    background-image: linear-gradient(rgba(0,180,255,0.03) 1px, transparent 1px),
                      linear-gradient(90deg, rgba(0,180,255,0.03) 1px, transparent 1px);
    background-size: 40px 40px;
    pointer-events: none;
  }

  .bg-glow {
    position: absolute;
    width: 500px; height: 500px; border-radius: 50%;
    background: radial-gradient(circle, rgba(0,120,255,0.07) 0%, transparent 70%);
    top: -150px; right: -150px;
    pointer-events: none;
  }

  header {
    position: relative; z-index: 2;
    padding: 18px 24px;
    display: flex; align-items: center; justify-content: space-between;
    border-bottom: 1px solid rgba(0,180,255,0.12);
    background: rgba(10,14,26,0.9);
    backdrop-filter: blur(8px);
  }

  .logo-area { display: flex; align-items: center; gap: 12px; }

  .logo-icon {
    width: 38px; height: 38px;
    background: linear-gradient(135deg, #0055ff, #00c8ff);
    border-radius: 10px;
    display: flex; align-items: center; justify-content: center;
    font-family: 'Space Mono', monospace;
    color: white; font-size: 16px; font-weight: 700;
  }

  .logo-name { font-family: 'Space Mono', monospace; font-size: 16px; font-weight: 700; color: white; letter-spacing: 1px; }
  .logo-sub { font-size: 10px; color: rgba(0,180,255,0.6); letter-spacing: 2px; text-transform: uppercase; font-family: 'Space Mono', monospace; }

  .status-dot {
    width: 6px; height: 6px; border-radius: 50%;
    background: #00ff88; box-shadow: 0 0 6px #00ff88;
    animation: pulse 2s infinite;
  }

  @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.4} }
  @keyframes fadeUp { from{opacity:0;transform:translateY(8px)} to{opacity:1;transform:translateY(0)} }
  @keyframes bounce { 0%,60%,100%{transform:translateY(0)} 30%{transform:translateY(-6px)} }

  .upload-zone { display: flex; align-items: center; gap: 10px; }

  .file-btn {
    background: rgba(0,120,255,0.12);
    border: 1px solid rgba(0,120,255,0.3);
    color: #60a5fa; padding: 8px 16px; border-radius: 8px;
    font-size: 13px; cursor: pointer;
    font-family: 'IBM Plex Sans Arabic', sans-serif;
    transition: all 0.2s; display: flex; align-items: center; gap: 6px;
  }
  .file-btn:hover { background: rgba(0,120,255,0.2); border-color: rgba(0,120,255,0.5); }

  .train-btn {
    background: linear-gradient(135deg, #0055ff, #0099ff);
    border: none; color: white; padding: 8px 18px; border-radius: 8px;
    font-size: 13px; font-weight: 500; cursor: pointer;
    font-family: 'IBM Plex Sans Arabic', sans-serif;
    transition: all 0.2s;
  }
  .train-btn:hover { transform: translateY(-1px); box-shadow: 0 4px 20px rgba(0,120,255,0.4); }

  .chat-area {
    flex: 1; overflow-y: auto; padding: 28px 24px;
    display: flex; flex-direction: column; gap: 166px;
    position: relative; z-index: 2;
    scrollbar-width: thin; scrollbar-color: rgba(0,120,255,0.2) transparent;
  }

  .msg { max-width: 78%; animation: fadeUp 0.3s ease; }
  .msg.ai { align-self: flex-start; }
  .msg.user { align-self: flex-end; }

  .msg-header { display: flex; align-items: center; gap: 6px; margin-bottom: 6px; }

  .msg-avatar {
    width: 24px; height: 24px; border-radius: 6px;
    display: flex; align-items: center; justify-content: center;
    font-size: 10px; font-weight: 700; font-family: 'Space Mono', monospace;
  }
  .msg.ai .msg-avatar { background: linear-gradient(135deg,#0055ff,#00c8ff); color: white; }
  .msg.user .msg-avatar { background: rgba(255,255,255,0.08); color: rgba(255,255,255,0.5); }
  .msg-label { font-size: 11px; color: rgba(255,255,255,0.3); letter-spacing: 1px; text-transform: uppercase; font-family: 'Space Mono', monospace; }

  .msg-bubble { padding: 12px 16px; border-radius: 12px; font-size: 14px; line-height: 1.7; direction: rtl; text-align: right; }
  .msg.ai .msg-bubble { background: rgba(0,60,140,0.2); border: 1px solid rgba(0,120,255,0.2); color: rgba(200,230,255,0.9); border-top-left-radius: 4px; }
  .msg.user .msg-bubble { background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.08); color: rgba(255,255,255,0.85); border-top-right-radius: 4px; }

  .typing-indicator { display: flex; gap: 5px; padding: 4px 0; }
  .dot { width: 6px; height: 6px; border-radius: 50%; background: rgba(0,180,255,0.6); animation: bounce 1.2s infinite; }
  .dot:nth-child(2) { animation-delay: 0.15s; }
  .dot:nth-child(3) { animation-delay: 0.3s; }

  .input-area {
    position: relative; z-index: 2; padding: 16px 20px;
    background: rgba(10,14,26,0.95);
    border-top: 1px solid rgba(0,180,255,0.08);
  }

  .input-wrapper {
    display: flex; align-items: center;
    background: rgba(255,255,255,0.04);
    border: 1px solid rgba(0,120,255,0.2); border-radius: 12px;
    padding: 6px 6px 6px 14px; gap: 10px; transition: border-color 0.2s;
  }
  .input-wrapper:focus-within { border-color: rgba(0,120,255,0.5); }

  .chat-input {
    flex: 1; background: transparent; border: none; outline: none;
    color: white; font-size: 14px;
    font-family: 'IBM Plex Sans Arabic', sans-serif;
    direction: rtl; text-align: right; padding: 6px 0;
  }
  .chat-input::placeholder { color: rgba(255,255,255,0.2); }

  .send-btn {
    width: 36px; height: 36px;
    background: linear-gradient(135deg, #0055ff, #0099ff);
    border: none; border-radius: 8px; cursor: pointer;
    display: flex; align-items: center; justify-content: center;
    transition: all 0.2s; flex-shrink: 0; color: white; font-size: 18px;
  }
  .send-btn:hover { transform: scale(1.05); box-shadow: 0 2px 12px rgba(0,120,255,0.5); }

  .footer-meta { display: flex; align-items: center; justify-content: center; gap: 6px; margin-top: 10px; }
  .meta-chip { font-size: 10px; letter-spacing: 1.5px; text-transform: uppercase; color: rgba(255,255,255,0.15); font-family: 'Space Mono', monospace; }
  .sep { color: rgba(255,255,255,0.08); font-size: 10px; }
`;

// --- الرابط الجديد الخاص بك على Render ---
const API_BASE_URL = 'https://hamoud-ai-backend.onrender.com';

export default function App() {
  const [messages, setMessages] = useState([{
    text: 'مرحباً حمود! قم بتحميل ملف PDF وسأساعدك في استخراج المعلومات منه بدقة.',
    sender: 'ai'
  }]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const messagesEndRef = useRef(null);

  useEffect(() => { messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const handleFileUpload = async () => {
    if (!selectedFile) return;
    const formData = new FormData();
    formData.append('file', selectedFile);
    try {
      console.log("Sending to:", `${API_BASE_URL}/upload_file`); // سطر للتأكد
      const response = await fetch(`${API_BASE_URL}/upload_file`, { 
          method: 'POST', 
          body: formData,
          mode: 'cors' // أضف هذا السطر للتأكيد
      });
      const data = await response.json();
      setMessages(prev => [...prev, { text: data.message, sender: 'ai' }]);
    } catch (err) {
      console.error("Error details:", err); // بيطبع لك العلة بالضبط في الـ Console
      setMessages(prev => [...prev, { text: '⚠️ تعذر الاتصال بالسيرفر.', sender: 'ai' }]);
    }
};

  const sendMessage = async () => {
    if (!inputText.trim() || isLoading) return;
    const q = inputText;
    setMessages(prev => [...prev, { text: q, sender: 'user' }]);
    setInputText('');
    setIsLoading(true);
    try {
      // تعديل الرابط هنا
      const res = await fetch(`${API_BASE_URL}/ask`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: q }),
      });
      const data = await res.json();
      setMessages(prev => [...prev, { text: data.response, sender: 'ai' }]);
    } catch {
      setMessages(prev => [...prev, { text: '⚠️ السيرفر لا يستجيب حالياً، ربما هو في وضع الاستعداد.', sender: 'ai' }]);
    }
    setIsLoading(false);
  };

  const fileName = selectedFile
    ? (selectedFile.name.length > 18 ? selectedFile.name.slice(0, 16) + '...' : selectedFile.name)
    : 'اختار PDF';

  return (
    <>
      <style>{styles}</style>
      <div className="app-root">
        <div className="app-card">
          <div className="bg-grid" />
          <div className="bg-glow" />

          <header>
            <div className="logo-area">
              <div className="logo-icon">H</div>
              <div>
                <div className="logo-name">HAMOUD AI</div>
                <div className="logo-sub">Vector · RAG · PDF</div>
              </div>
              <div className="status-dot" />
            </div>
            <div className="upload-zone">
              <label className="file-btn">
                📄 {fileName}
                <input type="file" accept=".pdf" style={{ display: 'none' }} onChange={(e) => setSelectedFile(e.target.files[0])} />
              </label>
              <button className="train-btn" onClick={handleFileUpload}>تدريب</button>
            </div>
          </header>

          <div className="chat-area">
            {messages.map((msg, i) => (
              <div key={i} className={`msg ${msg.sender}`}>
                <div className="msg-header">
                  <div className="msg-avatar">{msg.sender === 'ai' ? 'AI' : 'HM'}</div>
                  <span className="msg-label">{msg.sender === 'ai' ? 'Hamoud AI' : 'أنت'}</span>
                </div>
                <div className="msg-bubble">
                  <span style={{ whiteSpace: 'pre-wrap' }}>{msg.text}</span>
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="msg ai">
                <div className="msg-header">
                  <div className="msg-avatar">AI</div>
                  <span className="msg-label">Hamoud AI</span>
                </div>
                <div className="msg-bubble">
                  <div className="typing-indicator">
                    <div className="dot" /><div className="dot" /><div className="dot" />
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <div className="input-area">
            <div className="input-wrapper">
              <button className="send-btn" onClick={sendMessage}>↑</button>
              <input
                className="chat-input"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && sendMessage()}
                placeholder="اكتب سؤالك هنا..."
              />
            </div>
            <div className="footer-meta">
              <span className="meta-chip">CLoud API</span>
              <span className="sep">·</span>
              <span className="meta-chip">Render Host</span>
              <span className="sep">·</span>
              <span className="meta-chip">Gemini 1.5 Flash</span>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}