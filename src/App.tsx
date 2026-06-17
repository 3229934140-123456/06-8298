import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { useAuthStore } from './store/authStore';
import { useNotificationStore } from './store/notificationStore';
import { initializeData } from './data/initialData';
import { AdminLayout } from './components/layout/AdminLayout';
import { KitchenLayout } from './components/layout/KitchenLayout';
import { Login } from './pages/admin/Login';
import { Dashboard } from './pages/admin/Dashboard';
import { FloorPlanEditor } from './pages/admin/FloorPlanEditor';
import { MenuManagement } from './pages/admin/MenuManagement';
import { OrderManagement } from './pages/admin/OrderManagement';
import { ReservationManagement } from './pages/admin/ReservationManagement';
import { Reports } from './pages/admin/Reports';
import { KitchenOrders } from './pages/kitchen/KitchenOrders';
import { CustomerHome } from './pages/customer/CustomerHome';
import { ScanCode } from './pages/customer/ScanCode';
import { CustomerMenu } from './pages/customer/CustomerMenu';
import { CustomerOrderDetail } from './pages/customer/CustomerOrderDetail';
import { AACheckout } from './pages/customer/AACheckout';
import { CustomerReservation } from './pages/customer/CustomerReservation';
import { Notifications } from './pages/Notifications';

const ProtectedRoute = ({
  children,
  requiredRole,
}: {
  children: React.ReactNode;
  requiredRole?: 'admin' | 'kitchen';
}) => {
  const { isLoggedIn, role } = useAuthStore();

  if (!isLoggedIn) {
    return <Navigate to="/login" replace />;
  }

  if (requiredRole && role !== requiredRole) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
};

const AnimatedRoutes = () => {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={location.pathname}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        transition={{ duration: 0.2 }}
      >
        <Routes location={location}>
          <Route path="/" element={<CustomerHome />} />
          <Route path="/login" element={<Login />} />
          <Route path="/notifications" element={<Notifications />} />

          <Route path="/customer" element={<CustomerHome />} />
          <Route path="/customer/scan" element={<ScanCode />} />
          <Route path="/customer/menu/:tableId" element={<CustomerMenu />} />
          <Route path="/customer/order/:orderId" element={<CustomerOrderDetail />} />
          <Route path="/customer/checkout/:orderId" element={<AACheckout />} />
          <Route path="/customer/reservation" element={<CustomerReservation />} />

          <Route
            path="/admin/*"
            element={
              <ProtectedRoute requiredRole="admin">
                <AdminLayout>
                  <Routes>
                    <Route path="dashboard" element={<Dashboard />} />
                    <Route path="floor-plan" element={<FloorPlanEditor />} />
                    <Route path="menu" element={<MenuManagement />} />
                    <Route path="orders" element={<OrderManagement />} />
                    <Route path="reservations" element={<ReservationManagement />} />
                    <Route path="reports" element={<Reports />} />
                    <Route path="table-status" element={<FloorPlanEditor />} />
                    <Route path="" element={<Navigate to="/admin/dashboard" replace />} />
                  </Routes>
                </AdminLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/kitchen/*"
            element={
              <ProtectedRoute requiredRole="kitchen">
                <KitchenLayout>
                  <Routes>
                    <Route path="orders" element={<KitchenOrders />} />
                    <Route path="" element={<Navigate to="/kitchen/orders" replace />} />
                  </Routes>
                </KitchenLayout>
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </motion.div>
    </AnimatePresence>
  );
};

export default function App() {
  const { initAuth } = useAuthStore();
  const { loadNotifications } = useNotificationStore();
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    initializeData();
    initAuth();
    loadNotifications();

    const checkReminders = () => {
      const reservations = JSON.parse(localStorage.getItem('reservations') || '[]');
      const now = new Date();
      const thirtyMinutesLater = new Date(now.getTime() + 30 * 60 * 1000);

      reservations.forEach((res: any) => {
        if (res.status !== 'confirmed') return;

        const reservationTime = new Date(`${res.reservationDate}T${res.reservationTime}`);
        const timeDiff = reservationTime.getTime() - now.getTime();

        if (timeDiff > 0 && timeDiff <= 30 * 60 * 1000 && !res.reminderSent) {
          useNotificationStore.getState().addNotification({
            type: 'reminder',
            title: '开餐提醒',
            message: `${res.customerName}的预订将在30分钟后开始`,
            relatedId: res.id,
          });
          res.reminderSent = true;
          localStorage.setItem('reservations', JSON.stringify(reservations));
        }
      });
    };

    const interval = setInterval(checkReminders, 60000);
    checkReminders();

    setTimeout(() => setIsInitialized(true), 500);

    return () => clearInterval(interval);
  }, []);

  if (!isInitialized) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-primary-800">
        <div className="text-center">
          <div className="w-20 h-20 mx-auto mb-6 rounded-2xl gold-gradient flex items-center justify-center animate-pulse">
            <span className="text-primary-800 text-4xl font-bold font-serif">御</span>
          </div>
          <p className="text-white/80 animate-pulse">正在加载...</p>
        </div>
      </div>
    );
  }

  return (
    <BrowserRouter>
      <AnimatedRoutes />
    </BrowserRouter>
  );
}
