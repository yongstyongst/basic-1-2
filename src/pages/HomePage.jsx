import { Link } from 'react-router-dom';

import { useAuth } from '../hooks/useAuth';
import StudyDashboard from '../components/StudyDashboard';
import Loading from '../components/Loading';

function HomePage() {
  const { user, loading } = useAuth();

  if (loading) {
    return <Loading />;
  }

  return (
    <section>
      <div className="hero">
        <h2>간호용용 오답노트</h2>

        <p>
          간호사 국가고시 합격을 위한 나만의 학습 공간
        </p>

        <Link
          className="btn btn-primary"
          to={user ? '/notes/new' : '/login'}
        >
          {user ? '새 오답 등록' : '로그인하고 시작하기'}
        </Link>
      </div>

      {user && <StudyDashboard />}
    </section>
  );
}

export default HomePage;