'use client';

import { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function ReviewAttempt({ params }) {
  const resolvedParams = use(params);
  const attemptId = resolvedParams.id;
  const router = useRouter();

  const [attempt, setAttempt] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  
  // Local state để người dùng thao tác tự chấm điểm
  const [answersState, setAnswersState] = useState([]);

  useEffect(() => {
    async function fetchAttempt() {
      try {
        const res = await fetch(`/api/attempts/${attemptId}`);
        const data = await res.json();
        if (data.success) {
          setAttempt(data.data);
          setAnswersState(data.data.answers);
        }
      } catch (error) {
        console.error('Error fetching attempt:', error);
      } finally {
        setLoading(false);
      }
    }
    fetchAttempt();
  }, [attemptId]);

  const handleMark = (answerId, isCorrect) => {
    setAnswersState(prev => prev.map(ans => 
      ans._id === answerId ? { ...ans, isCorrect } : ans
    ));
  };

  const handleNoteChange = (answerId, note) => {
    setAnswersState(prev => prev.map(ans => 
      ans._id === answerId ? { ...ans, note } : ans
    ));
  };

  const handleSave = async () => {
    setSaving(true);
    // Tính tổng số câu đúng
    const totalCorrect = answersState.filter(a => a.isCorrect === true).length;

    try {
      const res = await fetch(`/api/attempts/${attemptId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          status: 'reviewing', 
          totalCorrect, 
          answers: answersState 
        })
      });
      const data = await res.json();
      if (data.success) {
        alert('Đã lưu kết quả chấm điểm!');
        router.push('/');
      }
    } catch (error) {
      console.error('Lỗi khi lưu:', error);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <main className="container"><p>Đang tải...</p></main>;
  if (!attempt) return <main className="container"><p>Không tìm thấy bài làm.</p></main>;

  const test = attempt.testId;

  return (
    <main className="container">
      <header className="header">
        <div>
          <h1>Tự Chấm Điểm: {test.title}</h1>
          <p style={{ color: 'var(--text-muted)', marginTop: '0.5rem' }}>
            Tổng số câu bạn tự chấm đúng: <strong style={{ color: 'var(--correct)' }}>
              {answersState.filter(a => a.isCorrect === true).length} / {test.questions.length}
            </strong>
          </p>
        </div>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <Link href="/" className="btn-secondary">Quay Lại</Link>
          <button className="btn-primary" onClick={handleSave} disabled={saving}>
            {saving ? 'Đang lưu...' : 'Lưu Kết Quả'}
          </button>
        </div>
      </header>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
        {test.questions.map((q, idx) => {
          // Tìm câu trả lời tương ứng
          const ansState = answersState.find(a => a.questionId === q._id);
          if (!ansState) return null;

          return (
            <section key={q._id} className="glass-card" style={{ 
              borderLeft: ansState.isCorrect === true ? '4px solid var(--correct)' : ansState.isCorrect === false ? '4px solid var(--incorrect)' : '4px solid transparent'
            }}>
              <div style={{ marginBottom: '1.5rem', fontSize: '1.1rem', display: 'flex', gap: '1rem' }}>
                <span style={{ fontWeight: 'bold', color: 'var(--accent)' }}>Câu {idx + 1}:</span>
                <span>{q.text}</span>
              </div>
              
              <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '0.75rem', marginBottom: '1.5rem' }}>
                {ansState.shuffledOptions.map((opt, oIdx) => {
                  const isSelected = ansState.selectedOption === opt;
                  const labels = ['A', 'B', 'C', 'D'];
                  return (
                    <div
                      key={oIdx}
                      style={{
                        padding: '1rem',
                        borderRadius: '6px',
                        border: isSelected ? '1px solid var(--accent)' : '1px solid var(--border)',
                        background: isSelected ? 'rgba(59, 130, 246, 0.15)' : 'rgba(15, 23, 42, 0.3)',
                        color: 'var(--text-main)',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '1rem'
                      }}
                    >
                      <span style={{ fontWeight: 'bold', width: '20px' }}>{labels[oIdx]}</span>
                      <span>{opt}</span>
                      {isSelected && <span style={{ marginLeft: 'auto', fontSize: '0.8rem', color: 'var(--accent)' }}>(Bạn đã chọn)</span>}
                    </div>
                  );
                })}
              </div>

              <div style={{ display: 'flex', gap: '2rem', alignItems: 'flex-start', background: 'rgba(0,0,0,0.2)', padding: '1.5rem', borderRadius: '8px' }}>
                {/* Khu vực tự chấm */}
                <div style={{ flexShrink: 0 }}>
                  <p style={{ fontWeight: 'bold', marginBottom: '1rem' }}>Tự Chấm Điểm:</p>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button 
                      onClick={() => handleMark(ansState._id, true)}
                      style={{
                        padding: '0.5rem 1rem', borderRadius: '4px', border: 'none', fontWeight: 'bold',
                        background: ansState.isCorrect === true ? 'var(--correct)' : 'rgba(34, 197, 94, 0.2)',
                        color: ansState.isCorrect === true ? '#fff' : 'var(--correct)'
                      }}
                    >
                      ✓ Đúng
                    </button>
                    <button 
                      onClick={() => handleMark(ansState._id, false)}
                      style={{
                        padding: '0.5rem 1rem', borderRadius: '4px', border: 'none', fontWeight: 'bold',
                        background: ansState.isCorrect === false ? 'var(--incorrect)' : 'rgba(239, 68, 68, 0.2)',
                        color: ansState.isCorrect === false ? '#fff' : 'var(--incorrect)'
                      }}
                    >
                      ✗ Sai
                    </button>
                  </div>
                </div>

                {/* Khu vực Note */}
                <div style={{ flexGrow: 1 }}>
                  <p style={{ fontWeight: 'bold', marginBottom: '1rem' }}>Ghi chú / Giải thích:</p>
                  <textarea 
                    rows={3} 
                    placeholder="Nhập ghi chú cho câu này..."
                    value={ansState.note}
                    onChange={(e) => handleNoteChange(ansState._id, e.target.value)}
                    style={{ margin: 0 }}
                  ></textarea>
                </div>
              </div>

            </section>
          );
        })}
      </div>
    </main>
  );
}
