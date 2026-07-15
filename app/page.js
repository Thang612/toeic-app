'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import '@/app/globals.css'; // Đảm bảo css load

export default function Home() {
  const [tests, setTests] = useState([]);
  const [attempts, setAttempts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const [testsRes, attemptsRes] = await Promise.all([
          fetch('/api/tests'),
          fetch('/api/attempts')
        ]);
        const testsData = await testsRes.json();
        const attemptsData = await attemptsRes.json();
        
        if (testsData.success) setTests(testsData.data);
        if (attemptsData.success) setAttempts(attemptsData.data);
      } catch (error) {
        console.error('Lỗi khi tải dữ liệu', error);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  const handleDeleteTest = async (testId) => {
    if (!confirm('Bạn có chắc chắn muốn xóa đề này? Lịch sử làm bài của đề này cũng sẽ bị lỗi hiển thị.')) return;
    
    try {
      const res = await fetch(`/api/tests/${testId}`, {
        method: 'DELETE'
      });
      const data = await res.json();
      if (data.success) {
        // Cập nhật lại state để xóa khỏi màn hình
        setTests(tests.filter(t => t._id !== testId));
      } else {
        alert('Lỗi xóa đề: ' + data.error);
      }
    } catch (err) {
      alert('Lỗi kết nối khi xóa đề.');
    }
  };

  return (
    <main className="container">
      <header className="header">
        <h1>TOEIC Part 5 Prep</h1>
        <Link href="/tests/create" className="btn-primary">+ Tạo Đề Mới</Link>
      </header>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
        
        <section className="glass-card">
          <h2 style={{ marginBottom: '1.5rem', color: 'var(--accent)' }}>Danh Sách Đề</h2>
          {loading ? (
            <p>Đang tải...</p>
          ) : tests.length === 0 ? (
            <p style={{ color: 'var(--text-muted)' }}>Chưa có đề nào. Hãy tạo một đề mới!</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {tests.map(test => (
                <div key={test._id} style={{ padding: '1rem', border: '1px solid var(--border)', borderRadius: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <h3>{test.title}</h3>
                    <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>{test.questions.length} câu hỏi</p>
                  </div>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button onClick={() => handleDeleteTest(test._id)} className="btn-secondary" style={{ padding: '0.5rem 1rem', fontSize: '0.875rem', color: 'var(--incorrect)', borderColor: 'var(--incorrect)' }}>Xóa</button>
                    <Link href={`/tests/${test._id}/edit`} className="btn-secondary" style={{ padding: '0.5rem 1rem', fontSize: '0.875rem' }}>Sửa</Link>
                    <Link href={`/tests/${test._id}/take`} className="btn-primary" style={{ padding: '0.5rem 1rem', fontSize: '0.875rem' }}>Làm Bài</Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="glass-card">
          <h2 style={{ marginBottom: '1.5rem', color: 'var(--accent)' }}>Lịch Sử Làm Bài</h2>
          {loading ? (
            <p>Đang tải...</p>
          ) : attempts.length === 0 ? (
            <p style={{ color: 'var(--text-muted)' }}>Chưa có lịch sử làm bài.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {attempts.map(attempt => (
                <div key={attempt._id} style={{ padding: '1rem', border: '1px solid var(--border)', borderRadius: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <h3 style={{ fontSize: '1.1rem' }}>{attempt.testId?.title || 'Đề đã xóa'}</h3>
                    <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                      Ngày làm: {new Date(attempt.createdAt).toLocaleDateString('vi-VN')}
                    </p>
                    {attempt.status === 'reviewing' ? (
                      <p style={{ color: 'var(--accent)', fontSize: '0.875rem', marginTop: '0.5rem' }}>Đã sửa bài (Tự chấm: {attempt.totalCorrect}/{attempt.answers.length})</p>
                    ) : (
                      <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginTop: '0.5rem' }}>Chưa sửa bài</p>
                    )}
                  </div>
                  <Link href={`/attempts/${attempt._id}/review`} className="btn-secondary" style={{ padding: '0.5rem 1rem', fontSize: '0.875rem' }}>
                    {attempt.status === 'reviewing' ? 'Xem Lại' : 'Sửa Bài'}
                  </Link>
                </div>
              ))}
            </div>
          )}
        </section>

      </div>
    </main>
  );
}
