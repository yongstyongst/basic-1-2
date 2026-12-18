import { Link } from 'react-router-dom';

import { useNotes } from '../hooks/useNotes';

import StatCard from './StatCard';
import NoteCard from './NoteCard';
import Loading from './Loading';
import ErrorState from './ErrorState';
import EmptyState from './EmptyState';

function StudyDashboard() {
  const {
    notes,
    loading,
    error,
    refetch
  } = useNotes();

  if (loading) {
    return <Loading message="학습 현황을 불러오는 중입니다." />;
  }

  if (error) {
    return <ErrorState message={error} onRetry={refetch} />;
  }

  const total = notes.length;

  const reviewed = notes.filter(
    (note) => note.is_reviewed
  ).length;

  const pending = total - reviewed;

  const progress = total > 0
    ? Math.round((reviewed / total) * 100)
    : 0;

  return (
    <section className="dashboard">

      <div className="stats-grid">
        <StatCard
          label="전체 오답"
          value={total}
          theme="blue"
        />

        <StatCard
          label="복습 필요"
          value={pending}
          theme="orange"
        />

        <StatCard
          label="복습 완료"
          value={reviewed}
          theme="green"
        />
      </div>

      <div className="progress-card">
        <h3>복습 진행률</h3>

        <strong>{progress}%</strong>

        <progress
          value={progress}
          max="100"
          aria-label="복습 진행률"
        />

        <p>{total}개 중 {reviewed}개 복습 완료</p>
      </div>

      <div className="section-heading">
        <h3>최근 오답노트</h3>

        <Link to="/notes">전체 보기</Link>
      </div>

      {total === 0 ? (
        <EmptyState message="첫 번째 오답을 등록해 보세요.">
          <Link to="/notes/new">오답 등록</Link>
        </EmptyState>
      ) : (
        <div className="notes-list">
          {notes.slice(0, 3).map((note) => (
            <NoteCard key={note.id} note={note} />
          ))}
        </div>
      )}

    </section>
  );
}

export default StudyDashboard;