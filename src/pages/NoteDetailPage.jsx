import { useState } from 'react';
import {
  useParams,
  useNavigate,
  Link
} from 'react-router-dom';

import { useNoteDetail } from '../hooks/useNoteDetail';
import { useAuth } from '../hooks/useAuth';
import { supabase } from '../lib/supabase';

import Loading from '../components/Loading';
import ErrorState from '../components/ErrorState';
import EmptyState from '../components/EmptyState';
import Button from '../components/Button';

function NoteDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const {
    note,
    loading,
    error,
    refetch
  } = useNoteDetail(id);

  // 삭제 버튼 클릭 시 confirmDelete가 변경되어 확인 UI가 조건부 렌더링된다.
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  async function handleDelete() {
    setDeleting(true);
    setDeleteError('');

    try {
      const { data, error } = await supabase
        .from('notes')
        .delete()
        .eq('id', id)
        .eq('user_id', user.id)
        .select('id')
        .maybeSingle();

      if (error) throw error;
      if (!data) throw new Error('삭제할 데이터가 없습니다.');

      navigate('/notes', { replace: true });
    } catch {
      setDeleteError('삭제에 실패했습니다. 다시 시도해 주세요.');
    } finally {
      setDeleting(false);
    }
  }

  // 조회 상태의 우선순위: 로딩 → 오류(재시도) → 데이터 없음 → 상세 내용 렌더링.
  if (loading) {
    return <Loading message="오답을 불러오는 중입니다." />;
  }

  if (error) {
    return <ErrorState message={error} onRetry={refetch} />;
  }

  if (!note) {
    return (
      <EmptyState message="해당 오답을 찾을 수 없습니다.">
        <Link to="/notes">목록으로 돌아가기</Link>
      </EmptyState>
    );
  }

  return (
    <section className="note-detail">

      <p>{note.subject}</p>

      <h2>{note.title}</h2>

      <p>
        {note.is_reviewed ? '복습 완료' : '복습 필요'}
      </p>

      <hr />

      <h3>문제 내용</h3>
      <p>{note.question}</p>

      <h3>내가 선택한 답</h3>
      <p>{note.my_answer || '입력되지 않음'}</p>

      <h3>정답</h3>
      <p>{note.correct_answer}</p>

      <h3>해설 및 학습 내용</h3>
      <p>{note.explanation || '입력되지 않음'}</p>

      <hr />

      <div className="note-actions">
        <Link to="/notes">목록으로</Link>

        <Link to={`/notes/${id}/edit`}>
          수정하기
        </Link>

        <Button
          variant="danger"
          onClick={() => setConfirmDelete(true)}
          disabled={deleting}
        >
          삭제하기
        </Button>
      </div>

      {confirmDelete && (
        <div className="delete-confirm">
          <p>정말 이 오답을 삭제하시겠습니까?</p>

          <Button
            variant="secondary"
            onClick={() => setConfirmDelete(false)}
            disabled={deleting}
          >
            취소
          </Button>

          <Button
            variant="danger"
            onClick={handleDelete}
            disabled={deleting}
          >
            {deleting ? '삭제 중...' : '삭제 확인'}
          </Button>
        </div>
      )}

      {deleteError && (
        <p className="field-error" role="alert">
          {deleteError}
        </p>
      )}

    </section>
  );
}

export default NoteDetailPage;