import { NavLink } from 'react-router-dom';

function Header({ title }) {
  return (
    <header className="header">
      <h1>{title}</h1>

      <nav aria-label="주 메뉴">
        <NavLink to="/" end>홈</NavLink>
        <NavLink to="/notes" end>오답노트</NavLink>
        <NavLink to="/notes/new">오답 등록</NavLink>
        <NavLink to="/about">서비스 소개</NavLink>
      </nav>
    </header>
  );
}

export default Header;