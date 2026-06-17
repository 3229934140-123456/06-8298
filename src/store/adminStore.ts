import { create } from 'zustand';
import type {
  Floor, Table, Category, Dish, Order, Reservation,
  DailyReport, DishSalesRank, TableTurnoverStat, TableShape, TableStatus, CategorySales,
} from '../types';
import { storage } from '../utils/storage';
import { generateId } from '../utils/format';

interface AdminStore {
  floors: Floor[];
  tables: Table[];
  categories: Category[];
  dishes: Dish[];
  orders: Order[];
  reservations: Reservation[];
  dailyReports: DailyReport[];
  dishSalesRank: DishSalesRank[];
  categorySales: CategorySales[];
  tableTurnoverStats: TableTurnoverStat[];
  selectedFloorId: string | null;
  selectedTableId: string | null;

  loadAll: () => void;
  loadFloors: () => void;
  loadTables: () => void;
  loadCategories: () => void;
  loadDishes: () => void;
  loadOrders: () => void;
  loadReservations: () => void;
  loadReports: () => void;

  createTable: (table: Omit<Table, 'id' | 'createdAt'>) => void;
  updateTable: (tableId: string, updates: Partial<Table>) => void;
  deleteTable: (tableId: string) => void;

  createCategory: (category: Omit<Category, 'id' | 'createdAt'>) => void;
  updateCategory: (catId: string, updates: Partial<Category>) => void;
  deleteCategory: (catId: string) => void;

  createDish: (dish: Omit<Dish, 'id' | 'createdAt'>) => void;
  updateDish: (dishId: string, updates: Partial<Dish>) => void;
  deleteDish: (dishId: string) => void;

  updateOrder: (orderId: string, updates: Partial<Order>) => void;
  updateOrderStatus: (orderId: string, status: Order['status']) => void;

  createReservation: (res: Omit<Reservation, 'id' | 'createdAt' | 'confirmationSent' | 'reminderSent'>) => void;
  updateReservation: (resId: string, updates: Partial<Reservation>) => void;
  deleteReservation: (resId: string) => void;

  updateFloor: (floorId: string, updates: Partial<Floor>) => void;

  setSelectedFloor: (floorId: string | null) => void;
  setSelectedTable: (tableId: string | null) => void;

  getTablesByFloor: (floorId: string) => Table[];
  getDishesByCategory: (categoryId: string) => Dish[];
}

export const useAdminStore = create<AdminStore>((set, get) => ({
  floors: [],
  tables: [],
  categories: [],
  dishes: [],
  orders: [],
  reservations: [],
  dailyReports: [],
  dishSalesRank: [],
  categorySales: [],
  tableTurnoverStats: [],
  selectedFloorId: null,
  selectedTableId: null,

  loadAll: () => {
    get().loadFloors();
    get().loadTables();
    get().loadCategories();
    get().loadDishes();
    get().loadOrders();
    get().loadReservations();
    get().loadReports();
  },

  loadFloors: () => {
    const floors = storage.get(storage.keys.FLOORS, []);
    set({ floors });
    if (floors.length > 0 && !get().selectedFloorId) {
      set({ selectedFloorId: floors[0].id });
    }
  },

  loadTables: () => {
    set({ tables: storage.get(storage.keys.TABLES, []) });
  },

  loadCategories: () => {
    set({ categories: storage.get(storage.keys.CATEGORIES, []) });
  },

  loadDishes: () => {
    set({ dishes: storage.get(storage.keys.DISHES, []) });
  },

  loadOrders: () => {
    set({ orders: storage.get(storage.keys.ORDERS, []) });
  },

  loadReservations: () => {
    set({ reservations: storage.get(storage.keys.RESERVATIONS, []) });
  },

  loadReports: () => {
    set({
      dailyReports: storage.get(storage.keys.DAILY_REPORTS, []),
      dishSalesRank: storage.get(storage.keys.DISH_RANK, []),
      categorySales: storage.get(storage.keys.CATEGORY_SALES, []),
      tableTurnoverStats: storage.get(storage.keys.TABLE_STATS, []),
    });
  },

  createTable: (table) => {
    const newTable: Table = {
      ...table,
      id: `table-${generateId()}`,
      createdAt: new Date().toISOString(),
    };
    const tables = [...get().tables, newTable];
    storage.set(storage.keys.TABLES, tables);
    set({ tables });
  },

  updateTable: (tableId, updates) => {
    const tables = get().tables.map(t =>
      t.id === tableId ? { ...t, ...updates } : t
    );
    storage.set(storage.keys.TABLES, tables);
    set({ tables });
  },

  deleteTable: (tableId) => {
    const tables = get().tables.filter(t => t.id !== tableId);
    storage.set(storage.keys.TABLES, tables);
    set({ tables, selectedTableId: get().selectedTableId === tableId ? null : get().selectedTableId });
  },

  createCategory: (category) => {
    const newCategory: Category = {
      ...category,
      id: `category-${generateId()}`,
      createdAt: new Date().toISOString(),
    };
    const categories = [...get().categories, newCategory];
    storage.set(storage.keys.CATEGORIES, categories);
    set({ categories });
  },

  updateCategory: (catId, updates) => {
    const categories = get().categories.map(c =>
      c.id === catId ? { ...c, ...updates } : c
    );
    storage.set(storage.keys.CATEGORIES, categories);
    set({ categories });
  },

  deleteCategory: (catId) => {
    const categories = get().categories.filter(c => c.id !== catId);
    storage.set(storage.keys.CATEGORIES, categories);
    set({ categories });
  },

  createDish: (dish) => {
    const newDish: Dish = {
      ...dish,
      id: `dish-${generateId()}`,
      createdAt: new Date().toISOString(),
    };
    const dishes = [...get().dishes, newDish];
    storage.set(storage.keys.DISHES, dishes);
    set({ dishes });
  },

  updateDish: (dishId, updates) => {
    const dishes = get().dishes.map(d =>
      d.id === dishId ? { ...d, ...updates } : d
    );
    storage.set(storage.keys.DISHES, dishes);
    set({ dishes });
  },

  deleteDish: (dishId) => {
    const dishes = get().dishes.filter(d => d.id !== dishId);
    storage.set(storage.keys.DISHES, dishes);
    set({ dishes });
  },

  updateOrder: (orderId, updates) => {
    const orders = get().orders.map(o =>
      o.id === orderId ? { ...o, ...updates, updatedAt: new Date().toISOString() } : o
    );
    storage.set(storage.keys.ORDERS, orders);
    set({ orders });
  },

  updateOrderStatus: (orderId, status) => {
    get().updateOrder(orderId, { status });
  },

  createReservation: (res) => {
    const newRes: Reservation = {
      ...res,
      id: `res-${generateId()}`,
      createdAt: new Date().toISOString(),
      confirmationSent: false,
      reminderSent: false,
    };
    const reservations = [...get().reservations, newRes];
    storage.set(storage.keys.RESERVATIONS, reservations);
    set({ reservations });
  },

  updateReservation: (resId, updates) => {
    const reservations = get().reservations.map(r =>
      r.id === resId ? { ...r, ...updates } : r
    );
    storage.set(storage.keys.RESERVATIONS, reservations);
    set({ reservations });
  },

  deleteReservation: (resId) => {
    const reservations = get().reservations.filter(r => r.id !== resId);
    storage.set(storage.keys.RESERVATIONS, reservations);
    set({ reservations });
  },

  updateFloor: (floorId, updates) => {
    const floors = get().floors.map(f =>
      f.id === floorId ? { ...f, ...updates } : f
    );
    storage.set(storage.keys.FLOORS, floors);
    set({ floors });
  },

  setSelectedFloor: (floorId) => set({ selectedFloorId: floorId }),
  setSelectedTable: (tableId) => set({ selectedTableId: tableId }),

  getTablesByFloor: (floorId) => get().tables.filter(t => t.floorId === floorId),
  getDishesByCategory: (categoryId) => get().dishes.filter(d => d.categoryId === categoryId),
}));
