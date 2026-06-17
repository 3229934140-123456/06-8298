import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChefHat, Lock, User, Eye, EyeOff } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { useAuthStore } from '../../store/authStore';
import { useAdminStore } from '../../store/adminStore';
import { initializeData } from '../../data/initialData';
import type { UserRole } from '../../types';

export const Login = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>('admin');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const navigate = useNavigate();
  const login = useAuthStore(state => state.login);
  const loadAll = useAdminStore(state => state.loadAll);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await new Promise(resolve => setTimeout(resolve, 800));
      
      initializeData();
      
      if (!username || !password) {
        throw new Error('请输入用户名和密码');
      }

      login(role, username);
      loadAll();

      if (role === 'admin') {
        navigate('/admin/dashboard');
      } else if (role === 'kitchen') {
        navigate('/kitchen/orders');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : '登录失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-800 via-primary-900 to-primary-950 p-4">
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-gold-500/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-primary-500/10 rounded-full translate-y-1/2 -translate-x-1/2 blur-3xl" />
      </div>

      <div className="relative w-full max-w-md animate-fade-in">
        <div className="text-center mb-8">
          <div className="w-20 h-20 mx-auto mb-6 rounded-2xl gold-gradient flex items-center justify-center elegant-shadow animate-float">
            <ChefHat size={48} className="text-primary-800" />
          </div>
          <h1 className="font-serif text-4xl font-bold text-white mb-2 text-shadow">
            餐厅管理系统
          </h1>
          <p className="text-primary-200/70">Restaurant Management System</p>
        </div>

        <div className="bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl p-8 elegant-shadow">
          <h2 className="font-serif text-2xl font-bold text-gray-900 mb-6 text-center">
            欢迎回来
          </h2>

          <form onSubmit={handleSubmit} className="space-y-5">
            <Select
              label="登录身份"
              value={role}
              onChange={(e) => setRole(e.target.value as UserRole)}
            >
              <option value="admin">管理员</option>
              <option value="kitchen">厨师</option>
            </Select>

            <Input
              label="用户名"
              placeholder="请输入用户名"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              icon={<User size={18} />}
              autoComplete="username"
            />

            <Input
              label="密码"
              type={showPassword ? 'text' : 'password'}
              placeholder="请输入密码"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              icon={<Lock size={18} />}
              autoComplete="current-password"
              iconPosition="right"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              style={{ marginTop: '24px' }}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>

            {error && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
                {error}
              </div>
            )}

            <Button type="submit" block loading={loading} size="lg">
              登录系统
            </Button>

            <div className="pt-4 border-t border-gray-100">
              <p className="text-xs text-gray-500 text-center">
                演示账号：admin / admin 或 kitchen / kitchen
              </p>
            </div>
          </form>
        </div>

        <div className="mt-8 text-center">
          <p className="text-primary-200/60 text-sm">
            © 2024 餐厅管理系统 · 扫码点餐 · 智能分账
          </p>
        </div>
      </div>
    </div>
  );
};
