import { create } from 'zustand';
import type { Notification, UserRole } from '../types';
import { storage } from '../utils/storage';
import { generateId } from '../utils/format';

interface NotificationStore {
  notifications: Notification[];
  loadNotifications: (role?: UserRole) => void;
  addNotification: (notification: Omit<Notification, 'id' | 'read' | 'createdAt'>) => void;
  markAsRead: (notificationId: string) => void;
  markAllAsRead: (role?: UserRole) => void;
  getUnreadCount: (role: UserRole) => number;
  deleteNotification: (notificationId: string) => void;
  clearAll: () => void;
  sendReservationConfirmation: (reservationId: string, customerName: string, reserveTime: string) => void;
  sendReservationReminder: (reservationId: string, customerName: string, reserveTime: string) => void;
  sendOrderNotification: (orderId: string, tableName: string, amount: number) => void;
  sendPaymentNotification: (orderId: string, amount: number, payer: string) => void;
}

export const useNotificationStore = create<NotificationStore>((set, get) => ({
  notifications: [],

  loadNotifications: (role) => {
    const all = storage.get<Notification[]>(storage.keys.NOTIFICATIONS, []);
    const filtered = role 
      ? all.filter(n => n.targetRole === role || n.targetRole === 'all')
      : all;
    set({ notifications: filtered.sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )});
  },

  addNotification: (notification) => {
    const newNotification: Notification = {
      ...notification,
      id: `notif-${generateId()}`,
      read: false,
      createdAt: new Date().toISOString(),
    };
    const all = storage.get<Notification[]>(storage.keys.NOTIFICATIONS, []);
    all.unshift(newNotification);
    storage.set(storage.keys.NOTIFICATIONS, all);
    
    if (notification.targetRole === 'admin' || notification.targetRole === 'all') {
      get().loadNotifications('admin');
    }
    if (notification.targetRole === 'kitchen' || notification.targetRole === 'all') {
      get().loadNotifications('kitchen');
    }
  },

  markAsRead: (notificationId) => {
    const all = storage.get<Notification[]>(storage.keys.NOTIFICATIONS, []);
    const updated = all.map(n => 
      n.id === notificationId ? { ...n, read: true } : n
    );
    storage.set(storage.keys.NOTIFICATIONS, updated);
    set(state => ({
      notifications: state.notifications.map(n =>
        n.id === notificationId ? { ...n, read: true } : n
      ),
    }));
  },

  markAllAsRead: (role) => {
    const all = storage.get<Notification[]>(storage.keys.NOTIFICATIONS, []);
    const updated = role 
      ? all.map(n => 
          (n.targetRole === role || n.targetRole === 'all') ? { ...n, read: true } : n
        )
      : all.map(n => ({ ...n, read: true }));
    storage.set(storage.keys.NOTIFICATIONS, updated);
    set(state => ({
      notifications: state.notifications.map(n => ({ ...n, read: true })),
    }));
  },

  getUnreadCount: (role) => {
    return get().notifications.filter(n => 
      !n.read && (n.targetRole === role || n.targetRole === 'all')
    ).length;
  },

  deleteNotification: (notificationId) => {
    const all = storage.get<Notification[]>(storage.keys.NOTIFICATIONS, []);
    const updated = all.filter(n => n.id !== notificationId);
    storage.set(storage.keys.NOTIFICATIONS, updated);
    set(state => ({
      notifications: state.notifications.filter(n => n.id !== notificationId),
    }));
  },

  clearAll: () => {
    const all = storage.get<Notification[]>(storage.keys.NOTIFICATIONS, []);
    const updated = all.filter(n => !n.read);
    storage.set(storage.keys.NOTIFICATIONS, updated);
    set(state => ({
      notifications: state.notifications.filter(n => !n.read),
    }));
  },

  sendReservationConfirmation: (reservationId, customerName, reserveTime) => {
    get().addNotification({
      type: 'reservation',
      title: '预订确认',
      message: `${customerName}，您的预订已确认。用餐时间：${reserveTime}`,
      targetRole: 'customer',
      relatedId: reservationId,
    });
    get().addNotification({
      type: 'reservation',
      title: '新预订已确认',
      message: `预订 ${customerName} 已确认，时间：${reserveTime}`,
      targetRole: 'admin',
      relatedId: reservationId,
    });
  },

  sendReservationReminder: (reservationId, customerName, reserveTime) => {
    get().addNotification({
      type: 'reminder',
      title: '用餐提醒',
      message: `${customerName}，您的预订将在1小时后开始。用餐时间：${reserveTime}`,
      targetRole: 'customer',
      relatedId: reservationId,
    });
  },

  sendOrderNotification: (orderId, tableName, amount) => {
    get().addNotification({
      type: 'order',
      title: '新订单',
      message: `${tableName} 桌新订单，金额 ¥${amount}`,
      targetRole: 'kitchen',
      relatedId: orderId,
    });
    get().addNotification({
      type: 'order',
      title: '新订单',
      message: `${tableName} 桌新订单，金额 ¥${amount}`,
      targetRole: 'admin',
      relatedId: orderId,
    });
  },

  sendPaymentNotification: (orderId, amount, payer) => {
    get().addNotification({
      type: 'payment',
      title: '支付成功',
      message: `${payer} 支付成功，金额 ¥${amount}`,
      targetRole: 'admin',
      relatedId: orderId,
    });
  },
}));
