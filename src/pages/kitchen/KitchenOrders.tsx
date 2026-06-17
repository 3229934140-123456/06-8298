import { useState, useEffect, useMemo } from 'react';
import {
  ChefHat,
  Clock,
  CheckCircle,
  Bell,
  Volume2,
  VolumeX,
  RefreshCw,
  AlertTriangle,
  Sparkles,
  UtensilsCrossed,
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '../../components/ui/Tabs';
import { useKitchenStore } from '../../store/kitchenStore';
import { useNotificationStore } from '../../store/notificationStore';
import { formatDateTime, cookingStatusLabel, cookingStatusColor, orderStatusLabel } from '../../utils/format';
import { cn } from '../../lib/utils';
import type { Order, OrderItem, CookingStatus } from '../../types';

interface OrderCardProps {
  order: Order;
  onUpdateItemStatus: (orderId: string, itemId: string, status: CookingStatus) => void;
  onUpdateOrderStatus: (orderId: string, status: 'cooking' | 'ready' | 'completed') => void;
  isNew?: boolean;
}

const OrderCard = ({ order, onUpdateItemStatus, onUpdateOrderStatus, isNew }: OrderCardProps) => {
  const groupedItems = useMemo(() => {
    const groups: Record<CookingStatus, OrderItem[]> = {
      pending: [],
      cooking: [],
      ready: [],
      served: [],
    };
    order.items.forEach(item => {
      groups[item.cookingStatus].push(item);
    });
    return groups;
  }, [order]);

  const allItemsReady = order.items.every(i => i.cookingStatus === 'ready' || i.cookingStatus === 'served');
  const hasCookingItems = groupedItems.cooking.length > 0;
  const hasPendingItems = groupedItems.pending.length > 0;

  const getNextStatus = (current: CookingStatus): CookingStatus | null => {
    switch (current) {
      case 'pending': return 'cooking';
      case 'cooking': return 'ready';
      case 'ready': return 'served';
      default: return null;
    }
  };

  const getStatusButtonText = (status: CookingStatus) => {
    switch (status) {
      case 'pending': return '开始制作';
      case 'cooking': return '出餐';
      case 'ready': return '已上菜';
      default: return '';
    }
  };

  return (
    <Card className={cn(
      'relative overflow-hidden transition-all',
      isNew && 'animate-pulse ring-4 ring-gold-400 ring-opacity-50'
    )}>
      {isNew && (
        <div className="absolute top-3 right-3">
          <Badge variant="warning" className="animate-bounce">
            <Bell size={12} className="mr-1" />
            新订单
          </Badge>
        </div>
      )}
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <CardTitle className="text-xl font-serif">{order.tableName}</CardTitle>
              <Badge variant={order.status === 'cooking' ? 'primary' : order.status === 'ready' ? 'success' : 'warning'}>
                {orderStatusLabel[order.status]}
              </Badge>
            </div>
            <p className="text-sm text-gray-500 mt-1">
              下单时间：{formatDateTime(order.createdAt)}
            </p>
          </div>
          <div className="text-right">
            <p className="text-2xl font-bold text-primary-700">¥{order.totalAmount.toFixed(0)}</p>
            <p className="text-sm text-gray-500">{order.items.length}道菜</p>
          </div>
        </div>

        {order.remark && (
          <div className="mt-3 p-3 bg-amber-50 border border-amber-200 rounded-xl">
            <p className="text-sm text-amber-800 flex items-center gap-2">
              <AlertTriangle size={16} />
              <span className="font-medium">备注：</span>{order.remark}
            </p>
          </div>
        )}
      </CardHeader>
      <CardContent className="pt-2">
        <div className="space-y-3">
          {(['pending', 'cooking', 'ready', 'served'] as const).map(status => {
            const items = groupedItems[status];
            if (items.length === 0) return null;

            return (
              <div key={status}>
                <div className="flex items-center gap-2 mb-2">
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: cookingStatusColor[status] }}
                  />
                  <span className="text-sm font-medium text-gray-600">
                    {cookingStatusLabel[status]}
                  </span>
                  <Badge variant="outline" size="sm">{items.length}道</Badge>
                </div>
                <div className="space-y-2">
                  {items.map(item => {
                    const nextStatus = getNextStatus(item.cookingStatus);
                    return (
                      <div
                        key={item.id}
                        className={cn(
                          'p-4 rounded-xl transition-all',
                          item.cookingStatus === 'served'
                            ? 'bg-gray-50 opacity-70'
                            : 'bg-white border border-gray-100 hover:shadow-md'
                        )}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <h4 className="font-semibold text-gray-900">{item.dishName}</h4>
                              <span className="text-lg font-bold text-primary-700">×{item.quantity}</span>
                            </div>
                            <div className="flex flex-wrap gap-1 mt-1">
                              {item.selectedSpecs.map((spec, idx) => (
                                <span key={idx} className="text-xs text-gray-500 bg-gray-100 px-2 py-0.5 rounded">
                                  {spec.name}: {spec.value}
                                </span>
                              ))}
                            </div>
                            {item.remark && (
                              <p className="text-xs text-amber-600 mt-1">⚠️ {item.remark}</p>
                            )}
                          </div>
                          {nextStatus && (
                            <Button
                              size="sm"
                              variant={item.cookingStatus === 'pending' ? 'primary' : item.cookingStatus === 'cooking' ? 'success' : 'secondary'}
                              onClick={() => onUpdateItemStatus(order.id, item.id, nextStatus)}
                            >
                              {getStatusButtonText(item.cookingStatus)}
                            </Button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex gap-2 mt-4 pt-4 border-t border-gray-100">
          {hasPendingItems && (
            <Button
              variant="secondary"
              block
              onClick={() => {
                order.items
                  .filter(i => i.cookingStatus === 'pending')
                  .forEach(i => onUpdateItemStatus(order.id, i.id, 'cooking'));
              }}
            >
              <ChefHat size={16} className="mr-2" />
              全部开始制作
            </Button>
          )}
          {hasCookingItems && (
            <Button
              variant="warning"
              block
              onClick={() => {
                order.items
                  .filter(i => i.cookingStatus === 'cooking')
                  .forEach(i => onUpdateItemStatus(order.id, i.id, 'ready'));
              }}
            >
              <Sparkles size={16} className="mr-2" />
              全部出餐
            </Button>
          )}
          {allItemsReady && (
            <Button
              variant="success"
              block
              onClick={() => onUpdateOrderStatus(order.id, 'completed')}
            >
              <CheckCircle size={16} className="mr-2" />
              订单完成
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export const KitchenOrders = () => {
  const { orders, loadOrders, updateItemCookingStatus, updateOrderStatus, startRealTimeUpdates, stopRealTimeUpdates } = useKitchenStore();
  const { addNotification, notifications } = useNotificationStore();
  const [isMuted, setIsMuted] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [newOrderIds, setNewOrderIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    loadOrders();
    const cleanup = startRealTimeUpdates();
    return cleanup;
  }, []);

  useEffect(() => {
    const orderNotification = notifications.find(
      n => n.type === 'order' && !n.read && n.createdAt > new Date(Date.now() - 5000).toISOString()
    );
    if (orderNotification && orderNotification.relatedId) {
      setNewOrderIds(prev => new Set([...prev, orderNotification.relatedId!]));
      const timer = setTimeout(() => {
        setNewOrderIds(prev => {
          const next = new Set(prev);
          next.delete(orderNotification.relatedId!);
          return next;
        });
      }, 10000);
      return () => clearTimeout(timer);
    }
  }, [notifications]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await loadOrders();
    setTimeout(() => setIsRefreshing(false), 500);
  };

  const handleUpdateItemStatus = (orderId: string, itemId: string, status: CookingStatus) => {
    updateItemCookingStatus(orderId, itemId, status);
    
    const order = orders.find(o => o.id === orderId);
    const item = order?.items.find(i => i.id === itemId);
    
    if (status === 'cooking') {
      updateOrderStatus(orderId, 'cooking');
    }
    
    if (item && status === 'ready') {
      addNotification({
        type: 'order',
        title: '菜品已出餐',
        message: `${item.dishName} 已出餐，请上菜`,
        relatedId: orderId,
      });
    }
  };

  const handleUpdateOrderStatus = (orderId: string, status: 'cooking' | 'ready' | 'completed') => {
    updateOrderStatus(orderId, status);
    if (status === 'completed') {
      addNotification({
        type: 'order',
        title: '订单已完成',
        message: `订单 ${orderId} 已全部完成`,
        relatedId: orderId,
      });
    }
  };

  const pendingOrders = orders.filter(o => o.status === 'pending' || o.status === 'confirmed');
  const cookingOrders = orders.filter(o => o.status === 'cooking');
  const readyOrders = orders.filter(o => o.status === 'ready');
  const completedOrders = orders.filter(o => o.status === 'completed');

  const stats = {
    pending: pendingOrders.length,
    cooking: cookingOrders.length,
    ready: readyOrders.length,
    completed: completedOrders.length,
    totalItems: orders.reduce((sum, o) => sum + o.items.filter(i => i.cookingStatus !== 'served').length, 0),
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="sticky top-0 z-40 bg-white border-b shadow-sm">
        <div className="px-4 py-4">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary-600 to-primary-800 flex items-center justify-center">
                <ChefHat size={28} className="text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold font-serif text-gray-900">厨房出餐系统</h1>
                <p className="text-sm text-gray-500">实时订单管理</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsMuted(!isMuted)}
                className={cn(
                  'p-3 rounded-xl transition-all',
                  isMuted ? 'bg-gray-100 text-gray-400' : 'bg-primary-50 text-primary-600 hover:bg-primary-100'
                )}
              >
                {isMuted ? <VolumeX size={22} /> : <Volume2 size={22} />}
              </button>
              <button
                onClick={handleRefresh}
                className={cn(
                  'p-3 rounded-xl bg-gray-100 text-gray-600 hover:bg-gray-200 transition-all',
                  isRefreshing && 'animate-spin'
                )}
              >
                <RefreshCw size={22} />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-5 gap-3">
            {[
              { label: '待确认', value: stats.pending, color: 'bg-warning-500', icon: Clock },
              { label: '制作中', value: stats.cooking, color: 'bg-primary-600', icon: ChefHat },
              { label: '待上菜', value: stats.ready, color: 'bg-gold-500', icon: Sparkles },
              { label: '已完成', value: stats.completed, color: 'bg-success-500', icon: CheckCircle },
              { label: '待处理菜品', value: stats.totalItems, color: 'bg-blue-500', icon: UtensilsCrossed },
            ].map((item, index) => (
              <div
                key={index}
                className={cn(
                  'p-3 rounded-xl text-white relative overflow-hidden',
                  item.color
                )}
              >
                <div className="absolute right-2 top-2 opacity-20">
                  <item.icon size={32} />
                </div>
                <p className="text-xs opacity-90">{item.label}</p>
                <p className="text-2xl font-bold">{item.value}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="px-4 pb-4">
          <Tabs defaultValue="cooking">
            <TabsList className="grid grid-cols-4">
              <TabsTrigger value="pending">
                待确认
                {stats.pending > 0 && (
                  <Badge variant="warning" size="sm" className="ml-2">{stats.pending}</Badge>
                )}
              </TabsTrigger>
              <TabsTrigger value="cooking">
                制作中
                {stats.cooking > 0 && (
                  <Badge variant="primary" size="sm" className="ml-2">{stats.cooking}</Badge>
                )}
              </TabsTrigger>
              <TabsTrigger value="ready">
                待上菜
                {stats.ready > 0 && (
                  <Badge variant="warning" size="sm" className="ml-2">{stats.ready}</Badge>
                )}
              </TabsTrigger>
              <TabsTrigger value="completed">
                已完成
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
      </div>

      <div className="p-4">
        <Tabs defaultValue="cooking">
          <TabsContent value="pending" className="mt-0">
            {pendingOrders.length === 0 ? (
              <EmptyState message="暂无待确认订单" />
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
                {pendingOrders.map(order => (
                  <OrderCard
                    key={order.id}
                    order={order}
                    onUpdateItemStatus={handleUpdateItemStatus}
                    onUpdateOrderStatus={handleUpdateOrderStatus}
                    isNew={newOrderIds.has(order.id)}
                  />
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="cooking" className="mt-0">
            {cookingOrders.length === 0 ? (
              <EmptyState message="暂无制作中的订单" />
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
                {cookingOrders.map(order => (
                  <OrderCard
                    key={order.id}
                    order={order}
                    onUpdateItemStatus={handleUpdateItemStatus}
                    onUpdateOrderStatus={handleUpdateOrderStatus}
                  />
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="ready" className="mt-0">
            {readyOrders.length === 0 ? (
              <EmptyState message="暂无待上菜的订单" />
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
                {readyOrders.map(order => (
                  <OrderCard
                    key={order.id}
                    order={order}
                    onUpdateItemStatus={handleUpdateItemStatus}
                    onUpdateOrderStatus={handleUpdateOrderStatus}
                  />
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="completed" className="mt-0">
            {completedOrders.length === 0 ? (
              <EmptyState message="暂无已完成的订单" />
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
                {completedOrders.slice(0, 10).map(order => (
                  <OrderCard
                    key={order.id}
                    order={order}
                    onUpdateItemStatus={handleUpdateItemStatus}
                    onUpdateOrderStatus={handleUpdateOrderStatus}
                  />
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

const EmptyState = ({ message }: { message: string }) => (
  <div className="py-16 text-center">
    <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-gray-100 flex items-center justify-center">
      <ChefHat size={40} className="text-gray-300" />
    </div>
    <p className="text-gray-400">{message}</p>
  </div>
);
