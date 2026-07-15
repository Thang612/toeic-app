'use client';

import { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function EditTest({ params }) {
  const resolvedParams = use(params);
  const testId = resolvedParams.id;
  const router = useRouter();

  const [title, setTitle] = useState('');
  const [questions, setQuestions] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    async function fetchTest() {
      try {
        const res = await fetch(`/api/tests/${testId}`);
        const data = await res.json();
        if (data.success) {
          setTitle(data.data.title);
          setQuestions(data.data.questions);
        } else {
          setError('Không thể tải đề thi: ' + data.error);
        }
      } catch (err) {
        setError('Lỗi kết nối máy chủ khi lấy dữ liệu đề.');
      } finally {
        setFetching(false);
      }
    }
    fetchTest();
  }, [testId]);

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
    
    // Validation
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

    setLoading(true);
    try {
      const res = await fetch(`/api/tests/${testId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, questions })
      });
      const data = await res.json();
      
      if (data.success) {
        alert('Cập nhật đề thi thành công!');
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

  if (fetching) return <main className="container"><p>Đang tải dữ liệu đề thi...</p></main>;

  return (
    <main className="container">
      <header className="header">
        <h1>Sửa Đề TOEIC</h1>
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
            style={{ marginBottom: '2rem' }}
          />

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
                  required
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
                        required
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

          <button type="submit" className="btn-primary" disabled={loading} style={{ width: '100%', marginTop: '2rem', background: 'var(--correct)' }}>
            {loading ? 'Đang lưu...' : 'Lưu Thay Đổi'}
          </button>
        </form>
      </section>
    </main>
  );
}
