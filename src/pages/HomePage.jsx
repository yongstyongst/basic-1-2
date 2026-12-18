import { Link } from 'react-router-dom';

function HomePage() {
  return (
    <section>
      <h2>간호용용 오답노트</h2>
      <p>간호사 국가고시 합격을 위한 학습 공간입니다.</p>

      <Link to="/notes">오답노트 시작하기</Link>
    </section>
  );
}

export default HomePage;