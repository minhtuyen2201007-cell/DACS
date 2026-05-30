import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';
import { PublicLayout, ProtectedLayout } from './components/Layout.jsx';
import Login from './pages/Auth/Login.jsx';
import Register from './pages/Auth/Register.jsx';
import Home from './pages/Customer/Home.jsx';
import Search from './pages/Customer/Search.jsx';
import PropertyDetail from './pages/Customer/PropertyDetail.jsx';
import PostProperty from './pages/Seller/PostProperty.jsx';
import MyListings from './pages/Seller/MyListings.jsx';
import Dashboard from './pages/Admin/Dashboard.jsx';
import ContractManager from './pages/Admin/ContractManager.jsx';
import UserManager from './pages/Admin/UserManager.jsx';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          <Route element={<PublicLayout />}>
            <Route path="/" element={<Home />} />
            <Route path="/search" element={<Search />} />
            <Route path="/property/:id" element={<PropertyDetail />} />
          </Route>

          <Route element={<ProtectedLayout roles={['seller', 'admin']} />}>
            <Route path="/seller/post" element={<PostProperty />} />
            <Route path="/seller/listings" element={<MyListings />} />
          </Route>

          <Route element={<ProtectedLayout roles={['admin']} />}>
            <Route path="/admin" element={<Dashboard />} />
            <Route path="/admin/contracts" element={<ContractManager />} />
            <Route path="/admin/users" element={<UserManager />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
