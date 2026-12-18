import { Link } from 'react-router-dom';

function NoteCard({ note }) {
  return (
    <article className="note-card">
      <p>{note.subject}</p>

      <h3>{note.title}</h3>

      <p>
        {note.is_reviewed ? '복습 완료' : '복습 필요'}
      </p>

      <Link to={`/notes/${note.id}`}>
        상세 보기
      </Link>
    </article>
  );
}

export default NoteCard;
