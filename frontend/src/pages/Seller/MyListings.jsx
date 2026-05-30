import { useEffect, useState } from 'react';
import Card from '../../components/Card.jsx';
import Modal from '../../components/Modal.jsx';
import Button from '../../components/Button.jsx';
import { getMyListings, updateProperty, deleteProperty } from '../../services/propertyService.js';
import { PROPERTY_TYPES } from '../../services/api.js';

export default function MyListings() {
  const [listings, setListings] = useState([]);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState({});
  const [loading, setLoading] = useState(true);

  const load = () => {
    getMyListings()
      .then((res) => setListings(res.data || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => load(), []);

  const openEdit = (p) => {
    setEditItem(p);
    setForm({
      title: p.title,
      price: p.price,
      area: p.area,
      description: p.description,
      status: p.status,
    });
  };

  const saveEdit = async () => {
    await updateProperty(editItem.id, form);
    setEditItem(null);
    load();
  };

  const handleDelete = async (p) => {
    if (!window.confirm(`Xóa tin "${p.title}"?`)) return;
    await deleteProperty(p.id);
    load();
  };

  return (
    <div>
      <h1 className="page-title">Tin đăng của tôi</h1>
      {loading ? <p>Đang tải...</p> : (
        <div className="grid-2">
          {listings.map((p) => (
            <Card key={p.id} property={p} showActions onEdit={openEdit} onDelete={handleDelete} />
          ))}
        </div>
      )}

      <Modal open={!!editItem} onClose={() => setEditItem(null)} title="Sửa tin đăng"
        footer={
          <>
            <Button variant="secondary" onClick={() => setEditItem(null)}>Hủy</Button>
            <Button onClick={saveEdit}>Lưu</Button>
          </>
        }>
        {editItem && (
          <>
            <div className="form-group">
              <label>Tiêu đề</label>
              <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Giá</label>
              <input type="number" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Trạng thái</label>
              <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                <option value="available">Đang bán</option>
                <option value="rented">Cho thuê</option>
                <option value="sold">Đã bán</option>
              </select>
            </div>
            <div className="form-group">
              <label>Mô tả</label>
              <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            </div>
          </>
        )}
      </Modal>
    </div>
  );
}
