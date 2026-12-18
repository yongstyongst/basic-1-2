import { Link } from 'react-router-dom';

function NotesPage() {
  return (
    <section>
      <h2>오답노트 목록</h2>
      <p>등록된 오답을 확인하는 페이지입니다.</p>

      <Link to="/notes/demo">상세 페이지 테스트</Link>
    </section>
  );
}

export default NotesPage;