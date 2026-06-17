import { format } from 'date-fns';
import { zhCN } from 'date-fns/locale';
import type { TableStatus, OrderStatus, CookingStatus, PaymentStatus, PaymentMethod } from '../types';

export const formatCurrency = (amount: number): string => {
  return `¥${amount.toFixed(2)}`;
};

export const formatDate = (date: string | Date, pattern = 'yyyy-MM-dd'): string => {
  const d = typeof date === 'string' ? new Date(date) : date;
  return format(d, pattern, { locale: zhCN });
};

export const formatDateTime = (date: string | Date): string => {
  return formatDate(date, 'yyyy-MM-dd HH:mm');
};

export const formatTime = (date: string | Date): string => {
  return formatDate(date, 'HH:mm');
};

export const formatPhone = (phone: string): string => {
  return phone.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2');
};

export const tableStatusLabel: Record<TableStatus, string> = {
  available: '空闲',
  reserved: '已预订',
  occupied: '用餐中',
  cleaning: '清洁中',
};

export const tableStatusColor: Record<TableStatus, string> = {
  available: '#2F4F4F',
  reserved: '#FF8C00',
  occupied: '#8B0000',
  cleaning: '#708090',
};

export const orderStatusLabel: Record<OrderStatus, string> = {
  pending: '待确认',
  confirmed: '已确认',
  cooking: '制作中',
  ready: '已出餐',
  completed: '已完成',
  cancelled: '已取消',
};

export const cookingStatusLabel: Record<CookingStatus, string> = {
  pending: '待处理',
  cooking: '制作中',
  ready: '已出餐',
  served: '已上桌',
};

export const cookingStatusColor: Record<CookingStatus, string> = {
  pending: '#9CA3AF',
  cooking: '#FF8C00',
  ready: '#2F4F4F',
  served: '#8B0000',
};

export const paymentStatusLabel: Record<PaymentStatus, string> = {
  pending: '待支付',
  paid: '已支付',
  failed: '支付失败',
  refunded: '已退款',
};

export const paymentMethodLabel: Record<PaymentMethod, string> = {
  wechat: '微信支付',
  alipay: '支付宝',
  cash: '现金',
  card: '银行卡',
};

export const orderStatusColor: Record<OrderStatus, string> = {
  pending: '#9CA3AF',
  confirmed: '#FF8C00',
  cooking: '#8B0000',
  ready: '#2F4F4F',
  completed: '#10B981',
  cancelled: '#EF4444',
};

export const generateId = (): string => {
  return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
};

export const calculateCartTotal = (items: { price: number; quantity: number }[]): number => {
  return items.reduce((sum, item) => sum + item.price * item.quantity, 0);
};
