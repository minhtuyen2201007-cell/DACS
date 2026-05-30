import { useEffect, useState } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from 'chart.js';
import { Bar, Line, Doughnut } from 'react-chartjs-2';
import { getDashboard } from '../../services/propertyService.js';
import { formatPrice } from '../../services/api.js';

ChartJS.register(CategoryScale, LinearScale, BarElement, LineElement, PointElement, Title, Tooltip, Legend, ArcElement);

export default function Dashboard() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    getDashboard().then((res) => setStats(res.data)).catch(console.error);
  }, []);

  if (!stats) return <p>Đang tải thống kê...</p>;

  const districtLabels = stats.avgPriceByDistrict?.map((d) => d.district) || [];
  const districtPrices = stats.avgPriceByDistrict?.map((d) => parseFloat(d.avg_price)) || [];

  const trendLabels = stats.monthlyTrend?.map((t) => t.month) || [];
  const trendCount = stats.monthlyTrend?.map((t) => t.listings) || [];

  const txLabels = stats.transactionsByStatus?.map((t) => t.status) || [];
  const txCounts = stats.transactionsByStatus?.map((t) => t.count) || [];

  return (
    <div>
      <h1 className="page-title">Dashboard Admin</h1>
      <div className="stats-grid">
        <div className="stat-card">
          <h3>Tổng BĐS</h3>
          <div className="value">{stats.totalProperties}</div>
        </div>
        <div className="stat-card">
          <h3>Tổng người dùng</h3>
          <div className="value">{stats.totalUsers}</div>
        </div>
        <div className="stat-card">
          <h3>Doanh thu (hoàn tất)</h3>
          <div className="value" style={{ fontSize: '1.2rem' }}>{formatPrice(stats.revenue)}</div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '2rem' }}>
        <div style={{ background: 'var(--card)', padding: '1rem', borderRadius: 12 }}>
          <h3 style={{ marginBottom: '1rem' }}>Giá trung bình theo khu vực</h3>
          <Bar
            data={{
              labels: districtLabels,
              datasets: [{ label: 'Giá TB (tỷ VND)', data: districtPrices.map((p) => p / 1e9), backgroundColor: '#0d6e4f' }],
            }}
            options={{ responsive: true, plugins: { legend: { display: false } } }}
          />
        </div>
        <div style={{ background: 'var(--card)', padding: '1rem', borderRadius: 12 }}>
          <h3 style={{ marginBottom: '1rem' }}>Xu hướng tin đăng theo tháng</h3>
          <Line
            data={{
              labels: trendLabels,
              datasets: [{ label: 'Số tin', data: trendCount, borderColor: '#e8a838', tension: 0.3 }],
            }}
            options={{ responsive: true }}
          />
        </div>
      </div>

      <div style={{ background: 'var(--card)', padding: '1rem', borderRadius: 12, maxWidth: 400 }}>
        <h3 style={{ marginBottom: '1rem' }}>Giao dịch theo trạng thái</h3>
        <Doughnut
          data={{
            labels: txLabels,
            datasets: [{ data: txCounts, backgroundColor: ['#ffc107', '#0d6e4f', '#c0392b'] }],
          }}
        />
      </div>
    </div>
  );
}
