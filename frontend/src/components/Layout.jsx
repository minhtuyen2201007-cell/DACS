import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import Navbar from './Navbar.jsx';
import Sidebar from './Sidebar.jsx';

export function PublicLayout() {
  return (
    <>
      <Navbar />
      <main className="main-content no-sidebar">
        <Outlet />
      </main>
    </>
  );
}

export function ProtectedLayout({ roles }) {
  const { isAuthenticated, loading, role } = useAuth();

  if (loading) return <div className="main-content">Đang tải...</div>;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(role)) return <Navigate to="/" replace />;

  return (
    <div className="app-layout">
      <Sidebar />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        <Navbar />
        <main className="main-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
