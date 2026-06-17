import { ReactNode, useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { ChefHat, ClipboardList, LogOut, Bell, AlertCircle } from 'lucide-react';
import { cn } from '../../lib/utils';
import { useAuthStore } from '../../store/authStore';
import { useKitchenStore } from '../../store/kitchenStore';
import { useNotificationStore } from '../../store/notificationStore';
import { Badge } from '../ui/Badge';

interface KitchenLayoutProps {
  children: ReactNode;
}

export const KitchenLayout = ({ children }: KitchenLayoutProps) => {
  const { logout, username } = useAuthStore();
  const { hasNewOrders, startRealTimeUpdates } = useKitchenStore();
  const { loadNotifications, getUnreadCount } = useNotificationStore();
  const navigate = useNavigate();
  const location = useLocation();
  const [flash, setFlash] = useState(false);

  useEffect(() => {
    loadNotifications('kitchen');
    const cleanup = startRealTimeUpdates();
    return cleanup;
  }, []);

  useEffect(() => {
    if (hasNewOrders()) {
      setFlash(true);
      const timer = setTimeout(() => setFlash(false), 500);
      return () => clearTimeout(timer);
    }
  }, [hasNewOrders()]);

  const handleLogout = () => {
    logout();
    navigate('/admin/login');
  };

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col">
      <header className={cn(
        'sticky top-0 z-30 px-6 py-4 flex items-center justify-between shadow-lg transition-all duration-300',
        flash ? 'bg-warning-500' : 'bg-gradient-to-r from-primary-800 to-primary-900'
      )}>
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center">
            <ChefHat size={28} className="text-white" />
          </div>
          <div>
            <h1 className="font-serif text-2xl font-bold text-white">厨房出餐系统</h1>
            <p className="text-sm text-white/80">Kitchen Order Management</p>
          </div>
        </div>

        <div className="flex items-center gap-6">
          {hasNewOrders() && (
            <div className="flex items-center gap-2 bg-white/20 px-4 py-2 rounded-full animate-pulse-soft">
              <AlertCircle size={20} className="text-white" />
              <span className="text-white font-semibold">新订单！</span>
            </div>
          )}
          
          <button className="relative p-3 rounded-xl hover:bg-white/10 transition-colors">
            <Bell size={24} className="text-white" />
            {getUnreadCount('kitchen') > 0 && (
              <Badge variant="danger" className="absolute -top-1 -right-1 text-xs px-2 py-0.5">
                {getUnreadCount('kitchen')}
              </Badge>
            )}
          </button>

          <div className="flex items-center gap-3 pl-6 border-l border-white/20">
            <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
              <span className="text-white font-semibold text-lg">
                {username?.charAt(0).toUpperCase()}
              </span>
            </div>
            <div>
              <p className="text-white font-semibold">{username}</p>
              <p className="text-white/70 text-sm">厨师</p>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="flex items-center gap-2 px-4 py-2 rounded-xl hover:bg-white/10 text-white transition-colors"
          >
            <LogOut size={20} />
            <span>退出</span>
          </button>
        </div>
      </header>

      <div className="bg-white border-b px-6 py-3">
        <div className="flex items-center gap-8">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-gray-400 animate-pulse-soft" />
            <span className="text-gray-600">待处理: {useKitchenStore.getState().getPendingOrders().length}</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-warning-500 animate-pulse-soft" />
            <span className="text-gray-600">制作中: {useKitchenStore.getState().getCookingOrders().length}</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-success-500" />
            <span className="text-gray-600">已出餐: {useKitchenStore.getState().getReadyOrders().length}</span>
          </div>
        </div>
      </div>

      <main className="flex-1 p-6 overflow-hidden animate-fade-in">
        {children}
      </main>
    </div>
  );
};
