// ==============================
//      App.js - Front-end (React)
//      Ready for Vercel Deploy & Mobile Use
// ==============================
import React, { useState } from 'react';
import './App.css'; // تأكد إن ملف الـ CSS هذا موجود

// 🔥 [أهم خطوة للمناقشة وللاستخدام]
// غير هذا الرابط بالكامل لرابط الـ Backend حقك في Render
const API_BASE_URL = 'https://hamoud-ai-backend.onrender.com';

function App() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [pdfId, setPdfId] = useState(null); // مخزن معرف الـ PDF الفريد
  const [isLoading, setIsLoading] = useState(false);

  //📄 معالجة اختيار الملف
  const handleFileChange = (event) => {
    setSelectedFile(event.target.files[0]);
  };

  // 🚀 معالجة زر "تدريب" (رفع الملف وتدريب الموديل)
  const handleFileUpload = async () => {
    if (!selectedFile) {
      alert("الرجاء اختيار ملف PDF أولاً.");
      return;
    }

    const formData = new FormData();
    formData.append('file', selectedFile);
    
    // لإعلام المستخدم إننا جالسين "ندرب"
    setMessages([{ text: 'جاري رفع الملف و تدريب البوت... انتظر قليلاً ⏳', sender: 'ai' }]);
    setIsLoading(true);

    try {
      const response = await fetch(`${API_BASE_URL}/upload_file`, {
        method: 'POST',
        // ملاحظة: لا حاجة لإضافة Headers يدوياً، المتصفح يسويها تلقائياً للـ FormData
        body: formData,
      });
      
      const data = await response.json();
      
      if (data.pdf_id) {
          setPdfId(data.pdf_id); // تخزين المعرف لاستخدامه في الأسئلة
          setMessages([{ text: data.message, sender: 'ai' }]);
      } else {
          setMessages([{ text: '⚠️ حدث خطأ في الحصول على المعرف.', sender: 'ai' }]);
      }
    } catch (err) {
      console.error("Error details:", err);
      setMessages([{ text: '⚠️ تعذر الاتصال بالسيرفر. تأكد من أن السيرفر شغال في Render.', sender: 'ai' }]);
    } finally {
        setIsLoading(false);
    }
  };

  // 💬 معالجة زر "إرسال" (السؤال)
  const handleSendMessage = async () => {
    if (!input || !pdfId) {
        alert("الرجاء كتابة السؤال والتدريب أولاً.");
        return;
    }

    const userMessage = { text: input, sender: 'user' };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await fetch(`${API_BASE_URL}/ask`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ question: input, pdf_id: pdfId }), // إرسال السؤال ومعرف الـ PDF
      });
      const data = await response.json();
      setMessages(prev => [...prev, { text: data.message, sender: 'ai' }]);
    } catch (err) {
      console.error("Error details:", err);
      setMessages(prev => [...prev, { text: '⚠️ تعذر الاتصال بالسيرفر، جرب مرة أخرى.', sender: 'ai' }]);
    } finally {
        setIsLoading(false);
    }
  };

  // واجهة المستخدم (HTML)
  return (
    <div className="app-container">
      {/* الهيدر */}
      <header className="header">
        <h1>Hamoud AI 🤖</h1>
        <p>تدريب البوت على ملفات PDF الخاصة بك</p>
      </header>
      
      {/* منطقة الرفع */}
      <div className="upload-section">
        <input type="file" accept=".pdf" onChange={handleFileChange} />
        <button onClick={handleFileUpload}>تدريب ✅</button>
      </div>

      {/* منطقة الشات */}
      <div className="chat-container">
        <div className="chat-box">
          {messages.map((msg, index) => (
            <div key={index} className={`message ${msg.sender}`}>
              {msg.text}
            </div>
          ))}
          {isLoading && <div className="message ai">...</div>}
        </div>
      </div>

      {/* منطقة الإدخال */}
      <div className="input-area">
        <input 
          type="text" 
          value={input} 
          onChange={(e) => setInput(e.target.value)} 
          placeholder="اسأل شيئاً بناءً على الملف المرفوع..." 
        />
        <button onClick={handleSendMessage}>إرسال 💬</button>
      </div>
    </div>
  );
}

export default App;