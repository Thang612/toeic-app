'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function CreateTest() {
  const [title, setTitle] = useState('');
  const [inputMode, setInputMode] = useState('manual'); // 'json' or 'manual'
  
  // State cho mode JSON
  const [jsonInput, setJsonInput] = useState('');
  
  // State cho mode Manual
  const [questions, setQuestions] = useState([
    { text: '', options: ['', '', '', ''] }
  ]);
  
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleAddQuestion = () => {
    setQuestions([...questions, { text: '', options: ['', '', '', ''] }]);
  };

  const handleRemoveQuestion = (index) => {
    if (questions.length === 1) return;
    const newQs = [...questions];
    newQs.splice(index, 1);
    setQuestions(newQs);
  };

  const handleQuestionTextChange = (index, value) => {
    const newQs = [...questions];
    newQs[index].text = value;
    setQuestions(newQs);
  };

  const handleOptionChange = (qIndex, oIndex, value) => {
    const newQs = [...questions];
    newQs[qIndex].options[oIndex] = value;
    setQuestions(newQs);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    let parsedQuestions = [];
    
    if (inputMode === 'json') {
      try {
        parsedQuestions = JSON.parse(jsonInput);
        if (!Array.isArray(parsedQuestions)) {
          throw new Error('Dữ liệu JSON phải là một mảng (Array).');
        }
        parsedQuestions.forEach((q, idx) => {
          if (!q.text || !q.options || !Array.isArray(q.options) || q.options.length !== 4) {
            throw new Error(`Câu hỏi số ${idx + 1} không hợp lệ. Phải có 'text' và 'options' (mảng 4 phần tử).`);
          }
        });
      } catch (err) {
        setError('Lỗi phân tích JSON: ' + err.message);
        return;
      }
    } else {
      // Manual Mode validation
      for (let i = 0; i < questions.length; i++) {
        const q = questions[i];
        if (!q.text.trim()) {
          setError(`Câu hỏi ${i + 1} không được để trống nội dung.`);
          return;
        }
        for (let j = 0; j < 4; j++) {
          if (!q.options[j].trim()) {
            setError(`Câu hỏi ${i + 1}: Lựa chọn ${['A', 'B', 'C', 'D'][j]} không được để trống.`);
            return;
          }
        }
      }
      parsedQuestions = questions;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/tests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, questions: parsedQuestions })
      });
      const data = await res.json();
      
      if (data.success) {
        router.push('/');
      } else {
        setError(data.error);
      }
    } catch (err) {
      setError('Lỗi kết nối máy chủ.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="container">
      <header className="header">
        <h1>Tạo Đề TOEIC Mới</h1>
        <Link href="/" className="btn-secondary">Quay Lại</Link>
      </header>

      <section className="glass-card" style={{ maxWidth: '800px', margin: '0 auto' }}>
        <form onSubmit={handleSubmit}>
          {error && <div style={{ color: 'var(--incorrect)', marginBottom: '1rem', padding: '1rem', background: 'rgba(239,68,68,0.1)', borderRadius: '8px' }}>{error}</div>}
          
          <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>Tên Đề Thi</label>
          <input 
            type="text" 
            placeholder="VD: TOEIC ETS 2023 - Test 1 - Part 5" 
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />

          <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem', marginBottom: '1.5rem' }}>
            <button 
              type="button"
              className={inputMode === 'manual' ? 'btn-primary' : 'btn-secondary'} 
              onClick={() => setInputMode('manual')}
              style={{ flex: 1 }}
            >
              Tạo Thủ Công Từng Câu
            </button>
            <button 
              type="button"
              className={inputMode === 'json' ? 'btn-primary' : 'btn-secondary'} 
              onClick={() => setInputMode('json')}
              style={{ flex: 1 }}
            >
              Nhập Hàng Loạt Bằng JSON
            </button>
          </div>

          {inputMode === 'json' ? (
            <div>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
                Định dạng JSON yêu cầu: <br/>
                {`[ { "text": "Câu hỏi...", "options": ["A", "B", "C", "D"] } ]`}
              </p>
              <textarea 
                rows={12}
                placeholder="Dán JSON vào đây..."
                value={jsonInput}
                onChange={(e) => setJsonInput(e.target.value)}
                required={inputMode === 'json'}
                style={{ fontFamily: 'monospace' }}
              ></textarea>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              {questions.map((q, qIndex) => (
                <div key={qIndex} style={{ padding: '1.5rem', border: '1px solid var(--border)', borderRadius: '8px', background: 'rgba(0,0,0,0.2)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                    <h3 style={{ margin: 0, color: 'var(--accent)' }}>Câu hỏi {qIndex + 1}</h3>
                    {questions.length > 1 && (
                      <button type="button" onClick={() => handleRemoveQuestion(qIndex)} style={{ background: 'transparent', border: 'none', color: 'var(--incorrect)', fontWeight: 'bold' }}>Xóa câu này</button>
                    )}
                  </div>
                  
                  <textarea 
                    rows={2} 
                    placeholder="Nhập nội dung câu hỏi điền từ..." 
                    value={q.text}
                    onChange={(e) => handleQuestionTextChange(qIndex, e.target.value)}
                    required={inputMode === 'manual'}
                    style={{ marginBottom: '1rem' }}
                  />

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                    {['A', 'B', 'C', 'D'].map((label, oIndex) => (
                      <div key={oIndex} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <span style={{ fontWeight: 'bold', width: '20px' }}>{label}:</span>
                        <input 
                          type="text" 
                          placeholder={`Lựa chọn ${label}`}
                          value={q.options[oIndex]}
                          onChange={(e) => handleOptionChange(qIndex, oIndex, e.target.value)}
                          required={inputMode === 'manual'}
                          style={{ margin: 0 }}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              ))}
              
              <button type="button" className="btn-secondary" onClick={handleAddQuestion} style={{ borderStyle: 'dashed' }}>
                + Thêm Câu Hỏi Mới
              </button>
            </div>
          )}

          <button type="submit" className="btn-primary" disabled={loading} style={{ width: '100%', marginTop: '2rem' }}>
            {loading ? 'Đang lưu...' : 'Lưu Đề Thi'}
          </button>
        </form>
      </section>
    </main>
  );
}
