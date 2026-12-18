import { useNavigate } from 'react-router-dom';

import NoteForm from '../components/NoteForm';
import { supabase } from '../lib/supabase';

function NoteCreatePage() {
  const navigate = useNavigate();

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