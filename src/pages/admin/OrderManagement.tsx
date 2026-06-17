import { useState, useMemo } from 'react';
import {
  Search,
  Filter,
  MoreHorizontal,
  Eye,
  Printer,
  Clock,
  ChefHat,
  CheckCircle,
  XCircle,
  AlertCircle,
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { Modal } from '../../components/ui/Modal';
import { Badge } from '../../components/ui/Badge';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '../../components/ui/Tabs';
import { useAdminStore } from '../../store/adminStore';
import { formatCurrency, formatDateTime, orderStatusLabel, orderStatusColor } from '../../utils/format';
import { cn } from '../../lib/utils';
import type { Order, OrderStatus } from '../../types';

const statusTabs: { value: OrderStatus | 'all'; label: string }[] = [
  { value: 'all', label: '全部' },
  { value: 'pending', label: '待确认' },
  { value: 'confirmed', label: '已确认' },
  { value: 'cooking', label: '制作中' },
  { value: 'ready', label: '已出餐' },
  { value: 'completed', label: '已完成' },
  { value: 'cancelled', label: '已取消' },
];

export const OrderManagement = () => {
  const { orders, tables, loadOrders, updateOrder } = useAdminStore();
  const [statusFilter, setStatusFilter] = useState<OrderStatus | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [tableFilter, setTableFilter] = useState<string>('all');
  const [viewingOrder, setViewingOrder] = useState<Order | null>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);

  const filteredOrders = useMemo(() => {
    return orders.filter(order => {
      const matchesStatus = statusFilter === 'all' || order.status === statusFilter;
      const matchesTable = tableFilter === 'all' || order.tableId === tableFilter;
      const matchesSearch = !searchQuery ||
        order.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        order.tableName.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesStatus && matchesTable && matchesSearch;
    });
  }, [orders, statusFilter, tableFilter, searchQuery]);

  const stats = useMemo(() => {
    const today = new Date().toISOString().split('T')[0];
    const todayOrders = orders.filter(o => o.createdAt.startsWith(today));
    return {
      total: orders.length,
      today: todayOrders.length,
      pending: orders.filter(o => o.status === 'pending').length,
      cooking: orders.filter(o => o.status === 'cooking').length,
      completed: orders.filter(o => o.status === 'completed').length,
    };
  }, [orders]);

  const handleViewOrder = (order: Order) => {
    setViewingOrder(order);
    setShowDetailModal(true);
  };

  const handleUpdateStatus = (orderId: string, status: OrderStatus) => {
    updateOrder(orderId, { status });
    if (viewingOrder?.id === orderId) {
      setViewingOrder({ ...viewingOrder, status });
    }
  };

  const getStatusIcon = (status: OrderStatus) => {
    switch (status) {
      case 'pending': return <Clock size={16} />;
      case 'confirmed': return <AlertCircle size={16} />;
      case 'cooking': return <ChefHat size={16} />;
      case 'ready': return <CheckCircle size={16} />;
      case 'completed': return <CheckCircle size={16} />;
      case 'cancelled': return <XCircle size={16} />;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold font-serif text-gray-900">订单管理</h1>
          <p className="text-sm text-gray-500 mt-1">查看和管理所有订单</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline">
            <Printer size={16} className="mr-2" />
            打印订单
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {[
          { label: '总订单', value: stats.total, color: 'bg-primary-600' },
          { label: '今日订单', value: stats.today, color: 'bg-gold-500' },
          { label: '待确认', value: stats.pending, color: 'bg-warning-500' },
          { label: '制作中', value: stats.cooking, color: 'bg-blue-500' },
          { label: '已完成', value: stats.completed, color: 'bg-success-500' },
        ].map((item, index) => (
          <Card key={index} hoverable>
            <CardContent className="flex items-start justify-between">
              <div>
                <p className="text-sm text-gray-500 mb-1">{item.label}</p>
                <p className="text-2xl font-bold text-gray-900">{item.value}</p>
              </div>
              <div className={cn('w-10 h-10 rounded-lg flex items-center justify-center', item.color)}>
                <span className="text-white text-lg font-bold">{item.value}</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between flex-wrap gap-4">
          <Tabs defaultValue={statusFilter} value={statusFilter} onValueChange={(v) => setStatusFilter(v as any)} className="w-full md:w-auto">
            <TabsList className="flex-wrap">
              {statusTabs.map(tab => (
                <TabsTrigger key={tab.value} value={tab.value}>
                  {tab.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>

          <div className="flex flex-wrap gap-3 w-full md:w-auto">
            <div className="relative flex-1 md:w-64">
              <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <Input
                placeholder="搜索订单号或桌号..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select
              value={tableFilter}
              onChange={(e) => setTableFilter(e.target.value)}
              className="w-40"
            >
              <option value="all">全部桌位</option>
              {tables.map(table => (
                <option key={table.id} value={table.id}>{table.name}</option>
              ))}
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">订单号</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">桌号</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">菜品</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">金额</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">支付</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">状态</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">时间</th>
                  <th className="text-right py-3 px-4 text-sm font-medium text-gray-500">操作</th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders.map(order => (
                  <tr key={order.id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                    <td className="py-4 px-4">
                      <span className="font-mono text-sm text-primary-700 font-medium">
                        {order.id}
                      </span>
                    </td>
                    <td className="py-4 px-4 font-medium text-gray-900">{order.tableName}</td>
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-1">
                        <ChefHat size={14} className="text-gray-400" />
                        <span className="text-sm text-gray-600">{order.items.length}道菜</span>
                      </div>
                    </td>
                    <td className="py-4 px-4 font-semibold text-gray-900">{formatCurrency(order.totalAmount)}</td>
                    <td className="py-4 px-4">
                      {order.payments.length > 0 ? (
                        <Badge variant="success">
                          {order.payments.length > 1 ? `AA(${order.payments.length}人)` : '已支付'}
                        </Badge>
                      ) : (
                        <Badge variant="warning">未支付</Badge>
                      )}
                    </td>
                    <td className="py-4 px-4">
                      <div
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium"
                        style={{
                          backgroundColor: `${orderStatusColor[order.status]}15`,
                          color: orderStatusColor[order.status],
                        }}
                      >
                        {getStatusIcon(order.status)}
                        {orderStatusLabel[order.status]}
                      </div>
                    </td>
                    <td className="py-4 px-4 text-sm text-gray-500">{formatDateTime(order.createdAt)}</td>
                    <td className="py-4 px-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Button variant="ghost" size="sm" onClick={() => handleViewOrder(order)}>
                          <Eye size={16} />
                        </Button>
                        <div className="relative group">
                          <Button variant="ghost" size="sm">
                            <MoreHorizontal size={16} />
                          </Button>
                          <div className="absolute right-0 top-full mt-1 w-40 bg-white rounded-lg shadow-lg border border-gray-100 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-10">
                            <div className="py-1">
                              {order.status === 'pending' && (
                                <button
                                  className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50"
                                  onClick={() => handleUpdateStatus(order.id, 'confirmed')}
                                >
                                  确认订单
                                </button>
                              )}
                              {order.status === 'confirmed' && (
                                <button
                                  className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50"
                                  onClick={() => handleUpdateStatus(order.id, 'cooking')}
                                >
                                  开始制作
                                </button>
                              )}
                              {order.status === 'cooking' && (
                                <button
                                  className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50"
                                  onClick={() => handleUpdateStatus(order.id, 'ready')}
                                >
                                  出餐完成
                                </button>
                              )}
                              {order.status === 'ready' && (
                                <button
                                  className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50"
                                  onClick={() => handleUpdateStatus(order.id, 'completed')}
                                >
                                  订单完成
                                </button>
                              )}
                              {['pending', 'confirmed'].includes(order.status) && (
                                <button
                                  className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50"
                                  onClick={() => handleUpdateStatus(order.id, 'cancelled')}
                                >
                                  取消订单
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {filteredOrders.length === 0 && (
            <div className="py-12 text-center text-gray-400">
              <Search size={48} className="mx-auto mb-4 opacity-50" />
              <p className="text-lg">暂无订单</p>
              <p className="text-sm">调整筛选条件查看更多订单</p>
            </div>
          )}
        </CardContent>
      </Card>

      <Modal
        open={showDetailModal}
        onClose={() => setShowDetailModal(false)}
        title="订单详情"
        size="lg"
      >
        {viewingOrder && (
          <div className="space-y-6">
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
              <div>
                <p className="font-mono text-sm text-primary-700">{viewingOrder.id}</p>
                <p className="text-sm text-gray-500">{formatDateTime(viewingOrder.createdAt)}</p>
              </div>
              <div
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium"
                style={{
                  backgroundColor: `${orderStatusColor[viewingOrder.status]}15`,
                  color: orderStatusColor[viewingOrder.status],
                }}
              >
                {getStatusIcon(viewingOrder.status)}
                {orderStatusLabel[viewingOrder.status]}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div className="p-4 bg-gray-50 rounded-xl">
                <p className="text-sm text-gray-500 mb-1">桌号</p>
                <p className="text-xl font-bold text-gray-900">{viewingOrder.tableName}</p>
              </div>
              <div className="p-4 bg-gray-50 rounded-xl">
                <p className="text-sm text-gray-500 mb-1">菜品数量</p>
                <p className="text-xl font-bold text-gray-900">{viewingOrder.items.length}道</p>
              </div>
              <div className="p-4 bg-gray-50 rounded-xl">
                <p className="text-sm text-gray-500 mb-1">总金额</p>
                <p className="text-xl font-bold text-primary-700">{formatCurrency(viewingOrder.totalAmount)}</p>
              </div>
            </div>

            <div>
              <h4 className="font-semibold text-gray-900 mb-3">菜品清单</h4>
              <div className="space-y-2">
                {viewingOrder.items.map(item => (
                  <div key={item.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-3 h-3 rounded-full"
                        style={{
                          backgroundColor: item.cookingStatus === 'served' ? '#2F4F4F' :
                            item.cookingStatus === 'ready' ? '#D4AF37' :
                            item.cookingStatus === 'cooking' ? '#FF8C00' : '#6B7280',
                        }}
                      />
                      <div>
                        <p className="font-medium text-gray-900">{item.dishName}</p>
                        <div className="flex gap-2 mt-0.5">
                          {item.selectedSpecs.map((spec, idx) => (
                            <span key={idx} className="text-xs text-gray-500 bg-gray-200 px-2 py-0.5 rounded">
                              {spec.name}: {spec.value}
                            </span>
                          ))}
                        </div>
                        {item.remark && (
                          <p className="text-xs text-gray-500 mt-1">备注：{item.remark}</p>
                        )}
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-gray-900">× {item.quantity}</p>
                      <p className="text-sm text-gray-500">{formatCurrency(item.price * item.quantity)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {viewingOrder.remark && (
              <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl">
                <p className="text-sm text-amber-800">
                  <span className="font-medium">整单备注：</span>{viewingOrder.remark}
                </p>
              </div>
            )}

            {viewingOrder.payments.length > 0 && (
              <div>
                <h4 className="font-semibold text-gray-900 mb-3">支付记录</h4>
                <div className="space-y-2">
                  {viewingOrder.payments.map(payment => (
                    <div key={payment.id} className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                      <div>
                        <p className="font-medium text-gray-900">
                          {payment.payerName || '顾客'}
                          {viewingOrder.payments.length > 1 && <Badge variant="outline" className="ml-2">AA分账</Badge>}
                        </p>
                        <p className="text-xs text-gray-500">
                          {payment.payMethod === 'wechat' ? '微信支付' : payment.payMethod === 'alipay' ? '支付宝' : '现金'}
                          {' · '}{formatDateTime(payment.paidAt)}
                        </p>
                      </div>
                      <p className="font-semibold text-green-600">-{formatCurrency(payment.amount)}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
};
