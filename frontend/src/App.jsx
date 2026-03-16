import { Routes, Route, Navigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import Layout from './components/Layout';
import Home from './pages/Home';
import Listings from './pages/Listings';
import ProductDetail from './pages/ProductDetail';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import Login from './pages/Login';
import Register from './pages/Register';
import AdminDashboard from './pages/AdminDashboard';
import MyListings from './pages/MyListings';
import MyOrders from './pages/MyOrders';
import Profile from './pages/Profile';
import { useAuth } from './context/AuthContext';

function ProtectedRoute({ children, adminOnly }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="animate-spin w-10 h-10 border-2 border-ptu-navy border-t-transparent rounded-full" /></div>;
  if (!user) return <Navigate to="/login" replace />;
  if (adminOnly && user.role !== 'admin') return <Navigate to="/" replace />;
  return children;
}

const pageTransition = { initial: { opacity: 0, y: 8 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: -4 }, transition: { duration: 0.25 } };

export default function App() {
  return (
    <Layout>
      <AnimatePresence mode="wait">
        <Routes>
          <Route path="/" element={<motion.div {...pageTransition}><Home /></motion.div>} />
          <Route path="/listings" element={<motion.div {...pageTransition}><Listings /></motion.div>} />
          <Route path="/product/:id" element={<motion.div {...pageTransition}><ProductDetail /></motion.div>} />
          <Route path="/cart" element={<ProtectedRoute><motion.div {...pageTransition}><Cart /></motion.div></ProtectedRoute>} />
          <Route path="/checkout" element={<ProtectedRoute><motion.div {...pageTransition}><Checkout /></motion.div></ProtectedRoute>} />
          <Route path="/login" element={<motion.div {...pageTransition}><Login /></motion.div>} />
          <Route path="/register" element={<motion.div {...pageTransition}><Register /></motion.div>} />
          <Route path="/admin" element={<ProtectedRoute adminOnly><motion.div {...pageTransition}><AdminDashboard /></motion.div></ProtectedRoute>} />
          <Route path="/my-listings" element={<ProtectedRoute><motion.div {...pageTransition}><MyListings /></motion.div></ProtectedRoute>} />
          <Route path="/my-orders" element={<ProtectedRoute><motion.div {...pageTransition}><MyOrders /></motion.div></ProtectedRoute>} />
          <Route path="/profile" element={<ProtectedRoute><motion.div {...pageTransition}><Profile /></motion.div></ProtectedRoute>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AnimatePresence>
    </Layout>
  );
}
