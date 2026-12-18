import { useParams } from 'react-router-dom';

function NoteEditPage() {
  const { id } = useParams();

  return (
    <section>
      <h2>오답 수정</h2>
      <p>수정할 오답 ID: {id}</p>
    </section>
  );
}

export default NoteEditPage;