import { ReactNode } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { ChefHat, ShoppingCart, Clock, CreditCard, ArrowLeft } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { cn } from '../../lib/utils';
import { useCustomerStore } from '../../store/customerStore';
import { Badge } from '../ui/Badge';

interface CustomerLayoutProps {
  children: ReactNode;
}

const navItems = [
  { path: '/customer/menu', label: '点餐', icon: ChefHat },
  { path: '/customer/cart', label: '购物车', icon: ShoppingCart },
  { path: '/customer/progress', label: '进度', icon: Clock },
  { path: '/customer/checkout', label: '结账', icon: CreditCard },
];

export const CustomerLayout = ({ children }: CustomerLayoutProps) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { session, getCartCount } = useCustomerStore();

  const handleBack = () => {
    navigate(-1);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col max-w-md mx-auto">
      <header className="sticky top-0 z-30 bg-white border-b border-gray-200 px-4 py-3 shadow-sm">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {location.pathname !== '/customer/menu' && (
              <button
                onClick={handleBack}
                className="p-2 -ml-2 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <ArrowLeft size={20} className="text-gray-600" />
              </button>
            )}
            <div>
              <h1 className="font-serif text-lg font-bold text-gray-900">
                {navItems.find(item => item.path === location.pathname)?.label || '点餐'}
              </h1>
              {session && (
                <p className="text-xs text-gray-500">
                  {session.tableId ? `桌号：${session.tableId.replace('table-', '')}` : ''}
                </p>
              )}
            </div>
          </div>
          <div className="relative">
            <button
              onClick={() => navigate('/customer/cart')}
              className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <ShoppingCart size={22} className="text-primary-800" />
            </button>
            {getCartCount() > 0 && (
              <Badge variant="danger" className="absolute -top-1 -right-1 text-[10px] px-1.5 min-w-[18px] h-[18px] flex items-center justify-center">
                {getCartCount()}
              </Badge>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto animate-fade-in">
        {children}
      </main>

      <nav className="sticky bottom-0 z-30 bg-white border-t border-gray-200 px-2 py-2">
        <div className="flex items-center justify-around">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                cn(
                  'flex flex-col items-center gap-1 px-4 py-2 rounded-xl transition-all duration-200',
                  isActive
                    ? 'text-primary-800 bg-primary-50'
                    : 'text-gray-400 hover:text-gray-600'
                )
              }
            >
              <item.icon
                size={22}
                className={cn(
                  'transition-all duration-200',
                  location.pathname === item.path && 'scale-110'
                )}
              />
              <span className="text-xs font-medium">{item.label}</span>
              {item.path === '/customer/cart' && getCartCount() > 0 && (
                <span className="absolute -top-1 right-2 w-5 h-5 bg-primary-800 text-white text-[10px] rounded-full flex items-center justify-center">
                  {getCartCount()}
                </span>
              )}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  );
};
