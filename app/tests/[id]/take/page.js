'use client';

import { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

// Hàm xáo trộn mảng (Fisher-Yates)
function shuffleArray(array) {
  const newArr = [...array];
  for (let i = newArr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArr[i], newArr[j]] = [newArr[j], newArr[i]];
  }
  return newArr;
}

export default function TakeTest({ params }) {
  const resolvedParams = use(params);
  const testId = resolvedParams.id;
  const router = useRouter();

  const [test, setTest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentQIndex, setCurrentQIndex] = useState(0);
  
  // Lưu trữ dữ liệu answers: { [questionId]: { selectedOption, shuffledOptions } }
  const [answers, setAnswers] = useState({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    async function fetchTest() {
      try {
        const res = await fetch(`/api/tests/${testId}`);
        const data = await res.json();
        if (data.success) {
          setTest(data.data);
          
          // Khởi tạo shuffledOptions cho từng câu hỏi
          const initialAnswers = {};
          data.data.questions.forEach(q => {
            initialAnswers[q._id] = {
              selectedOption: null,
              shuffledOptions: shuffleArray(q.options)
            };
          });
          setAnswers(initialAnswers);
        }
      } catch (error) {
        console.error('Error fetching test:', error);
      } finally {
        setLoading(false);
      }
    }
    fetchTest();
  }, [testId]);

  const handleSelectOption = (questionId, option) => {
    setAnswers(prev => ({
      ...prev,
      [questionId]: {
        ...prev[questionId],
        selectedOption: option
      }
    }));
  };

  const handleSubmit = async () => {
    if (!confirm('Bạn có chắc chắn muốn nộp bài?')) return;
    setSubmitting(true);
    
    // Chuẩn bị payload
    const payloadAnswers = Object.keys(answers).map(qId => ({
      questionId: qId,
      selectedOption: answers[qId].selectedOption,
      shuffledOptions: answers[qId].shuffledOptions
    }));

    try {
      const res = await fetch('/api/attempts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ testId, answers: payloadAnswers })
      });
      const data = await res.json();
      if (data.success) {
        router.push(`/attempts/${data.data._id}/review`);
      }
    } catch (error) {
      console.error('Lỗi khi nộp bài:', error);
      setSubmitting(false);
    }
  };

  if (loading) return <main className="container"><p>Đang tải...</p></main>;
  if (!test) return <main className="container"><p>Không tìm thấy đề thi.</p></main>;

  const currentQ = test.questions[currentQIndex];
  const currentAnswer = answers[currentQ._id];

  return (
    <main className="container" style={{ display: 'flex', gap: '2rem', alignItems: 'flex-start' }}>
      
      {/* Cột trái: Điều hướng */}
      <aside className="glass-card" style={{ width: '250px', flexShrink: 0 }}>
        <h3 style={{ marginBottom: '1rem', textAlign: 'center' }}>{test.title}</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '0.5rem' }}>
          {test.questions.map((q, idx) => {
            const isAnswered = answers[q._id]?.selectedOption !== null;
            const isCurrent = idx === currentQIndex;
            return (
              <button
                key={q._id}
                onClick={() => setCurrentQIndex(idx)}
                style={{
                  padding: '0.5rem',
                  borderRadius: '4px',
                  border: isCurrent ? '2px solid var(--accent)' : '1px solid var(--border)',
                  background: isAnswered ? 'rgba(59, 130, 246, 0.2)' : 'transparent',
                  color: 'var(--text-main)',
                  fontWeight: isCurrent ? 'bold' : 'normal'
                }}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>
        <button 
          className="btn-primary" 
          onClick={handleSubmit} 
          disabled={submitting}
          style={{ width: '100%', marginTop: '2rem', background: 'var(--correct)' }}
        >
          {submitting ? 'Đang Nộp...' : 'Nộp Bài'}
        </button>
      </aside>

      {/* Cột phải: Nội dung câu hỏi */}
      <section style={{ flex: 1 }}>
        <div className="glass-card" style={{ minHeight: '400px', display: 'flex', flexDirection: 'column' }}>
          <div style={{ marginBottom: '2rem', fontSize: '1.2rem', display: 'flex', gap: '1rem' }}>
            <span style={{ fontWeight: 'bold', color: 'var(--accent)' }}>Câu {currentQIndex + 1}:</span>
            <span>{currentQ.text}</span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1rem', marginTop: 'auto' }}>
            {currentAnswer?.shuffledOptions.map((opt, idx) => {
              const isSelected = currentAnswer.selectedOption === opt;
              const labels = ['A', 'B', 'C', 'D'];
              return (
                <button
                  key={idx}
                  onClick={() => handleSelectOption(currentQ._id, opt)}
                  style={{
                    padding: '1.25rem',
                    textAlign: 'left',
                    borderRadius: '8px',
                    border: `1px solid ${isSelected ? 'var(--accent)' : 'var(--border)'}`,
                    background: isSelected ? 'rgba(59, 130, 246, 0.1)' : 'rgba(15, 23, 42, 0.4)',
                    color: 'var(--text-main)',
                    fontSize: '1.1rem',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '1rem',
                    transition: 'all 0.2s'
                  }}
                  onMouseOver={(e) => { if(!isSelected) e.currentTarget.style.borderColor = 'var(--text-muted)' }}
                  onMouseOut={(e) => { if(!isSelected) e.currentTarget.style.borderColor = 'var(--border)' }}
                >
                  <span style={{ 
                    display: 'inline-flex', justifyContent: 'center', alignItems: 'center', 
                    width: '32px', height: '32px', borderRadius: '50%', 
                    background: isSelected ? 'var(--accent)' : 'rgba(255,255,255,0.1)',
                    fontWeight: 'bold'
                  }}>
                    {labels[idx]}
                  </span>
                  {opt}
                </button>
              );
            })}
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '1.5rem' }}>
          <button 
            className="btn-secondary" 
            onClick={() => setCurrentQIndex(prev => Math.max(0, prev - 1))}
            disabled={currentQIndex === 0}
            style={{ opacity: currentQIndex === 0 ? 0.5 : 1 }}
          >
            &larr; Câu Trước
          </button>
          <button 
            className="btn-secondary" 
            onClick={() => setCurrentQIndex(prev => Math.min(test.questions.length - 1, prev + 1))}
            disabled={currentQIndex === test.questions.length - 1}
            style={{ opacity: currentQIndex === test.questions.length - 1 ? 0.5 : 1 }}
          >
            Câu Tiếp &rarr;
          </button>
        </div>
      </section>

    </main>
  );
}
