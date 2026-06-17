import { create } from 'zustand';
import type { Order, CookingStatus, OrderStatus } from '../types';
import { storage } from '../utils/storage';

interface KitchenStore {
  orders: Order[];
  loadOrders: () => void;
  updateItemStatus: (orderId: string, itemId: string, status: CookingStatus) => void;
  updateItemCookingStatus: (orderId: string, itemId: string, status: CookingStatus) => void;
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
  getPendingOrders: () => Order[];
  getCookingOrders: () => Order[];
  getReadyOrders: () => Order[];
  hasNewOrders: () => boolean;
  startRealTimeUpdates: () => () => void;
  stopRealTimeUpdates: () => void;
}

export const useKitchenStore = create<KitchenStore>((set, get) => ({
  orders: [],

  loadOrders: () => {
    const allOrders = storage.get<Order[]>(storage.keys.ORDERS, []);
    const activeOrders = allOrders.filter(o =>
      o.status === 'pending' || o.status === 'confirmed' || o.status === 'cooking' || o.status === 'ready'
    );
    set({
      orders: activeOrders.sort((a, b) =>
        new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
      )
    });
  },

  updateItemStatus: (orderId, itemId, status) => {
    get().updateItemCookingStatus(orderId, itemId, status);
  },

  updateItemCookingStatus: (orderId, itemId, status) => {
    const allOrders = storage.get<Order[]>(storage.keys.ORDERS, []);
    const updatedOrders = allOrders.map(order => {
      if (order.id !== orderId) return order;
      const updatedItems = order.items.map(item =>
        item.id === itemId ? { ...item, cookingStatus: status } : item
      );

      const allReady = updatedItems.every(i => i.cookingStatus === 'ready' || i.cookingStatus === 'served');
      const allCooking = updatedItems.some(i => i.cookingStatus === 'cooking');
      const allPending = updatedItems.every(i => i.cookingStatus === 'pending');

      let orderStatus = order.status;
      if (allReady) orderStatus = 'ready';
      else if (allCooking) orderStatus = 'cooking';
      else if (!allPending) orderStatus = 'cooking';

      return {
        ...order,
        items: updatedItems,
        status: orderStatus,
        updatedAt: new Date().toISOString(),
      };
    });
    storage.set(storage.keys.ORDERS, updatedOrders);
    get().loadOrders();
  },

  updateOrderStatus: (orderId, status) => {
    const allOrders = storage.get<Order[]>(storage.keys.ORDERS, []);
    const updatedOrders = allOrders.map(order =>
      order.id === orderId
        ? { ...order, status, updatedAt: new Date().toISOString() }
        : order
    );
    storage.set(storage.keys.ORDERS, updatedOrders);
    get().loadOrders();
  },

  getPendingOrders: () => get().orders.filter(o =>
    o.status === 'pending' || o.status === 'confirmed'
  ),

  getCookingOrders: () => get().orders.filter(o => o.status === 'cooking'),

  getReadyOrders: () => get().orders.filter(o => o.status === 'ready'),

  hasNewOrders: () => get().orders.some(o => o.status === 'pending'),

  startRealTimeUpdates: () => {
    const interval = setInterval(() => {
      get().loadOrders();
    }, 2000);
    return () => clearInterval(interval);
  },

  stopRealTimeUpdates: () => { },
}));
