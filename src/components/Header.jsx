import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { supabase } from '../lib/supabase';

function Header({ title }) {
  const { user, loading } = useAuth();
  const [error, setError] = useState('');
  const [signingOut, setSigningOut] = useState(false);

  async function handleLogout() {
    setError('');
    setSigningOut(true);

    try {
      const { error } = await supabase.auth.signOut();

      if (error) {
        throw error;
      }
    } catch {
      setError('로그아웃에 실패했습니다.');
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <header className="header">
      <h1>{title}</h1>

      <nav aria-label="주 메뉴">
        <NavLink to="/" end>홈</NavLink>
        <NavLink to="/notes" end>오답노트</NavLink>
        <NavLink to="/notes/new">오답 등록</NavLink>
        <NavLink to="/about">서비스 소개</NavLink>

        {!loading && (
          user ? (
            <button onClick={handleLogout} disabled={signingOut}>
              {signingOut ? '로그아웃 중...' : '로그아웃'}
            </button>
          ) : (
            <NavLink to="/login">로그인</NavLink>
          )
        )}
      </nav>

      {error && <p role="alert">{error}</p>}
    </header>
  );
}

export default Header;