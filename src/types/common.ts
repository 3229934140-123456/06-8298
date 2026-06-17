export type TableStatus = 'available' | 'reserved' | 'occupied' | 'cleaning';

export type OrderStatus = 'pending' | 'confirmed' | 'cooking' | 'ready' | 'completed' | 'cancelled';

export type CookingStatus = 'pending' | 'cooking' | 'ready' | 'served';

export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'refunded';

export type PaymentMethod = 'wechat' | 'alipay' | 'cash' | 'card';

export type TableShape = 'round' | 'square' | 'rectangle';

export type UserRole = 'admin' | 'kitchen' | 'customer';

export type ReservationStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled';

export type NotificationType = 'reservation' | 'order' | 'payment' | 'reminder' | 'service';

export type BadgeVariant = 'primary' | 'success' | 'warning' | 'danger' | 'secondary' | 'outline';

export type ButtonVariant = 'primary' | 'secondary' | 'success' | 'warning' | 'danger' | 'outline' | 'ghost' | 'gold';

export interface DishSpecOption {
  id: string;
  name: string;
  priceChange: number;
}

export interface DishSpec {
  id: string;
  name: string;
  type: 'single' | 'multiple';
  required: boolean;
  options: DishSpecOption[];
}

export interface SelectedSpec {
  name: string;
  value: string;
  priceChange: number;
}

export interface Floor {
  id: string;
  name: string;
  floorNumber: number;
  description?: string;
  layoutConfig: LayoutConfig;
  createdAt: string;
}

export interface LayoutConfig {
  width: number;
  height: number;
  gridSize: number;
}

export interface Table {
  id: string;
  floorId: string;
  name: string;
  capacity: number;
  status: TableStatus;
  positionX: number;
  positionY: number;
  width: number;
  height: number;
  shape: TableShape;
  createdAt: string;
}

export interface Category {
  id: string;
  name: string;
  description: string;
  sortOrder: number;
  icon?: string;
  createdAt: string;
}

export interface Dish {
  id: string;
  categoryId: string;
  name: string;
  description: string;
  price: number;
  image: string;
  isAvailable: boolean;
  sortOrder: number;
  specs: DishSpec[];
  createdAt: string;
}

export interface CustomerSession {
  id: string;
  tableId: string;
  tableName: string;
  qrCodeToken: string;
  expiredAt: string;
  createdAt: string;
}

export interface OrderItem {
  id: string;
  orderId: string;
  dishId: string;
  dishName: string;
  dishImage: string;
  price: number;
  quantity: number;
  selectedSpecs: SelectedSpec[];
  cookingStatus: CookingStatus;
  remark: string;
  assignedTo?: string;
}

export interface Order {
  id: string;
  tableId: string;
  tableName: string;
  sessionId: string;
  totalAmount: number;
  status: OrderStatus;
  remark: string;
  items: OrderItem[];
  payments: Payment[];
  createdAt: string;
  updatedAt: string;
}

export interface Payment {
  id: string;
  orderId: string;
  sessionId: string;
  orderItemIds: string[];
  amount: number;
  payMethod: PaymentMethod;
  status: PaymentStatus;
  payerName: string;
  paidAt?: string;
}

export interface Reservation {
  id: string;
  tableId: string;
  tableName?: string;
  customerName: string;
  phone: string;
  email?: string;
  reservationDate: string;
  reservationTime: string;
  guestCount: number;
  status: ReservationStatus;
  remark: string;
  confirmationSent: boolean;
  reminderSent: boolean;
  createdAt: string;
}

export interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  content?: string;
  targetRole?: UserRole | 'all';
  relatedId?: string;
  targetId?: string;
  read: boolean;
  createdAt: string;
}

export interface CartItem {
  id: string;
  dishId: string;
  dishName: string;
  dishImage: string;
  price: number;
  quantity: number;
  selectedSpecs: SelectedSpec[];
  remark: string;
}

export interface DailyReport {
  date: string;
  totalRevenue: number;
  orderCount: number;
  customerCount: number;
  avgOrderAmount: number;
  tableTurnoverRate: number;
  peakHours: string[];
}

export interface DishSalesRank {
  dishId: string;
  dishName: string;
  categoryId: string;
  categoryName: string;
  quantity: number;
  revenue: number;
}

export interface CategorySales {
  categoryId: string;
  categoryName: string;
  quantity: number;
  revenue: number;
}

export interface TableTurnoverStat {
  tableId: string;
  tableName: string;
  turnoverCount: number;
  avgDiningTime: number;
  totalRevenue: number;
}

export interface AuthState {
  isLoggedIn: boolean;
  role: UserRole | null;
  username: string | null;
}
