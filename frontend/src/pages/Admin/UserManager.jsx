import { useEffect, useState } from 'react';
import { getUsers, toggleUserActive } from '../../services/propertyService.js';
import Button from '../../components/Button.jsx';

export default function UserManager() {
  const [users, setUsers] = useState([]);

  const load = () => getUsers().then((res) => setUsers(res.data || []));

  useEffect(() => {
    load();
  }, []);

  const toggle = async (id, current) => {
    await toggleUserActive(id, !current);
    load();
  };

  return (
    <div>
      <h1 className="page-title">Quản lý khách hàng</h1>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Tên</th>
              <th>Email</th>
              <th>Vai trò</th>
              <th>Trạng thái</th>
              <th>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id}>
                <td>{u.id}</td>
                <td>{u.name}</td>
                <td>{u.email}</td>
                <td>{u.role}</td>
                <td>{u.is_active ? 'Hoạt động' : 'Đã khóa'}</td>
                <td>
                  {u.role !== 'admin' && (
                    <Button
                      variant={u.is_active ? 'danger' : 'primary'}
                      className="btn-sm"
                      onClick={() => toggle(u.id, u.is_active)}
                    >
                      {u.is_active ? 'Khóa' : 'Mở khóa'}
                    </Button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
