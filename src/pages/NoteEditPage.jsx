import {
  useParams,
  useNavigate,
  Link
} from 'react-router-dom';

import { useNoteDetail } from '../hooks/useNoteDetail';
import { useAuth } from '../hooks/useAuth';
import { supabase } from '../lib/supabase';

import NoteForm from '../components/NoteForm';
import Loading from '../components/Loading';
import ErrorState from '../components/ErrorState';
import EmptyState from '../components/EmptyState';

function NoteEditPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const {
    note,
    loading,
    error,
    refetch
  } = useNoteDetail(id);

  async function handleUpdate(values) {
    const { data, error } = await supabase
      .from('notes')
      .update({
        ...values,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .eq('user_id', user.id)
      .select('id')
      .maybeSingle();

    if (error) throw error;
    if (!data) throw new Error('수정할 데이터가 없습니다.');

    navigate(`/notes/${id}`, { replace: true });
  }

  if (loading) {
    return <Loading message="오답 정보를 불러오는 중입니다." />;
  }

  if (error) {
    return <ErrorState message={error} onRetry={refetch} />;
  }

  if (!note) {
    return (
      <EmptyState message="수정할 오답이 없습니다.">
        <Link to="/notes">목록으로 돌아가기</Link>
      </EmptyState>
    );
  }

  return (
    <section>
      <h2>오답 수정</h2>

      <NoteForm
        key={note.id}
        initialValues={{
          subject: note.subject,
          title: note.title,
          question: note.question,
          my_answer: note.my_answer,
          correct_answer: note.correct_answer,
          explanation: note.explanation,
          is_reviewed: note.is_reviewed
        }}
        onSubmit={handleUpdate}
        submitLabel="수정 저장"
      />
    </section>
  );
}

export default NoteEditPage;