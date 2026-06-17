import { storage } from '../utils/storage';
import {
  seedFloors,
  seedTables,
  seedCategories,
  seedDishes,
  seedOrders,
  seedReservations,
  seedDailyReports,
  seedDishSalesRank,
  seedTableTurnoverStats,
} from './seedData';

export const initializeData = (): void => {
  if (storage.get(storage.keys.INITIALIZED, false)) {
    return;
  }

  storage.set(storage.keys.FLOORS, seedFloors);
  storage.set(storage.keys.TABLES, seedTables);
  storage.set(storage.keys.CATEGORIES, seedCategories);
  storage.set(storage.keys.DISHES, seedDishes);
  storage.set(storage.keys.ORDERS, seedOrders);
  storage.set(storage.keys.RESERVATIONS, seedReservations);
  storage.set(storage.keys.DAILY_REPORTS, seedDailyReports);
  storage.set(storage.keys.DISH_RANK, seedDishSalesRank);
  storage.set(storage.keys.TABLE_STATS, seedTableTurnoverStats);
  storage.set(storage.keys.NOTIFICATIONS, []);
  storage.set(storage.keys.INITIALIZED, true);
};

export const resetData = (): void => {
  storage.clear();
  initializeData();
};
