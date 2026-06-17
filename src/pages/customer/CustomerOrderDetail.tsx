import { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ChefHat,
  Clock,
  CheckCircle,
  CheckCircle2,
  Printer,
  Share2,
  ArrowLeft,
  RefreshCw,
  Users,
  DollarSign,
  Sparkles,
  QrCode,
} from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { useCustomerStore } from '../../store/customerStore';
import { useNotificationStore } from '../../store/notificationStore';
import { formatCurrency, formatDateTime, cookingStatusLabel, cookingStatusColor, orderStatusLabel } from '../../utils/format';
import { cn } from '../../lib/utils';
import type { Order, OrderItem } from '../../types';

const OrderTimeline = ({ items }: { items: OrderItem[] }) => {
  const getTimelineIcon = (status: string) => {
    switch (status) {
      case 'pending': return <Clock size={18} className="text-gray-400" />;
      case 'cooking': return <ChefHat size={18} className="text-orange-500 animate-pulse" />;
      case 'ready': return <CheckCircle size={18} className="text-gold-500" />;
      case 'served': return <CheckCircle2 size={18} className="text-green-500" />;
    }
  };

  const groupedByStatus = useMemo(() => {
    const groups = {
      pending: items.filter(i => i.cookingStatus === 'pending'),
      cooking: items.filter(i => i.cookingStatus === 'cooking'),
      ready: items.filter(i => i.cookingStatus === 'ready'),
      served: items.filter(i => i.cookingStatus === 'served'),
    };
    return groups;
  }, [items]);

  const timelines = [
    { status: 'pending', label: '等待制作', items: groupedByStatus.pending },
    { status: 'cooking', label: '正在制作', items: groupedByStatus.cooking },
    { status: 'ready', label: '等待出餐', items: groupedByStatus.ready },
    { status: 'served', label: '已上菜', items: groupedByStatus.served },
  ];

  return (
    <div className="space-y-4">
      {timelines.map(timeline => (
        timeline.items.length > 0 && (
          <div key={timeline.status} className="animate-fade-in">
            <div className="flex items-center gap-2 mb-2">
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center"
                style={{ backgroundColor: `${cookingStatusColor[timeline.status as any]}20` }}
              >
                {getTimelineIcon(timeline.status)}
              </div>
              <span className="font-semibold text-gray-900">{timeline.label}</span>
              <Badge variant="outline" size="sm">{timeline.items.length}道</Badge>
            </div>
            <div className="ml-4 pl-4 border-l-2 border-gray-200 space-y-2">
              {timeline.items.map(item => (
                <div key={item.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: cookingStatusColor[item.cookingStatus] }}
                    />
                    <div>
                      <p className="font-medium text-gray-900">{item.dishName}</p>
                      <div className="flex gap-1 mt-0.5">
                        {item.selectedSpecs.map((spec, idx) => (
                          <span key={idx} className="text-xs text-gray-500 bg-gray-200 px-2 py-0.5 rounded">
                            {spec.value}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-gray-900">×{item.quantity}</p>
                    <p className="text-sm text-gray-500">{formatCurrency(item.price * item.quantity)}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )
      ))}
    </div>
  );
};

export const CustomerOrderDetail = () => {
  const { orderId } = useParams<{ orderId: string }>();
  const navigate = useNavigate();
  const { orders, loadOrders, getOrderById } = useCustomerStore();
  const { addNotification } = useNotificationStore();
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    loadOrders();
    const interval = setInterval(() => {
      loadOrders();
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const order = orderId ? getOrderById(orderId) : null;

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await loadOrders();
    setTimeout(() => setIsRefreshing(false), 500);
  };

  const handleGoToCheckout = () => {
    if (order) {
      navigate(`/customer/checkout/${order.id}`);
    }
  };

  const handleCallWaiter = () => {
    addNotification({
      type: 'service',
      title: '顾客呼叫',
      message: `${order?.tableName}的顾客需要服务`,
      relatedId: order?.id,
    });
    alert('已呼叫服务员，请稍候');
  };

  const handleAddMore = () => {
    if (order) {
      navigate(`/customer/menu/${order.tableId}`);
    }
  };

  if (!order) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <RefreshCw size={48} className="mx-auto mb-4 text-gray-300 animate-spin" />
          <p className="text-gray-500">加载订单信息...</p>
        </div>
      </div>
    );
  }

  const allItemsServed = order.items.every(i => i.cookingStatus === 'served');
  const isCompleted = order.status === 'completed';
  const isPaid = order.payments.length > 0 &&
    order.payments.reduce((sum, p) => sum + p.amount, 0) >= order.totalAmount;

  const paymentProgress = useMemo(() => {
    const paid = order.payments.reduce((sum, p) => sum + p.amount, 0);
    return Math.min(100, (paid / order.totalAmount) * 100);
  }, [order]);

  return (
    <div className="min-h-screen bg-gray-50 pb-28">
      <div className="sticky top-0 z-30 bg-white border-b">
        <div className="flex items-center justify-between px-4 py-3">
          <button onClick={() => navigate(-1)} className="p-2 -ml-2">
            <ArrowLeft size={24} className="text-gray-600" />
          </button>
          <h1 className="font-bold font-serif text-lg">订单小票</h1>
          <button onClick={handleRefresh} className={cn('p-2 -mr-2', isRefreshing && 'animate-spin')}>
            <RefreshCw size={24} className="text-gray-600" />
          </button>
        </div>
      </div>

      <div className="px-4 py-4 space-y-4">
        <Card className="overflow-hidden">
          <div className="bg-gradient-to-r from-primary-700 via-primary-600 to-primary-800 text-white p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <Badge variant="outline" className="bg-white/20 text-white border-white/40">
                  {orderStatusLabel[order.status]}
                </Badge>
              </div>
              <div className="text-right">
                <p className="text-primary-200 text-sm">订单号</p>
                <p className="font-mono font-bold">{order.id}</p>
              </div>
            </div>
            <div className="flex items-end justify-between">
              <div>
                <p className="text-primary-200 text-sm">桌号</p>
                <p className="text-3xl font-bold font-serif">{order.tableName}</p>
              </div>
              <div className="text-right">
                <p className="text-primary-200 text-sm">应付金额</p>
                <p className="text-3xl font-bold">¥{order.totalAmount.toFixed(2)}</p>
              </div>
            </div>
            {order.payments.length > 0 && (
              <div className="mt-4 pt-4 border-t border-white/20">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-primary-200 text-sm">支付进度</span>
                  <span className="text-white text-sm font-medium">
                    {formatCurrency(order.payments.reduce((sum, p) => sum + p.amount, 0))} / {formatCurrency(order.totalAmount)}
                  </span>
                </div>
                <div className="h-2 bg-white/20 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gold-400 rounded-full transition-all duration-500"
                    style={{ width: `${paymentProgress}%` }}
                  />
                </div>
              </div>
            )}
          </div>

          <CardContent className="p-6">
            <div className="flex items-center gap-6 text-sm text-gray-500 mb-6 pb-6 border-b border-gray-100">
              <div className="flex items-center gap-2">
                <Clock size={16} />
                {formatDateTime(order.createdAt)}
              </div>
              {order.payments.length > 1 && (
                <div className="flex items-center gap-2 text-primary-600">
                  <Users size={16} />
                  AA分账 ({order.payments.length}人)
                </div>
              )}
            </div>

            <OrderTimeline items={order.items} />

            {order.remark && (
              <div className="mt-6 p-4 bg-amber-50 border border-amber-200 rounded-xl">
                <p className="text-sm text-amber-800">
                  <span className="font-medium">整单备注：</span>{order.remark}
                </p>
              </div>
            )}

            <div className="mt-6 pt-6 border-t border-gray-200">
              <div className="flex items-center justify-between mb-2">
                <span className="text-gray-500">商品合计</span>
                <span className="font-medium">{formatCurrency(order.totalAmount)}</span>
              </div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-gray-500">优惠</span>
                <span className="font-medium text-green-600">-{formatCurrency(0)}</span>
              </div>
              <div className="flex items-center justify-between text-lg font-bold mt-4 pt-4 border-t border-gray-200">
                <span className="text-gray-900">应付总额</span>
                <span className="text-primary-700">{formatCurrency(order.totalAmount)}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {order.payments.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="text-base">支付记录</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {order.payments.map(payment => (
                <div key={payment.id} className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
                      <CheckCircle2 size={20} className="text-green-600" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">
                        {payment.payerName || '顾客支付'}
                        {order.payments.length > 1 && <Badge variant="outline" size="sm" className="ml-2">AA分账</Badge>}
                      </p>
                      <p className="text-xs text-gray-500">
                        {payment.payMethod === 'wechat' ? '微信支付' : payment.payMethod === 'alipay' ? '支付宝' : '现金'}
                        {' · '}{formatDateTime(payment.paidAt)}
                      </p>
                    </div>
                  </div>
                  <span className="font-bold text-green-600">-{formatCurrency(payment.amount)}</span>
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        <Card className="border-dashed">
          <CardContent className="flex items-center justify-between p-4">
            <div className="flex items-center gap-3">
              <QrCode size={32} className="text-primary-600" />
              <div>
                <p className="font-medium text-gray-900">本桌二维码</p>
                <p className="text-xs text-gray-500">扫码查看订单进度</p>
              </div>
            </div>
            <Button variant="outline" size="sm">
              <Share2 size={14} className="mr-2" />
              分享
            </Button>
          </CardContent>
        </Card>
      </div>

      <div className="fixed bottom-0 left-0 right-0 p-4 bg-white border-t shadow-lg">
        <div className="flex gap-3">
          <Button variant="secondary" block onClick={handleCallWaiter}>
            呼叫服务员
          </Button>
          <Button variant="secondary" block onClick={handleAddMore}>
            加菜
          </Button>
          {!isPaid && (
            <Button block onClick={handleGoToCheckout}>
              <DollarSign size={18} className="mr-2" />
              {order.items.length > 2 ? 'AA分账' : '去结账'}
            </Button>
          )}
          {isPaid && (
            <Button variant="success" block disabled>
              <CheckCircle2 size={18} className="mr-2" />
              已支付
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};
