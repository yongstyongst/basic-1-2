import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';

import { useNotes } from '../hooks/useNotes';

import Loading from '../components/Loading';
import ErrorState from '../components/ErrorState';
import EmptyState from '../components/EmptyState';
import NoteCard from '../components/NoteCard';

function NotesPage() {
  const { notes, loading, error, refetch } = useNotes();

  // 검색/복습 필터는 목록 화면 전용 state로 둔다.
  // 입력/선택 이벤트 → setter 호출 → useMemo 결과 계산 → NoteCard 목록 재렌더링.
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');

  const filteredNotes = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return notes.filter((note) => {
      const matchesSearch =
        note.title.toLowerCase().includes(keyword) ||
        note.subject.toLowerCase().includes(keyword);

      const matchesFilter =
        filter === 'all' ||
        (filter === 'reviewed' && note.is_reviewed) ||
        (filter === 'pending' && !note.is_reviewed);

      return matchesSearch && matchesFilter;
    });
  }, [notes, search, filter]);

  return (
    <section>
      <h2>오답노트 목록</h2>

      <Link to="/notes/new">새 오답 등록</Link>

      <div className="note-filters">
        <input
          type="search"
          placeholder="제목 또는 과목 검색"
          aria-label="오답 검색"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />

        <select
          aria-label="복습 상태"
          value={filter}
          onChange={(event) => setFilter(event.target.value)}
        >
          <option value="all">전체</option>
          <option value="pending">복습 필요</option>
          <option value="reviewed">복습 완료</option>
        </select>
      </div>

      {/* 조회 로딩 → 오류 → 전체/검색 결과 없음 → 성공 목록 순으로 조건부 렌더링한다. */}
      {loading ? (
        <Loading message="오답노트를 불러오는 중입니다." />
      ) : error ? (
        <ErrorState message={error} onRetry={refetch} />
      ) : notes.length === 0 ? (
        <EmptyState message="아직 등록된 오답이 없습니다.">
          <Link to="/notes/new">첫 오답 등록하기</Link>
        </EmptyState>
      ) : filteredNotes.length === 0 ? (
        <EmptyState message="검색 조건에 맞는 오답이 없습니다.">
          <button onClick={() => {
            setSearch('');
            setFilter('all');
          }}>
            검색 조건 초기화
          </button>
        </EmptyState>
      ) : (
        <>
          <p>총 {filteredNotes.length}개의 오답</p>

          <div className="notes-list">
            {filteredNotes.map((note) => (
              <NoteCard key={note.id} note={note} />
            ))}
          </div>
        </>
      )}
    </section>
  );
}

export default NotesPage;