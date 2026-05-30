import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import './Sidebar.css';

export default function Sidebar() {
  const { user, role } = useAuth();

  const customerLinks = [
    { to: '/', label: 'Trang chủ' },
    { to: '/search', label: 'Tìm kiếm BĐS' },
  ];

  const sellerLinks = [
    { to: '/seller/post', label: 'Đăng tin mới' },
    { to: '/seller/listings', label: 'Quản lý tin' },
  ];

  const adminLinks = [
    { to: '/admin', label: 'Dashboard' },
    { to: '/admin/contracts', label: 'Hợp đồng' },
    { to: '/admin/users', label: 'Khách hàng' },
  ];

  let links = [...customerLinks];
  if (role === 'seller' || role === 'admin') links = [...links, ...sellerLinks];
  if (role === 'admin') links = [...adminLinks];

  return (
    <aside className="sidebar">
      <div className="sidebar-user">
        <div className="avatar">{user?.name?.charAt(0) || '?'}</div>
        <div>
          <strong>{user?.name}</strong>
          <span className="role-tag">{role}</span>
        </div>
      </div>
      <nav className="sidebar-nav">
        {links.map((l) => (
          <NavLink key={l.to} to={l.to} end={l.to === '/'} className={({ isActive }) => (isActive ? 'active' : '')}>
            {l.label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
