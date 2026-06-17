import { useState, useMemo, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Check,
  Users,
  DollarSign,
  UserPlus,
  Trash2,
  Sparkles,
  CheckCircle2,
  QrCode,
} from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { Modal } from '../../components/ui/Modal';
import { Badge } from '../../components/ui/Badge';
import { useCustomerStore } from '../../store/customerStore';
import { useNotificationStore } from '../../store/notificationStore';
import { formatCurrency, generateId } from '../../utils/format';
import { cn } from '../../lib/utils';
import type { Order, OrderItem, PaymentMethod } from '../../types';

interface Payer {
  id: string;
  name: string;
  selectedItemIds: string[];
  amount: number;
  color: string;
}

const payerColors = [
  'bg-primary-600',
  'bg-gold-500',
  'bg-blue-500',
  'bg-green-500',
  'bg-purple-500',
  'bg-pink-500',
  'bg-orange-500',
  'bg-teal-500',
];

export const AACheckout = () => {
  const { orderId } = useParams<{ orderId: string }>();
  const navigate = useNavigate();
  const { orders, getOrderById, loadOrders, submitPayment } = useCustomerStore();
  const { addNotification } = useNotificationStore();
  const [payers, setPayers] = useState<Payer[]>([]);
  const [showAddPayerModal, setShowAddPayerModal] = useState(false);
  const [newPayerName, setNewPayerName] = useState('');
  const [showPayModal, setShowPayModal] = useState(false);
  const [currentPayer, setCurrentPayer] = useState<Payer | null>(null);
  const [payMethod, setPayMethod] = useState<PaymentMethod>('wechat');
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    loadOrders();
  }, []);

  const order = orderId ? getOrderById(orderId) : null;

  useEffect(() => {
    if (order && payers.length === 0) {
      setPayers([{
        id: generateId(),
        name: '我',
        selectedItemIds: [],
        amount: 0,
        color: payerColors[0],
      }]);
    }
  }, [order]);

  const unpurchasedItems = useMemo(() => {
    if (!order) return [];
    const purchasedIds = new Set(order.payments.flatMap(p => p.orderItemIds));
    return order.items.filter(item => !purchasedIds.has(item.id));
  }, [order]);

  const handleAddPayer = () => {
    if (!newPayerName.trim()) {
      alert('请输入姓名');
      return;
    }
    const newPayer: Payer = {
      id: generateId(),
      name: newPayerName.trim(),
      selectedItemIds: [],
      amount: 0,
      color: payerColors[payers.length % payerColors.length],
    };
    setPayers([...payers, newPayer]);
    setNewPayerName('');
    setShowAddPayerModal(false);
  };

  const handleRemovePayer = (payerId: string) => {
    if (payers.length <= 1) {
      alert('至少需要一个付款人');
      return;
    }
    setPayers(payers.filter(p => p.id !== payerId));
  };

  const handleToggleItem = (payerId: string, itemId: string) => {
    setPayers(payers.map(payer => {
      if (payer.id !== payerId) return payer;
      const isSelected = payer.selectedItemIds.includes(itemId);
      const newSelectedIds = isSelected
        ? payer.selectedItemIds.filter(id => id !== itemId)
        : [...payer.selectedItemIds, itemId];

      const newAmount = newSelectedIds.reduce((sum, id) => {
        const item = unpurchasedItems.find(i => i.id === id);
        return sum + (item ? item.price * item.quantity : 0);
      }, 0);

      return { ...payer, selectedItemIds: newSelectedIds, amount: newAmount };
    }));
  };

  const handleSelectAll = (payerId: string) => {
    const allItemIds = unpurchasedItems.map(i => i.id);
    setPayers(payers.map(payer => {
      if (payer.id !== payerId) return payer;
      const newAmount = unpurchasedItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
      return { ...payer, selectedItemIds: allItemIds, amount: newAmount };
    }));
  };

  const handleSplitEvenly = () => {
    const totalAmount = unpurchasedItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const perPerson = totalAmount / payers.length;
    const allItemIds = unpurchasedItems.map(i => i.id);

    setPayers(payers.map((payer, index) => {
      let amount = Number((perPerson + (index === 0 ? totalAmount - perPerson * payers.length : 0)).toFixed(2));
      return {
        ...payer,
        selectedItemIds: allItemIds,
        amount,
      };
    }));
  };

  const handleSmartAssign = () => {
    const itemsCopy = [...unpurchasedItems];
    const newPayers = payers.map(payer => ({ ...payer, selectedItemIds: [], amount: 0 }));

    itemsCopy.sort((a, b) => (b.price * b.quantity) - (a.price * a.quantity));

    itemsCopy.forEach((item, index) => {
      const payerIndex = index % newPayers.length;
      newPayers[payerIndex].selectedItemIds.push(item.id);
      newPayers[payerIndex].amount = Number((newPayers[payerIndex].amount + item.price * item.quantity).toFixed(2));
    });

    setPayers(newPayers);
  };

  const totalSelectedAmount = useMemo(() => {
    return payers.reduce((sum, payer) => sum + payer.amount, 0);
  }, [payers]);

  const totalAmount = useMemo(() => {
    return unpurchasedItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  }, [unpurchasedItems]);

  const allItemsAssigned = useMemo(() => {
    const allSelectedIds = new Set(payers.flatMap(p => p.selectedItemIds));
    return unpurchasedItems.every(item => allSelectedIds.has(item.id));
  }, [payers, unpurchasedItems]);

  const getItemPayers = (itemId: string) => {
    return payers.filter(p => p.selectedItemIds.includes(itemId));
  };

  const handlePay = (payer: Payer) => {
    if (payer.selectedItemIds.length === 0) {
      alert('请选择要支付的菜品');
      return;
    }
    setCurrentPayer(payer);
    setShowPayModal(true);
  };

  const handleConfirmPay = async () => {
    if (!order || !currentPayer) return;

    setIsProcessing(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1500));

      await submitPayment(
        order.id,
        currentPayer.selectedItemIds,
        currentPayer.amount,
        payMethod,
        currentPayer.name
      );

      setPayers(payers.filter(p => p.id !== currentPayer.id));

      addNotification({
        type: 'payment',
        title: '支付成功',
        message: `${currentPayer.name}已支付${formatCurrency(currentPayer.amount)}`,
        relatedId: order.id,
      });

      setShowPayModal(false);
      setCurrentPayer(null);

      if (payers.length === 1) {
        navigate(`/customer/order/${order.id}`);
      }
    } catch (error) {
      alert('支付失败，请重试');
    } finally {
      setIsProcessing(false);
    }
  };

  if (!order) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gray-100 animate-pulse" />
          <p className="text-gray-500">加载订单信息...</p>
        </div>
      </div>
    );
  }

  const remainingAmount = totalAmount - totalSelectedAmount;

  return (
    <div className="min-h-screen bg-gray-50 pb-28">
      <div className="sticky top-0 z-30 bg-white border-b">
        <div className="flex items-center justify-between px-4 py-3">
          <button onClick={() => navigate(-1)} className="p-2 -ml-2">
            <ArrowLeft size={24} className="text-gray-600" />
          </button>
          <h1 className="font-bold font-serif text-lg">AA分账</h1>
          <div className="w-10" />
        </div>
      </div>

      <div className="px-4 py-4 space-y-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary-600 to-primary-800 flex items-center justify-center">
                  <Users size={24} className="text-white" />
                </div>
                <div>
                  <p className="font-bold text-gray-900">{order.tableName}</p>
                  <p className="text-sm text-gray-500">{order.items.length}道菜 · {payers.length}人分账</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm text-gray-500">待付金额</p>
                <p className="text-2xl font-bold text-primary-700">{formatCurrency(totalAmount)}</p>
              </div>
            </div>

            <div className="flex gap-2">
              <Button variant="outline" size="sm" block onClick={handleSplitEvenly}>
                <DollarSign size={14} className="mr-1" />
                平均分摊
              </Button>
              <Button variant="outline" size="sm" block onClick={handleSmartAssign}>
                <Sparkles size={14} className="mr-1" />
                智能分配
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-base">付款人</CardTitle>
            <Button variant="outline" size="sm" onClick={() => setShowAddPayerModal(true)}>
              <UserPlus size={16} className="mr-2" />
              添加
            </Button>
          </CardHeader>
          <CardContent className="pt-2">
            <div className="grid grid-cols-2 gap-3">
              {payers.map(payer => (
                <div
                  key={payer.id}
                  className="p-4 rounded-xl border-2 border-dashed transition-all hover:shadow-md"
                  style={{ borderColor: payer.color.replace('bg-', '').includes('primary') ? '#8B0000' : undefined }}
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <div className={cn('w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-bold', payer.color)}>
                        {payer.name.slice(0, 1)}
                      </div>
                      <span className="font-semibold text-gray-900">{payer.name}</span>
                    </div>
                    {payers.length > 1 && (
                      <button
                        onClick={() => handleRemovePayer(payer.id)}
                        className="text-gray-400 hover:text-red-500"
                      >
                        <Trash2 size={16} />
                      </button>
                    )}
                  </div>
                  <div className="mb-3">
                    <div className="flex items-center justify-between text-sm mb-1">
                      <span className="text-gray-500">已选 {payer.selectedItemIds.length} 道</span>
                      <span className="font-bold text-primary-700">{formatCurrency(payer.amount)}</span>
                    </div>
                    <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className={cn('h-full rounded-full transition-all', payer.color)}
                        style={{ width: `${totalAmount > 0 ? (payer.amount / totalAmount) * 100 : 0}%` }}
                      />
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1"
                      onClick={() => handleSelectAll(payer.id)}
                    >
                      全选
                    </Button>
                    <Button
                      size="sm"
                      className="flex-1"
                      onClick={() => handlePay(payer)}
                      disabled={payer.selectedItemIds.length === 0}
                    >
                      去支付
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base">菜品明细</CardTitle>
              {!allItemsAssigned && (
                <Badge variant="warning">
                  未分配 {formatCurrency(remainingAmount)}
                </Badge>
              )}
              {allItemsAssigned && (
                <Badge variant="success">
                  全部已分配
                </Badge>
              )}
            </div>
          </CardHeader>
          <CardContent className="pt-2 space-y-3">
            {unpurchasedItems.map(item => {
              const itemPayers = getItemPayers(item.id);
              const isAssigned = itemPayers.length > 0;
              const itemTotal = item.price * item.quantity;

              return (
                <div
                  key={item.id}
                  className={cn(
                    'p-4 rounded-xl border transition-all',
                    isAssigned ? 'bg-white border-gray-200' : 'bg-amber-50 border-amber-200'
                  )}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h4 className="font-semibold text-gray-900">{item.dishName}</h4>
                      <div className="flex gap-1 mt-1">
                        {item.selectedSpecs.map((spec, idx) => (
                          <span key={idx} className="text-xs text-gray-500 bg-gray-200 px-2 py-0.5 rounded">
                            {spec.value}
                          </span>
                        ))}
                      </div>
                      {item.remark && (
                        <p className="text-xs text-gray-400 mt-1">备注：{item.remark}</p>
                      )}
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-gray-900">{formatCurrency(itemTotal)}</p>
                      <p className="text-sm text-gray-500">×{item.quantity}</p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {payers.map(payer => {
                      const isSelected = payer.selectedItemIds.includes(item.id);
                      return (
                        <button
                          key={payer.id}
                          className={cn(
                            'px-3 py-1.5 rounded-lg border-2 text-sm font-medium transition-all flex items-center gap-1.5',
                            isSelected
                              ? `${payer.color} text-white border-transparent`
                              : 'bg-white text-gray-600 border-gray-200 hover:border-gray-300'
                          )}
                          onClick={() => handleToggleItem(payer.id, item.id)}
                        >
                          {isSelected && <Check size={14} />}
                          {payer.name}
                        </button>
                      );
                    })}
                  </div>

                  {isAssigned && (
                    <div className="mt-3 pt-3 border-t border-gray-100">
                      <div className="flex items-center gap-2 text-xs text-gray-500">
                        <span>已分配给：</span>
                        {itemPayers.map(p => (
                          <span key={p.id} className={cn('px-2 py-0.5 rounded text-white', p.color)}>
                            {p.name}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </CardContent>
        </Card>

        {payers.some(p => p.selectedItemIds.length > 0) && (
          <Card className="border-2 border-primary-200 bg-primary-50">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <p className="text-sm text-gray-500">已分配总额</p>
                  <p className="text-2xl font-bold text-primary-700">{formatCurrency(totalSelectedAmount)}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-500">剩余未分配</p>
                  <p className={cn(
                    'text-2xl font-bold',
                    remainingAmount === 0 ? 'text-green-600' : 'text-amber-600'
                  )}>
                    {formatCurrency(remainingAmount)}
                  </p>
                </div>
              </div>
              <div className="h-3 bg-white rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-primary-600 to-gold-500 rounded-full transition-all duration-500"
                  style={{ width: `${totalAmount > 0 ? (totalSelectedAmount / totalAmount) * 100 : 0}%` }}
                />
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      <Modal
        open={showAddPayerModal}
        onClose={() => setShowAddPayerModal(false)}
        title="添加付款人"
      >
        <div className="space-y-4">
          <Input
            label="姓名"
            value={newPayerName}
            onChange={(e) => setNewPayerName(e.target.value)}
            placeholder="请输入付款人姓名"
            autoFocus
          />
          <div className="flex justify-end gap-3">
            <Button variant="outline" onClick={() => setShowAddPayerModal(false)}>
              取消
            </Button>
            <Button onClick={handleAddPayer}>
              添加
            </Button>
          </div>
        </div>
      </Modal>

      <Modal
        open={showPayModal}
        onClose={() => setShowPayModal(false)}
        title="确认支付"
      >
        {currentPayer && (
          <div className="space-y-6">
            <div className="text-center py-6">
              <div className={cn('w-20 h-20 mx-auto mb-4 rounded-full flex items-center justify-center', currentPayer.color)}>
                <QrCode size={40} className="text-white" />
              </div>
              <p className="text-gray-500 mb-2">{currentPayer.name} 应付金额</p>
              <p className="text-4xl font-bold text-primary-700 font-serif">
                {formatCurrency(currentPayer.amount)}
              </p>
            </div>

            <Select
              label="支付方式"
              value={payMethod}
              onChange={(e) => setPayMethod(e.target.value as PaymentMethod)}
            >
              <option value="wechat">微信支付</option>
              <option value="alipay">支付宝</option>
              <option value="cash">现金</option>
            </Select>

            <div className="p-4 bg-gray-50 rounded-xl">
              <p className="text-sm text-gray-500 mb-2">支付菜品</p>
              <div className="space-y-1">
                {currentPayer.selectedItemIds.slice(0, 3).map(itemId => {
                  const item = unpurchasedItems.find(i => i.id === itemId);
                  return item ? (
                    <div key={itemId} className="flex justify-between text-sm">
                      <span>{item.dishName} × {item.quantity}</span>
                      <span>{formatCurrency(item.price * item.quantity)}</span>
                    </div>
                  ) : null;
                })}
                {currentPayer.selectedItemIds.length > 3 && (
                  <p className="text-xs text-gray-400 text-center">
                    ...还有 {currentPayer.selectedItemIds.length - 3} 道菜
                  </p>
                )}
              </div>
            </div>

            <Button
              block
              size="lg"
              onClick={handleConfirmPay}
              loading={isProcessing}
            >
              <CheckCircle2 size={18} className="mr-2" />
              确认支付 {formatCurrency(currentPayer.amount)}
            </Button>
          </div>
        )}
      </Modal>
    </div>
  );
};
