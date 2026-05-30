import { useEffect, useState } from 'react';
import { getTransactions, updateTransactionStatus } from '../../services/propertyService.js';
import { formatPrice } from '../../services/api.js';
import Button from '../../components/Button.jsx';

export default function ContractManager() {
  const [transactions, setTransactions] = useState([]);
  const [filter, setFilter] = useState('');

  const load = () => {
    getTransactions(filter ? { status: filter } : {})
      .then((res) => setTransactions(res.data || []))
      .catch(console.error);
  };

  useEffect(() => load(), [filter]);

  const updateStatus = async (id, status) => {
    await updateTransactionStatus(id, status);
    load();
  };

  return (
    <div>
      <h1 className="page-title">Quản lý giao dích & hợp đồng</h1>
      <div className="filters-bar">
        <select value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="">Tất cả trạng thái</option>
          <option value="pending">Chờ xử lý</option>
          <option value="completed">Hoàn tất</option>
          <option value="cancelled">Đã hủy</option>
        </select>
      </div>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>BĐS</th>
              <th>Người mua</th>
              <th>Người bán</th>
              <th>Số tiền</th>
              <th>Trạng thái</th>
              <th>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {transactions.map((t) => (
              <tr key={t.id}>
                <td>{t.id}</td>
                <td>{t.property_title}</td>
                <td>{t.buyer_name}</td>
                <td>{t.seller_name}</td>
                <td>{formatPrice(t.amount)}</td>
                <td><span className={`badge badge-${t.status}`}>{t.status}</span></td>
                <td>
                  {t.status === 'pending' && (
                    <>
                      <Button className="btn-sm" onClick={() => updateStatus(t.id, 'completed')}>Hoàn tất</Button>
                      <Button variant="danger" className="btn-sm" onClick={() => updateStatus(t.id, 'cancelled')}>Hủy</Button>
                    </>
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
