import { Outlet } from 'react-router-dom';
import Header from '../components/Header';

function MainLayout() {
  return (
    <>
      <Header title="NurseYong Note" />

      <main className="container">
        <Outlet />
      </main>

      <footer>
        2026 NurseYong Note
      </footer>
    </>
  );
}

export default MainLayout;