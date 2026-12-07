import { Routes, Route, Navigate, Link } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import StoreDashboard from './pages/StoreDashboard';
import ProtectedRoute from './ProtectedRoute';
import { useAuth } from './AuthContext';
import BrowseBags from './pages/BrowseBags';
import MyOrders from './pages/MyOrders';
import StorePage from './pages/StorePage';

function Header() {
  const { user, logout } = useAuth();
  if (!user) return null;
  return (
    <header className="app-header">
      <span className="brand">Waffra</span>
      <span className="hello">Hello, {user.name}</span>
      {user.role === 'customer' && (
        <>
          <Link to="/browse">Browse</Link>
          <Link to="/orders">My Orders</Link>
        </>
      )}
      <button onClick={logout}>Log out</button>
    </header>
  );
}

export default function App() {
  return (
    <>
      <Header />
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route
          path="/store"
          element={
            <ProtectedRoute role="store">
              <StoreDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/browse"
          element={
            <ProtectedRoute role="customer">
              <BrowseBags />
            </ProtectedRoute>
          }
        />
        <Route
          path="/orders"
          element={
            <ProtectedRoute role="customer">
              <MyOrders />
            </ProtectedRoute>
          }
        />
        <Route
          path="/stores/:storeId"
          element={
            <ProtectedRoute role="customer">
              <StorePage />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </>
  );
}