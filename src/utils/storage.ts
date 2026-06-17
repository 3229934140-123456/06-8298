const STORAGE_KEYS = {
  FLOORS: 'restaurant_floors',
  TABLES: 'restaurant_tables',
  CATEGORIES: 'restaurant_categories',
  DISHES: 'restaurant_dishes',
  ORDERS: 'restaurant_orders',
  RESERVATIONS: 'restaurant_reservations',
  AUTH: 'restaurant_auth',
  CART_PREFIX: 'restaurant_cart_',
  SESSION_PREFIX: 'restaurant_session_',
  NOTIFICATIONS: 'restaurant_notifications',
  DAILY_REPORTS: 'restaurant_daily_reports',
  DISH_RANK: 'restaurant_dish_rank',
  CATEGORY_SALES: 'restaurant_category_sales',
  TABLE_STATS: 'restaurant_table_stats',
  INITIALIZED: 'restaurant_initialized',
} as const;

export const storage = {
  get<T>(key: string, defaultValue: T): T {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : defaultValue;
    } catch {
      return defaultValue;
    }
  },

  set<T>(key: string, value: T): void {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.error('Storage set error:', error);
    }
  },

  remove(key: string): void {
    localStorage.removeItem(key);
  },

  clear(): void {
    Object.values(STORAGE_KEYS).forEach(key => {
      localStorage.removeItem(key);
    });
  },

  keys: STORAGE_KEYS,
};
