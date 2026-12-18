import { useParams, Link } from 'react-router-dom';

function NoteDetailPage() {
  const { id } = useParams();

  return (
    <section>
      <h2>오답 상세</h2>
      <p>오답 ID: {id}</p>

      <Link to={`/notes/${id}/edit`}>수정하기</Link>
    </section>
  );
}

export default NoteDetailPage;