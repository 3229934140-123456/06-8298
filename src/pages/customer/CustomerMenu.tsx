import { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ShoppingCart,
  Plus,
  Minus,
  X,
  ChefHat,
  Search,
  Filter,
  MessageSquare,
  Tag,
  Check,
  Sparkles,
} from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Input, TextArea } from '../../components/ui/Input';
import { Modal } from '../../components/ui/Modal';
import { Badge } from '../../components/ui/Badge';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import { useCustomerStore } from '../../store/customerStore';
import { useAdminStore } from '../../store/adminStore';
import { useNotificationStore } from '../../store/notificationStore';
import { formatCurrency, generateId } from '../../utils/format';
import { cn } from '../../lib/utils';
import type { Dish, DishSpec, DishSpecOption, CartItem } from '../../types';

interface SpecSelection {
  [specId: string]: string[];
}

const DishCard = ({
  dish,
  onAdd,
  onShowDetail,
}: {
  dish: Dish;
  onAdd: (dish: Dish) => void;
  onShowDetail: (dish: Dish) => void;
}) => {
  return (
    <div
      className="flex gap-3 p-3 bg-white rounded-xl border border-gray-100 hover:shadow-md transition-all animate-slide-up"
      onClick={() => onShowDetail(dish)}
    >
      <div className="w-24 h-24 rounded-lg bg-gradient-to-br from-gray-100 to-gray-200 overflow-hidden flex-shrink-0">
        {dish.image ? (
          <img src={dish.image} alt={dish.name} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <ChefHat size={28} className="text-gray-300" />
          </div>
        )}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="font-semibold text-gray-900 truncate">{dish.name}</h3>
            {dish.specs.length > 0 && (
              <Badge variant="outline" size="sm" className="mt-1">
                多规格
              </Badge>
            )}
          </div>
          <span className="text-lg font-bold text-primary-700">{formatCurrency(dish.price)}</span>
        </div>
        <p className="text-sm text-gray-500 mt-1 line-clamp-2">{dish.description}</p>
        <div className="flex items-center justify-between mt-2">
          <div className="flex gap-1">
            {dish.specs.slice(0, 2).map(spec => (
              <span key={spec.id} className="text-xs text-gray-400">
                {spec.name}
              </span>
            ))}
          </div>
          <button
            className={cn(
              'w-8 h-8 rounded-full flex items-center justify-center transition-all',
              dish.isAvailable
                ? 'bg-primary-600 text-white hover:bg-primary-700 active:scale-95'
                : 'bg-gray-200 text-gray-400 cursor-not-allowed'
            )}
            onClick={(e) => { e.stopPropagation(); dish.isAvailable && onAdd(dish); }}
            disabled={!dish.isAvailable}
          >
            <Plus size={18} />
          </button>
        </div>
      </div>
    </div>
  );
};

const CartDrawer = ({
  isOpen,
  onClose,
  onSubmit,
}: {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (remark: string) => void;
}) => {
  const { cart, updateQuantity, removeFromCart, clearCart, getCartTotal } = useCustomerStore();
  const [remark, setRemark] = useState('');

  const total = getCartTotal();
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50" onClick={onClose}>
      <div className="absolute inset-0 bg-black/50 animate-fade-in" />
      <div
        className="absolute bottom-0 left-0 right-0 bg-white rounded-t-3xl max-h-[80vh] flex flex-col animate-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-4 border-b">
          <div className="flex items-center gap-3">
            <div className="relative">
              <ShoppingCart size={24} className="text-primary-700" />
              {totalItems > 0 && (
                <span className="absolute -top-2 -right-2 w-5 h-5 bg-gold-500 text-white text-xs rounded-full flex items-center justify-center font-bold">
                  {totalItems}
                </span>
              )}
            </div>
            <h2 className="text-lg font-bold font-serif">购物车</h2>
          </div>
          <button onClick={clearCart} className="text-sm text-gray-500 hover:text-red-500">
            清空
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          {cart.length === 0 ? (
            <div className="py-12 text-center text-gray-400">
              <ShoppingCart size={48} className="mx-auto mb-4 opacity-50" />
              <p>购物车是空的</p>
            </div>
          ) : (
            <div className="space-y-3">
              {cart.map(item => (
                <div key={item.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                  <div className="w-16 h-16 rounded-lg bg-gradient-to-br from-gray-100 to-gray-200 overflow-hidden">
                    {item.dishImage ? (
                      <img src={item.dishImage} alt={item.dishName} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <ChefHat size={20} className="text-gray-300" />
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-medium text-gray-900 truncate">{item.dishName}</h4>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {item.selectedSpecs.map((spec, idx) => (
                        <span key={idx} className="text-xs text-gray-500 bg-gray-200 px-2 py-0.5 rounded">
                          {spec.value}
                        </span>
                      ))}
                    </div>
                    {item.remark && (
                      <p className="text-xs text-gray-400 mt-1">备注：{item.remark}</p>
                    )}
                    <p className="text-sm font-semibold text-primary-700 mt-1">
                      {formatCurrency(item.price)} × {item.quantity}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      className="w-7 h-7 rounded-full bg-gray-200 flex items-center justify-center hover:bg-gray-300"
                      onClick={() => updateQuantity(item.id, item.quantity - 1)}
                    >
                      <Minus size={14} />
                    </button>
                    <span className="w-6 text-center font-semibold">{item.quantity}</span>
                    <button
                      className="w-7 h-7 rounded-full bg-primary-600 text-white flex items-center justify-center hover:bg-primary-700"
                      onClick={() => updateQuantity(item.id, item.quantity + 1)}
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {cart.length > 0 && (
            <div className="mt-4">
              <TextArea
                label="整单备注"
                value={remark}
                onChange={(e) => setRemark(e.target.value)}
                placeholder="如有特殊要求请备注（如：少盐、不要香菜等）"
                rows={2}
              />
            </div>
          )}
        </div>

        {cart.length > 0 && (
          <div className="p-4 border-t bg-white">
            <div className="flex items-center justify-between mb-4">
              <span className="text-gray-600">共{totalItems}件商品</span>
              <div className="text-right">
                <span className="text-sm text-gray-500">合计：</span>
                <span className="text-2xl font-bold text-primary-700">{formatCurrency(total)}</span>
              </div>
            </div>
            <Button block size="lg" onClick={() => onSubmit(remark)}>
              <Sparkles size={18} className="mr-2" />
              提交订单
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

const DishDetailModal = ({
  dish,
  isOpen,
  onClose,
  onAddToCart,
}: {
  dish: Dish | null;
  isOpen: boolean;
  onClose: () => void;
  onAddToCart: (item: Omit<CartItem, 'id'>) => void;
}) => {
  const [quantity, setQuantity] = useState(1);
  const [specSelection, setSpecSelection] = useState<SpecSelection>({});
  const [itemRemark, setItemRemark] = useState('');

  useEffect(() => {
    if (dish) {
      const initialSelection: SpecSelection = {};
      dish.specs.forEach(spec => {
        initialSelection[spec.id] = spec.required && spec.options.length > 0 ? [spec.options[0].id] : [];
      });
      setSpecSelection(initialSelection);
      setQuantity(1);
      setItemRemark('');
    }
  }, [dish]);

  if (!dish) return null;

  const handleSpecChange = (spec: DishSpec, optionId: string) => {
    setSpecSelection(prev => {
      const current = prev[spec.id] || [];
      if (spec.type === 'single') {
        return { ...prev, [spec.id]: [optionId] };
      } else {
        if (current.includes(optionId)) {
          return { ...prev, [spec.id]: current.filter(id => id !== optionId) };
        } else {
          return { ...prev, [spec.id]: [...current, optionId] };
        }
      }
    });
  };

  const calculatePrice = () => {
    let price = dish.price;
    dish.specs.forEach(spec => {
      const selected = specSelection[spec.id] || [];
      selected.forEach(optId => {
        const option = spec.options.find(o => o.id === optId);
        if (option) {
          price += option.priceChange;
        }
      });
    });
    return price;
  };

  const canAdd = dish.specs.every(spec => {
    if (!spec.required) return true;
    const selected = specSelection[spec.id] || [];
    return selected.length > 0;
  });

  const handleAdd = () => {
    if (!canAdd) {
      alert('请选择必选规格');
      return;
    }

    const selectedSpecs: { name: string; value: string; priceChange: number }[] = [];
    dish.specs.forEach(spec => {
      const selected = specSelection[spec.id] || [];
      selected.forEach(optId => {
        const option = spec.options.find(o => o.id === optId);
        if (option) {
          selectedSpecs.push({
            name: spec.name,
            value: option.name,
            priceChange: option.priceChange,
          });
        }
      });
    });

    onAddToCart({
      dishId: dish.id,
      dishName: dish.name,
      dishImage: dish.image,
      price: calculatePrice(),
      quantity,
      selectedSpecs,
      remark: itemRemark,
    });

    onClose();
  };

  const finalPrice = calculatePrice() * quantity;

  return (
    <Modal open={isOpen} onClose={onClose} title="" size="md">
      <div className="-mx-6 -mt-6 mb-4">
        <div className="h-48 bg-gradient-to-br from-gray-100 to-gray-200 relative overflow-hidden rounded-t-2xl">
          {dish.image ? (
            <img src={dish.image} alt={dish.name} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <ChefHat size={64} className="text-gray-300" />
            </div>
          )}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 w-8 h-8 bg-black/30 backdrop-blur-sm rounded-full flex items-center justify-center text-white hover:bg-black/50"
          >
            <X size={18} />
          </button>
        </div>
      </div>

      <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-2">
        <div>
          <h2 className="text-2xl font-bold font-serif text-gray-900">{dish.name}</h2>
          <p className="text-gray-500 mt-2">{dish.description}</p>
          <div className="flex items-center justify-between mt-3">
            <div>
              <span className="text-3xl font-bold text-primary-700">{formatCurrency(calculatePrice())}</span>
              <span className="text-sm text-gray-400 ml-2">/份</span>
            </div>
            <Badge variant={dish.isAvailable ? 'success' : 'secondary'}>
              {dish.isAvailable ? '在售' : '售罄'}
            </Badge>
          </div>
        </div>

        {dish.specs.map(spec => (
          <div key={spec.id}>
            <h4 className="font-semibold text-gray-900 mb-2 flex items-center gap-1">
              {spec.name}
              {spec.required && <span className="text-red-500 text-sm">*</span>}
              <span className="text-xs font-normal text-gray-400">（{spec.type === 'single' ? '单选' : '多选'}）</span>
            </h4>
            <div className="flex flex-wrap gap-2">
              {spec.options.map(option => {
                const isSelected = (specSelection[spec.id] || []).includes(option.id);
                return (
                  <button
                    key={option.id}
                    className={cn(
                      'px-4 py-2 rounded-xl border-2 transition-all text-sm flex items-center gap-2',
                      isSelected
                        ? 'border-primary-600 bg-primary-50 text-primary-700'
                        : 'border-gray-200 bg-white text-gray-600 hover:border-primary-300'
                    )}
                    onClick={() => handleSpecChange(spec, option.id)}
                  >
                    {option.name}
                    {option.priceChange !== 0 && (
                      <span className={cn(
                        'text-xs',
                        option.priceChange > 0 ? 'text-red-500' : 'text-green-500'
                      )}>
                        {option.priceChange > 0 ? '+' : ''}{formatCurrency(option.priceChange)}
                      </span>
                    )}
                    {isSelected && <Check size={14} className="text-primary-600" />}
                  </button>
                );
              })}
            </div>
          </div>
        ))}

        <div>
          <h4 className="font-semibold text-gray-900 mb-2 flex items-center gap-1">
            <MessageSquare size={16} />
            特殊要求
          </h4>
          <TextArea
            value={itemRemark}
            onChange={(e) => setItemRemark(e.target.value)}
            placeholder="如：不要香菜、少辣等（仅本道菜）"
            rows={2}
          />
        </div>
      </div>

      <div className="flex items-center justify-between mt-6 pt-4 border-t">
        <div className="flex items-center gap-3">
          <button
            className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center hover:bg-gray-200"
            onClick={() => setQuantity(Math.max(1, quantity - 1))}
          >
            <Minus size={20} />
          </button>
          <span className="text-xl font-bold w-10 text-center">{quantity}</span>
          <button
            className="w-10 h-10 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center hover:bg-primary-200"
            onClick={() => setQuantity(quantity + 1)}
          >
            <Plus size={20} />
          </button>
        </div>
        <div className="flex items-center gap-3">
          <div className="text-right">
            <p className="text-sm text-gray-500">小计</p>
            <p className="text-2xl font-bold text-primary-700">{formatCurrency(finalPrice)}</p>
          </div>
          <Button
            size="lg"
            onClick={handleAdd}
            disabled={!dish.isAvailable || !canAdd}
          >
            加入购物车
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export const CustomerMenu = () => {
  const { tableId } = useParams<{ tableId: string }>();
  const navigate = useNavigate();
  const { categories, dishes, tables, loadCategories, loadDishes, loadTables } = useAdminStore();
  const { cart, addToCart, initSession, submitOrder } = useCustomerStore();
  const { addNotification } = useNotificationStore();
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showCart, setShowCart] = useState(false);
  const [selectedDish, setSelectedDish] = useState<Dish | null>(null);

  const table = tables.find(t => t.id === tableId);

  useEffect(() => {
    loadCategories();
    loadDishes();
    loadTables();
    if (tableId && table) {
      initSession(tableId, table.name);
    }
  }, [tableId, table]);

  const filteredDishes = useMemo(() => {
    return dishes.filter(dish => {
      const matchesCategory = selectedCategoryId === 'all' || dish.categoryId === selectedCategoryId;
      const matchesSearch = !searchQuery || dish.name.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch && dish.isAvailable;
    }).sort((a, b) => a.sortOrder - b.sortOrder);
  }, [dishes, selectedCategoryId, searchQuery]);

  const groupedDishes = useMemo(() => {
    if (selectedCategoryId !== 'all') {
      return [{ categoryId: selectedCategoryId, categoryName: categories.find(c => c.id === selectedCategoryId)?.name || '', dishes: filteredDishes }];
    }
    return categories
      .sort((a, b) => a.sortOrder - b.sortOrder)
      .map(category => ({
        categoryId: category.id,
        categoryName: category.name,
        dishes: filteredDishes.filter(d => d.categoryId === category.id),
      }))
      .filter(group => group.dishes.length > 0);
  }, [filteredDishes, categories, selectedCategoryId]);

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const handleQuickAdd = (dish: Dish) => {
    if (dish.specs.length === 0) {
      addToCart({
        dishId: dish.id,
        dishName: dish.name,
        dishImage: dish.image,
        price: dish.price,
        quantity: 1,
        selectedSpecs: [],
        remark: '',
      });
    } else {
      setSelectedDish(dish);
    }
  };

  const handleAddFromDetail = (item: Omit<CartItem, 'id'>) => {
    addToCart(item);
  };

  const handleSubmitOrder = async (remark: string) => {
    if (!tableId || !table) {
      alert('无法识别桌位信息');
      return;
    }

    try {
      const orderId = await submitOrder(tableId, table.name, remark);
      setShowCart(false);
      
      addNotification({
        type: 'order',
        title: '订单提交成功',
        message: `您的订单已提交，厨师正在准备中`,
        relatedId: orderId,
      });

      navigate(`/customer/order/${orderId}`);
    } catch (error) {
      alert(error instanceof Error ? error.message : '提交失败，请重试');
    }
  };

  if (!table) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-red-100 flex items-center justify-center">
            <X size={40} className="text-red-500" />
          </div>
          <h2 className="text-xl font-bold text-gray-900 mb-2">无效的桌位二维码</h2>
          <p className="text-gray-500">请扫描正确的桌位二维码</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-24">
      <div className="sticky top-0 z-30 bg-white border-b">
        <div className="px-4 py-3">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-600 to-primary-800 flex items-center justify-center">
              <span className="text-white font-bold">{table.name.slice(-1)}</span>
            </div>
            <div>
              <h1 className="font-bold font-serif text-lg text-gray-900">{table.name}</h1>
              <p className="text-xs text-gray-500">欢迎光临，请扫码点餐</p>
            </div>
          </div>

          <div className="relative">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <Input
              placeholder="搜索菜品..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        <div className="px-4 pb-3 overflow-x-auto">
          <div className="flex gap-2">
            <button
              className={cn(
                'px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all',
                selectedCategoryId === 'all'
                  ? 'bg-primary-600 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              )}
              onClick={() => setSelectedCategoryId('all')}
            >
              全部
            </button>
            {categories
              .sort((a, b) => a.sortOrder - b.sortOrder)
              .map(category => (
                <button
                  key={category.id}
                  className={cn(
                    'px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all flex items-center gap-1',
                    selectedCategoryId === category.id
                      ? 'bg-primary-600 text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  )}
                  onClick={() => setSelectedCategoryId(category.id)}
                >
                  <Tag size={14} />
                  {category.name}
                </button>
              ))}
          </div>
        </div>
      </div>

      <div className="px-4 py-4 space-y-6">
        {groupedDishes.map(group => (
          <div key={group.categoryId}>
            <h2 className="text-lg font-bold font-serif text-gray-900 mb-3 sticky top-[180px] bg-gray-50 py-2 -mx-4 px-4 z-10">
              {group.categoryName}
            </h2>
            <div className="space-y-3">
              {group.dishes.map(dish => (
                <DishCard
                  key={dish.id}
                  dish={dish}
                  onAdd={handleQuickAdd}
                  onShowDetail={setSelectedDish}
                />
              ))}
            </div>
          </div>
        ))}

        {filteredDishes.length === 0 && (
          <div className="py-12 text-center text-gray-400">
            <ChefHat size={48} className="mx-auto mb-4 opacity-50" />
            <p className="text-lg">暂无菜品</p>
          </div>
        )}
      </div>

      {totalItems > 0 && (
        <div className="fixed bottom-0 left-0 right-0 p-4 bg-white border-t shadow-lg z-40">
          <div
            className="flex items-center justify-between p-3 gold-gradient rounded-2xl cursor-pointer elegant-shadow"
            onClick={() => setShowCart(true)}
          >
            <div className="flex items-center gap-3">
              <div className="relative">
                <ShoppingCart size={24} className="text-primary-800" />
                <span className="absolute -top-2 -right-2 w-5 h-5 bg-white text-primary-800 text-xs rounded-full flex items-center justify-center font-bold shadow">
                  {totalItems}
                </span>
              </div>
              <div>
                <p className="text-primary-800 font-bold">{formatCurrency(totalPrice)}</p>
                <p className="text-xs text-primary-700/70">共{totalItems}件商品</p>
              </div>
            </div>
            <Button variant="secondary" size="sm">
              去结算
            </Button>
          </div>
        </div>
      )}

      <CartDrawer
        isOpen={showCart}
        onClose={() => setShowCart(false)}
        onSubmit={handleSubmitOrder}
      />

      <DishDetailModal
        dish={selectedDish}
        isOpen={!!selectedDish}
        onClose={() => setSelectedDish(null)}
        onAddToCart={handleAddFromDetail}
      />
    </div>
  );
};
