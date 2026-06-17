import { useNavigate } from 'react-router-dom';
import {
  ChefHat,
  QrCode,
  Calendar,
  MapPin,
  Clock,
  Star,
  ArrowRight,
  Sparkles,
  UtensilsCrossed,
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { useAdminStore } from '../../store/adminStore';
import { formatCurrency } from '../../utils/format';
import { cn } from '../../lib/utils';

const features = [
  { icon: QrCode, title: '扫码点餐', desc: '扫描桌位二维码，自助点餐' },
  { icon: Calendar, title: '在线预订', desc: '提前预订桌位，避免等位' },
  { icon: Sparkles, title: 'AA分账', desc: '多人聚餐，智能分摊' },
  { icon: Clock, title: '实时进度', desc: '订单进度，一目了然' },
];

export const CustomerHome = () => {
  const navigate = useNavigate();
  const { dishes, dishSalesRank, loadDishes, loadCategories } = useAdminStore();

  const hotDishes = dishSalesRank.slice(0, 4);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-gradient-to-br from-primary-700 via-primary-800 to-primary-900 text-white pb-24">
        <div className="px-4 pt-12 pb-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-14 h-14 rounded-2xl gold-gradient flex items-center justify-center elegant-shadow">
              <ChefHat size={32} className="text-primary-800" />
            </div>
            <div>
              <h1 className="text-2xl font-bold font-serif text-shadow">
                御膳坊
              </h1>
              <p className="text-primary-200/80 text-sm">Imperial Cuisine</p>
            </div>
          </div>

          <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-4 mb-6">
            <div className="flex items-center gap-2 mb-2">
              <Star size={16} className="text-gold-400 fill-gold-400" />
              <span className="font-semibold">4.9分</span>
              <span className="text-primary-200/60">·</span>
              <span className="text-sm text-primary-200/80">月售 1200+ 单</span>
            </div>
            <div className="flex items-center gap-4 text-sm text-primary-200/80">
              <span className="flex items-center gap-1">
                <MapPin size={14} />
                一楼大厅 · 二楼包厢
              </span>
              <span className="flex items-center gap-1">
                <Clock size={14} />
                10:00 - 22:00
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => navigate('/customer/scan')}
              className="bg-white text-primary-800 p-5 rounded-2xl text-left hover:bg-primary-50 transition-all elegant-shadow group"
            >
              <div className="w-12 h-12 rounded-xl gold-gradient flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                <QrCode size={24} className="text-primary-800" />
              </div>
              <h3 className="font-bold text-lg mb-1">扫码点餐</h3>
              <p className="text-sm text-gray-500">扫描桌位二维码</p>
            </button>
            <button
              onClick={() => navigate('/customer/reservation')}
              className="bg-gold-500 text-primary-900 p-5 rounded-2xl text-left hover:bg-gold-400 transition-all elegant-shadow group"
            >
              <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                <Calendar size={24} />
              </div>
              <h3 className="font-bold text-lg mb-1">在线预订</h3>
              <p className="text-sm text-primary-800/70">节假日提前订</p>
            </button>
          </div>
        </div>
      </div>

      <div className="px-4 -mt-12">
        <Card className="mb-6 overflow-hidden">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">特色服务</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-4 pt-2">
            {features.map((feature, index) => (
              <div key={index} className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary-50 flex items-center justify-center flex-shrink-0">
                  <feature.icon size={20} className="text-primary-600" />
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900 text-sm">{feature.title}</h4>
                  <p className="text-xs text-gray-500">{feature.desc}</p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="mb-6">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <UtensilsCrossed size={18} className="text-primary-600" />
              热销菜品
            </CardTitle>
            <Button variant="ghost" size="sm">
              更多 <ArrowRight size={14} className="ml-1" />
            </Button>
          </CardHeader>
          <CardContent className="pt-2">
            <div className="grid grid-cols-2 gap-3">
              {hotDishes.map((item, index) => {
                const dish = dishes.find(d => d.id === item.dishId);
                if (!dish) return null;
                return (
                  <div key={item.dishId} className="group">
                    <div className="relative rounded-xl overflow-hidden mb-2">
                      <div className="aspect-square bg-gradient-to-br from-gray-100 to-gray-200">
                        {dish.image ? (
                          <img
                            src={dish.image}
                            alt={dish.name}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <ChefHat size={32} className="text-gray-300" />
                          </div>
                        )}
                      </div>
                      <div className="absolute top-2 left-2">
                        <span className={cn(
                          'w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-white',
                          index === 0 ? 'bg-gold-500' :
                          index === 1 ? 'bg-gray-400' :
                          index === 2 ? 'bg-amber-600' : 'bg-gray-300'
                        )}>
                          {index + 1}
                        </span>
                      </div>
                    </div>
                    <h4 className="font-medium text-gray-900 text-sm truncate">{dish.name}</h4>
                    <div className="flex items-center justify-between mt-1">
                      <span className="text-sm font-bold text-primary-700">{formatCurrency(dish.price)}</span>
                      <span className="text-xs text-gray-400">月售 {item.quantity}+</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">餐厅介绍</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm text-gray-600 leading-relaxed">
              御膳坊传承百年烹饪技艺，精选上等食材，为您呈现地道的中华美食。
              我们坚持"匠心烹饪，品质至上"的理念，每一道菜品都经过精心研发和烹制。
            </p>
            <div className="flex flex-wrap gap-2">
              {['招牌菜', '特色小吃', '海鲜水产', '养生汤品', '甜品饮料', '商务宴请'].map(tag => (
                <Badge key={tag} variant="outline" size="sm">{tag}</Badge>
              ))}
            </div>
          </CardContent>
        </Card>

        <div className="h-8" />
      </div>
    </div>
  );
};
