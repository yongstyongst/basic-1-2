import { useNavigate } from 'react-router-dom';

import NoteForm from '../components/NoteForm';
import { supabase } from '../lib/supabase';

function NoteCreatePage() {
  const navigate = useNavigate();

  // 기능 흐름: /notes/new → NoteForm → 입력 state/검증 → onSubmit → insert.
  // 성공 시 /notes로 이동해 useNotes가 조회하고 NoteCard 목록을 다시 렌더링한다.
  // insert 실패는 throw하여 NoteForm의 submitError로 전달한다.
  async function handleCreate(values) {
    const { error } = await supabase
      .from('notes')
      .insert(values);

    if (error) {
      throw error;
    }

    navigate('/notes');
  }

  return (
    <section>
      <h2>새 오답 등록</h2>

      <NoteForm
        onSubmit={handleCreate}
        submitLabel="오답 저장"
      />
    </section>
  );
}

export default NoteCreatePage;