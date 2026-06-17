import { useState, ReactNode } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  MapPin,
  UtensilsCrossed,
  ClipboardList,
  BookOpen,
  Calendar,
  BarChart3,
  LogOut,
  Bell,
  Menu,
  X,
  ChefHat,
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { useAuthStore } from '../../store/authStore';
import { Badge } from '../ui/Badge';
import { useNotificationStore } from '../../store/notificationStore';
import { useEffect } from 'react';

interface AdminLayoutProps {
  children: ReactNode;
}

const navItems = [
  { path: '/admin/dashboard', label: '数据概览', icon: LayoutDashboard },
  { path: '/admin/floor-plan', label: '平面图管理', icon: MapPin },
  { path: '/admin/table-status', label: '桌位状态', icon: UtensilsCrossed },
  { path: '/admin/menu', label: '菜单管理', icon: BookOpen },
  { path: '/admin/orders', label: '订单管理', icon: ClipboardList },
  { path: '/admin/reservations', label: '预订管理', icon: Calendar },
  { path: '/admin/reports', label: '数据报表', icon: BarChart3 },
];

export const AdminLayout = ({ children }: AdminLayoutProps) => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const { logout, username } = useAuthStore();
  const { notifications, loadNotifications, getUnreadCount } = useNotificationStore();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    loadNotifications('admin');
  }, [location.pathname]);

  const handleLogout = () => {
    logout();
    navigate('/admin/login');
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-40 w-64 bg-gradient-to-b from-primary-800 to-primary-900 text-white transition-all duration-300 flex flex-col',
          !sidebarOpen && 'w-20'
        )}
      >
        <div className="p-6 border-b border-primary-700/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl gold-gradient flex items-center justify-center flex-shrink-0">
              <ChefHat size={24} className="text-primary-800" />
            </div>
            {sidebarOpen && (
              <div className="overflow-hidden">
              <h1 className="font-serif text-xl font-bold text-white truncate">
                餐厅管理系统
              </h1>
              {sidebarOpen && (
                <p className="text-xs text-primary-200/70">Restaurant Manager
                </p>
              )}
              </div>
            )}
          </div>
        </div>

        <nav className="flex-1 py-6 px-3 space-y-1 overflow-y-auto scrollbar-thin">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group',
                  isActive
                    ? 'bg-white/15 text-white shadow-inner-light'
                    : 'text-primary-100/80 hover:bg-white/10 hover:text-white',
                  !sidebarOpen && 'justify-center px-2'
                )
              }
            >
              <item.icon size={20} className="flex-shrink-0" />
              {sidebarOpen && <span className="font-medium">{item.label}</span>}
            </NavLink>
          ))}
        </nav>

        <div className="p-4 border-t border-primary-700/50">
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-4 py-3 rounded-xl text-primary-100/80 hover:bg-white/10 hover:text-white transition-all duration-200 w-full"
          >
            <LogOut size={20} className="flex-shrink-0" />
            {sidebarOpen && <span className="font-medium">退出登录</span>}
          </button>
        </div>
      </aside>

      <div className={cn('flex-1 transition-all duration-300', sidebarOpen ? 'ml-64' : 'ml-20')}>
        <header className="sticky top-0 z-30 bg-white border-b border-gray-200 px-8 py-4 flex items-center justify-between shadow-sm">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
            >
              {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
            <div>
              <h2 className="text-xl font-semibold text-gray-900 font-serif">
                {navItems.find(item => item.path === location.pathname)?.label || '管理后台'}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button className="relative p-2 rounded-lg hover:bg-gray-100 transition-colors">
              <Bell size={20} className="text-gray-600" />
              {getUnreadCount('admin') > 0 && (
                <Badge variant="danger" className="absolute -top-1 -right-1 text-[10px] px-1.5 min-w-[18px] h-[18px] flex items-center justify-center">
                  {getUnreadCount('admin')}
                </Badge>
              )}
            </button>
            <div className="flex items-center gap-3 pl-4 border-l border-gray-200">
              <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center">
                <span className="text-primary-800 font-semibold">
                  {username?.charAt(0).toUpperCase()}
                </span>
              </div>
              <div className="hidden md:block">
                <p className="text-sm font-medium text-gray-900">{username}</p>
                <p className="text-xs text-gray-500">管理员</p>
              </div>
            </div>
          </div>
        </header>

        <main className="p-8 animate-fade-in">
          {children}
        </main>
      </div>
    </div>
  );
};
