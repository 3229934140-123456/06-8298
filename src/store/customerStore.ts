import { create } from 'zustand';
import type { CartItem, Dish, CustomerSession, Order, Payment, OrderItem, CookingStatus, SelectedSpec } from '../types';
import { storage } from '../utils/storage';
import { generateId, calculateCartTotal } from '../utils/format';

interface CustomerStore {
  session: CustomerSession | null;
  cart: CartItem[];
  currentOrder: Order | null;
  orders: Order[];

  initSession: (tableId: string, tableName: string) => void;
  clearSession: () => void;

  addToCart: (item: Omit<CartItem, 'id'>) => void;
  updateQuantity: (cartItemId: string, quantity: number) => void;
  updateCartItemRemark: (cartItemId: string, remark: string) => void;
  removeFromCart: (cartItemId: string) => void;
  clearCart: () => void;

  submitOrder: (tableId: string, tableName: string, remark: string) => string;
  loadOrders: () => void;
  getOrderById: (orderId: string) => Order | undefined;
  updateOrderItemStatus: (orderId: string, itemId: string, status: CookingStatus) => void;

  submitPayment: (orderId: string, orderItemIds: string[], amount: number, payMethod: Payment['payMethod'], payerName: string) => Payment;

  getCartTotal: () => number;
  getCartCount: () => number;
}

export const useCustomerStore = create<CustomerStore>((set, get) => ({
  session: null,
  cart: [],
  currentOrder: null,
  orders: [],

  initSession: (tableId, tableName) => {
    const sessionKey = storage.keys.SESSION_PREFIX + tableId;
    let session = storage.get<CustomerSession | null>(sessionKey, null);

    if (!session || new Date(session.expiredAt) < new Date()) {
      session = {
        id: `session-${generateId()}`,
        tableId,
        tableName,
        qrCodeToken: generateId(),
        expiredAt: new Date(Date.now() + 4 * 60 * 60 * 1000).toISOString(),
        createdAt: new Date().toISOString(),
      };
      storage.set(sessionKey, session);
    }

    const cartKey = storage.keys.CART_PREFIX + session.id;
    const cart = storage.get<CartItem[]>(cartKey, []);

    set({ session, cart });
  },

  clearSession: () => {
    const session = get().session;
    if (session) {
      storage.remove(storage.keys.SESSION_PREFIX + session.tableId);
      storage.remove(storage.keys.CART_PREFIX + session.id);
    }
    set({ session: null, cart: [], currentOrder: null });
  },

  addToCart: (item) => {
    const newItem: CartItem = {
      ...item,
      id: `cart-${generateId()}`,
    };

    const existingIndex = get().cart.findIndex(
      c => c.dishId === item.dishId &&
        JSON.stringify(c.selectedSpecs) === JSON.stringify(item.selectedSpecs) &&
        c.remark === item.remark
    );

    let newCart: CartItem[];
    if (existingIndex >= 0) {
      newCart = [...get().cart];
      newCart[existingIndex] = {
        ...newCart[existingIndex],
        quantity: newCart[existingIndex].quantity + item.quantity,
      };
    } else {
      newCart = [...get().cart, newItem];
    }

    const session = get().session;
    if (session) {
      storage.set(storage.keys.CART_PREFIX + session.id, newCart);
    }
    set({ cart: newCart });
  },

  updateQuantity: (cartItemId, quantity) => {
    if (quantity <= 0) {
      get().removeFromCart(cartItemId);
      return;
    }
    const newCart = get().cart.map(item =>
      item.id === cartItemId ? { ...item, quantity } : item
    );
    const session = get().session;
    if (session) {
      storage.set(storage.keys.CART_PREFIX + session.id, newCart);
    }
    set({ cart: newCart });
  },

  updateCartItemRemark: (cartItemId, remark) => {
    const newCart = get().cart.map(item =>
      item.id === cartItemId ? { ...item, remark } : item
    );
    const session = get().session;
    if (session) {
      storage.set(storage.keys.CART_PREFIX + session.id, newCart);
    }
    set({ cart: newCart });
  },

  removeFromCart: (cartItemId) => {
    const newCart = get().cart.filter(item => item.id !== cartItemId);
    const session = get().session;
    if (session) {
      storage.set(storage.keys.CART_PREFIX + session.id, newCart);
    }
    set({ cart: newCart });
  },

  clearCart: () => {
    const session = get().session;
    if (session) {
      storage.remove(storage.keys.CART_PREFIX + session.id);
    }
    set({ cart: [] });
  },

  submitOrder: (tableId, tableName, remark) => {
    const { cart, session } = get();
    if (cart.length === 0 || !session) {
      throw new Error('购物车为空或会话无效');
    }

    const orderId = `order-${generateId()}`;
    const items: OrderItem[] = cart.map(item => ({
      id: `item-${generateId()}`,
      orderId,
      dishId: item.dishId,
      dishName: item.dishName,
      dishImage: item.dishImage,
      price: item.price,
      quantity: item.quantity,
      selectedSpecs: item.selectedSpecs,
      cookingStatus: 'pending' as const,
      remark: item.remark,
    }));

    const totalAmount = calculateCartTotal(cart);

    const order: Order = {
      id: orderId,
      tableId,
      tableName,
      sessionId: session.id,
      totalAmount,
      status: 'pending',
      remark,
      items,
      payments: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const allOrders = storage.get<Order[]>(storage.keys.ORDERS, []);
    allOrders.unshift(order);
    storage.set(storage.keys.ORDERS, allOrders);

    set({ currentOrder: order, orders: [order, ...get().orders] });
    get().clearCart();

    return orderId;
  },

  loadOrders: () => {
    const allOrders = storage.get<Order[]>(storage.keys.ORDERS, []);
    set({ orders: allOrders });
  },

  getOrderById: (orderId) => {
    const allOrders = storage.get<Order[]>(storage.keys.ORDERS, []);
    return allOrders.find(o => o.id === orderId);
  },

  updateOrderItemStatus: (orderId, itemId, status) => {
    const allOrders = storage.get<Order[]>(storage.keys.ORDERS, []);
    const orders = allOrders.map(order => {
      if (order.id !== orderId) return order;
      return {
        ...order,
        items: order.items.map(item =>
          item.id === itemId ? { ...item, cookingStatus: status } : item
        ),
        updatedAt: new Date().toISOString(),
      };
    });
    storage.set(storage.keys.ORDERS, orders);

    set(state => ({
      orders: state.orders.map(order =>
        order.id === orderId
          ? {
            ...order,
            items: order.items.map(item =>
              item.id === itemId ? { ...item, cookingStatus: status } : item
            ),
          }
          : order
      ),
      currentOrder: state.currentOrder?.id === orderId
        ? {
          ...state.currentOrder,
          items: state.currentOrder.items.map(item =>
            item.id === itemId ? { ...item, cookingStatus: status } : item
          ),
        }
        : state.currentOrder,
    }));
  },

  submitPayment: (orderId, orderItemIds, amount, payMethod, payerName) => {
    const session = get().session;

    const payment: Payment = {
      id: `pay-${generateId()}`,
      orderId,
      sessionId: session?.id || '',
      orderItemIds,
      amount,
      payMethod,
      status: 'paid',
      payerName,
      paidAt: new Date().toISOString(),
    };

    const allOrders = storage.get<Order[]>(storage.keys.ORDERS, []);
    const orders = allOrders.map(order => {
      if (order.id !== orderId) return order;
      const newPayments = [...order.payments, payment];
      const totalPaid = newPayments.reduce((sum, p) => sum + p.amount, 0);
      const isFullyPaid = totalPaid >= order.totalAmount - 0.01;
      return {
        ...order,
        payments: newPayments,
        status: isFullyPaid ? 'completed' : order.status,
        updatedAt: new Date().toISOString(),
      };
    });
    storage.set(storage.keys.ORDERS, orders);

    const updatedOrder = orders.find(o => o.id === orderId);
    set(state => ({
      orders: state.orders.map(order =>
        order.id === orderId
          ? updatedOrder || { ...order, payments: [...order.payments, payment] }
          : order
      ),
      currentOrder: state.currentOrder?.id === orderId
        ? updatedOrder || { ...state.currentOrder, payments: [...state.currentOrder.payments, payment] }
        : state.currentOrder,
    }));

    return payment;
  },

  getCartTotal: () => calculateCartTotal(get().cart),
  getCartCount: () => get().cart.reduce((sum, item) => sum + item.quantity, 0),
}));
