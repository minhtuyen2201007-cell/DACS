import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import Button from './Button.jsx';
import './Navbar.css';

export default function Navbar() {
  const { user, logout, isAuthenticated } = useAuth();

  return (
    <header className="navbar">
      <Link to="/" className="navbar-brand">
        🏠 BĐS Platform
      </Link>
      <nav className="navbar-links">
        <Link to="/">Trang chủ</Link>
        <Link to="/search">Tìm kiếm</Link>
        {isAuthenticated && user?.role === 'seller' && (
          <>
            <Link to="/seller/post">Đăng tin</Link>
            <Link to="/seller/listings">Tin của tôi</Link>
          </>
        )}
        {isAuthenticated && user?.role === 'admin' && (
          <>
            <Link to="/admin">Dashboard</Link>
            <Link to="/admin/contracts">Hợp đồng</Link>
          </>
        )}
      </nav>
      <div className="navbar-user">
        {isAuthenticated ? (
          <>
            <span className="user-name">{user.name} ({user.role})</span>
            <Button variant="outline" className="btn-sm" onClick={logout}>
              Đăng xuất
            </Button>
          </>
        ) : (
          <>
            <Link to="/login"><Button variant="secondary" className="btn-sm">Đăng nhập</Button></Link>
            <Link to="/register"><Button className="btn-sm">Đăng ký</Button></Link>
          </>
        )}
      </div>
    </header>
  );
}
