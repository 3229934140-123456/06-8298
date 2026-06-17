import type { Floor, Table, Category, Dish, Order, Reservation, DailyReport, DishSalesRank, TableTurnoverStat, DishSpec, DishSpecOption, SelectedSpec, OrderItem } from '../types';
import { format, subDays, addDays, setHours, setMinutes } from 'date-fns';
import { zhCN } from 'date-fns/locale';

const generateId = () => Math.random().toString(36).substring(2, 11);

const now = new Date();

export const seedFloors: Floor[] = [
  {
    id: 'floor-1',
    name: '一楼大厅',
    floorNumber: 1,
    layoutConfig: { width: 800, height: 600, gridSize: 50 },
    createdAt: now.toISOString(),
  },
  {
    id: 'floor-2',
    name: '二楼包厢',
    floorNumber: 2,
    layoutConfig: { width: 800, height: 600, gridSize: 50 },
    createdAt: now.toISOString(),
  },
];

export const seedTables: Table[] = [
  { id: 'table-1', floorId: 'floor-1', name: 'A01', capacity: 4, status: 'available', positionX: 80, positionY: 80, width: 80, height: 80, shape: 'round', createdAt: now.toISOString() },
  { id: 'table-2', floorId: 'floor-1', name: 'A02', capacity: 4, status: 'occupied', positionX: 200, positionY: 80, width: 80, height: 80, shape: 'round', createdAt: now.toISOString() },
  { id: 'table-3', floorId: 'floor-1', name: 'A03', capacity: 6, status: 'reserved', positionX: 320, positionY: 80, width: 100, height: 100, shape: 'round', createdAt: now.toISOString() },
  { id: 'table-4', floorId: 'floor-1', name: 'A04', capacity: 4, status: 'available', positionX: 460, positionY: 80, width: 80, height: 80, shape: 'round', createdAt: now.toISOString() },
  { id: 'table-5', floorId: 'floor-1', name: 'A05', capacity: 4, status: 'cleaning', positionX: 580, positionY: 80, width: 80, height: 80, shape: 'round', createdAt: now.toISOString() },
  { id: 'table-6', floorId: 'floor-1', name: 'B01', capacity: 6, status: 'available', positionX: 80, positionY: 220, width: 100, height: 100, shape: 'square', createdAt: now.toISOString() },
  { id: 'table-7', floorId: 'floor-1', name: 'B02', capacity: 8, status: 'occupied', positionX: 240, positionY: 220, width: 140, height: 100, shape: 'rectangle', createdAt: now.toISOString() },
  { id: 'table-8', floorId: 'floor-1', name: 'B03', capacity: 6, status: 'available', positionX: 440, positionY: 220, width: 100, height: 100, shape: 'square', createdAt: now.toISOString() },
  { id: 'table-9', floorId: 'floor-1', name: 'B04', capacity: 4, status: 'available', positionX: 600, positionY: 220, width: 80, height: 80, shape: 'round', createdAt: now.toISOString() },
  { id: 'table-10', floorId: 'floor-1', name: 'C01', capacity: 10, status: 'reserved', positionX: 150, positionY: 380, width: 180, height: 120, shape: 'rectangle', createdAt: now.toISOString() },
  { id: 'table-11', floorId: 'floor-2', name: 'VIP01', capacity: 12, status: 'available', positionX: 100, positionY: 100, width: 200, height: 140, shape: 'rectangle', createdAt: now.toISOString() },
  { id: 'table-12', floorId: 'floor-2', name: 'VIP02', capacity: 8, status: 'occupied', positionX: 380, positionY: 100, width: 140, height: 100, shape: 'rectangle', createdAt: now.toISOString() },
  { id: 'table-13', floorId: 'floor-2', name: 'VIP03', capacity: 6, status: 'available', positionX: 100, positionY: 300, width: 100, height: 100, shape: 'square', createdAt: now.toISOString() },
  { id: 'table-14', floorId: 'floor-2', name: 'VIP04', capacity: 10, status: 'reserved', positionX: 260, positionY: 300, width: 180, height: 120, shape: 'rectangle', createdAt: now.toISOString() },
  { id: 'table-15', floorId: 'floor-2', name: 'VIP05', capacity: 15, status: 'available', positionX: 500, positionY: 300, width: 220, height: 160, shape: 'rectangle', createdAt: now.toISOString() },
];

export const seedCategories: Category[] = [
  { id: 'cat-1', name: '招牌菜', description: '餐厅招牌必点菜', sortOrder: 1, icon: 'star', createdAt: now.toISOString() },
  { id: 'cat-2', name: '热菜', description: '美味热炒', sortOrder: 2, icon: 'flame', createdAt: now.toISOString() },
  { id: 'cat-3', name: '凉菜', description: '开胃凉菜', sortOrder: 3, icon: 'snowflake', createdAt: now.toISOString() },
  { id: 'cat-4', name: '汤品', description: '滋补汤品', sortOrder: 4, icon: 'soup', createdAt: now.toISOString() },
  { id: 'cat-5', name: '主食', description: '精致主食', sortOrder: 5, icon: 'wheat', createdAt: now.toISOString() },
  { id: 'cat-6', name: '饮品', description: '清爽饮品', sortOrder: 6, icon: 'coffee', createdAt: now.toISOString() },
  { id: 'cat-7', name: '甜点', description: '精美甜点', sortOrder: 7, icon: 'cake', createdAt: now.toISOString() },
  { id: 'cat-8', name: '酒水', description: '精选酒水', sortOrder: 8, icon: 'wine', createdAt: now.toISOString() },
];

const createSpecs = (dishId: string, hasSpicy: boolean, hasExtra: boolean): DishSpec[] => {
  const specs: DishSpec[] = [];
  if (hasSpicy) {
    const options: DishSpecOption[] = [
      { id: `${dishId}-spicy-opt-1`, name: '不辣', priceChange: 0 },
      { id: `${dishId}-spicy-opt-2`, name: '微辣', priceChange: 0 },
      { id: `${dishId}-spicy-opt-3`, name: '中辣', priceChange: 0 },
      { id: `${dishId}-spicy-opt-4`, name: '特辣', priceChange: 0 },
    ];
    specs.push({
      id: `${dishId}-spicy`,
      name: '辣度',
      type: 'single',
      required: true,
      options,
    });
  }
  if (hasExtra) {
    const options: DishSpecOption[] = [
      { id: `${dishId}-extra-opt-1`, name: '不加料', priceChange: 0 },
      { id: `${dishId}-extra-opt-2`, name: '加鸡蛋', priceChange: 3 },
      { id: `${dishId}-extra-opt-3`, name: '加牛肉', priceChange: 8 },
      { id: `${dishId}-extra-opt-4`, name: '加腐竹', priceChange: 2 },
    ];
    specs.push({
      id: `${dishId}-extra`,
      name: '加料',
      type: 'single',
      required: false,
      options,
    });
  }
  return specs;
};

const getDefaultSelectedSpecs = (specs: DishSpec[]): SelectedSpec[] => {
  return specs
    .filter(spec => spec.required || spec.options.length > 0)
    .map(spec => ({
      name: spec.name,
      value: spec.options[0].name,
      priceChange: spec.options[0].priceChange,
    }));
};

const createDish = (id: string, categoryId: string, name: string, desc: string, price: number, img: string, spicy: boolean, extra: boolean, sort: number): Dish => ({
  id,
  categoryId,
  name,
  description: desc,
  price,
  image: `https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=${encodeURIComponent(img)}&image_size=square_hd`,
  isAvailable: true,
  sortOrder: sort,
  specs: createSpecs(id, spicy, extra),
  createdAt: now.toISOString(),
});

export const seedDishes: Dish[] = [
  createDish('dish-1', 'cat-1', '秘制红烧肉', '精选五花肉，慢炖两小时，入口即化', 68, 'chinese braised pork belly food photography', true, false, 1),
  createDish('dish-2', 'cat-1', '宫保鸡丁', '经典川菜，鸡肉嫩滑，花生酥脆', 48, 'kung pao chicken chinese food', true, false, 2),
  createDish('dish-3', 'cat-1', '麻婆豆腐', '麻辣鲜香，豆腐嫩滑，下饭神器', 38, 'mapo tofu sichuan cuisine', true, false, 3),
  createDish('dish-4', 'cat-1', '糖醋里脊', '外酥里嫩，酸甜可口，老少皆宜', 58, 'sweet and sour pork tenderloin', false, false, 4),
  createDish('dish-5', 'cat-1', '清蒸鲈鱼', '新鲜鲈鱼，原汁原味，鲜美无比', 88, 'steamed sea bass chinese style', false, false, 5),
  createDish('dish-6', 'cat-2', '鱼香肉丝', '酸甜微辣，肉丝嫩滑，经典家常菜', 42, 'fish flavored shredded pork', true, false, 1),
  createDish('dish-7', 'cat-2', '回锅肉', '肥瘦相间，豆瓣飘香，川菜经典', 52, 'twice cooked pork belly', true, false, 2),
  createDish('dish-8', 'cat-2', '水煮牛肉', '牛肉滑嫩，麻辣过瘾，川菜代表', 68, 'sichuan boiled beef in chili oil', true, false, 3),
  createDish('dish-9', 'cat-2', '干锅花菜', '爽脆可口，酱香浓郁，下饭好菜', 36, 'dry pot cauliflower chinese', true, true, 4),
  createDish('dish-10', 'cat-2', '蒜蓉西兰花', '清淡健康，蒜香四溢，营养丰富', 32, 'garlic broccoli chinese style', false, false, 5),
  createDish('dish-11', 'cat-3', '凉拌黄瓜', '清爽开胃，酸辣可口', 18, 'chilled cucumber salad chinese', true, false, 1),
  createDish('dish-12', 'cat-3', '口水鸡', '麻辣鲜香，鸡肉滑嫩', 48, 'sichuan saliva cold chicken', true, false, 2),
  createDish('dish-13', 'cat-3', '皮蛋豆腐', '清凉爽口，开胃解腻', 22, 'century egg with tofu', false, false, 3),
  createDish('dish-14', 'cat-3', '凉拌木耳', '口感爽脆，营养健康', 26, 'cold wood ear mushroom salad', false, false, 4),
  createDish('dish-15', 'cat-3', '夫妻肺片', '麻辣鲜香，经典凉菜', 58, 'sliced beef and ox tripe in chili sauce', true, false, 5),
  createDish('dish-16', 'cat-4', '酸辣汤', '酸辣开胃，暖身暖胃', 28, 'hot and sour soup chinese', true, false, 1),
  createDish('dish-17', 'cat-4', '番茄蛋汤', '家常美味，营养丰富', 18, 'tomato egg drop soup', false, false, 2),
  createDish('dish-18', 'cat-4', '紫菜蛋花汤', '清淡鲜美，老少皆宜', 16, 'seaweed egg drop soup', false, false, 3),
  createDish('dish-19', 'cat-4', '菌菇汤', '多种菌菇，鲜美滋补', 38, 'wild mushroom soup chinese', false, false, 4),
  createDish('dish-20', 'cat-4', '冬瓜排骨汤', '清润滋补，营养好喝', 48, 'winter melon pork rib soup', false, false, 5),
  createDish('dish-21', 'cat-5', '扬州炒饭', '粒粒分明，配料丰富', 28, 'yangzhou fried rice chinese', false, true, 1),
  createDish('dish-22', 'cat-5', '牛肉拉面', '手工面条，牛肉鲜美', 32, 'beef lamian noodle soup', false, true, 2),
  createDish('dish-23', 'cat-5', '白米饭', '优质大米，香糯可口', 3, 'steamed white rice bowl', false, false, 3),
  createDish('dish-24', 'cat-5', '葱油拌面', '葱香浓郁，简单美味', 22, 'scallion oil noodles', false, false, 4),
  createDish('dish-25', 'cat-5', '小笼包', '皮薄馅大，汤汁鲜美', 36, 'shanghai soup dumplings xiaolongbao', false, false, 5),
  createDish('dish-26', 'cat-6', '鲜榨橙汁', '新鲜橙子，现榨现喝', 22, 'fresh orange juice glass', false, false, 1),
  createDish('dish-27', 'cat-6', '柠檬蜂蜜茶', '酸甜可口，维C丰富', 18, 'honey lemon tea drink', false, false, 2),
  createDish('dish-28', 'cat-6', '珍珠奶茶', '香浓奶茶，Q弹珍珠', 20, 'bubble milk tea pearl', false, false, 3),
  createDish('dish-29', 'cat-6', '美式咖啡', '经典美式，醇香浓郁', 25, 'americano coffee cup', false, false, 4),
  createDish('dish-30', 'cat-6', '拿铁咖啡', '丝滑拿铁，奶香浓郁', 28, 'latte coffee art cup', false, false, 5),
  createDish('dish-31', 'cat-7', '芒果布丁', '香甜芒果，丝滑布丁', 18, 'mango pudding dessert', false, false, 1),
  createDish('dish-32', 'cat-7', '红豆冰沙', '软糯红豆，清凉冰沙', 20, 'red bean shaved ice dessert', false, false, 2),
  createDish('dish-33', 'cat-7', '提拉米苏', '意式经典，咖啡香浓', 32, 'tiramisu cake dessert', false, false, 3),
  createDish('dish-34', 'cat-7', '杨枝甘露', '港式经典，香甜可口', 28, 'mango pomelo sago dessert', false, false, 4),
  createDish('dish-35', 'cat-7', '双皮奶', '粤式甜品，嫩滑香甜', 22, 'double skin milk dessert', false, false, 5),
  createDish('dish-36', 'cat-8', '青岛啤酒', '经典啤酒，清爽可口', 12, 'tsingtao beer bottle', false, false, 1),
  createDish('dish-37', 'cat-8', '长城干红', '国产红酒，品质之选', 88, 'chinese red wine bottle', false, false, 2),
  createDish('dish-38', 'cat-8', '五粮液', '国产名酒，商务宴请', 888, 'wuliangye chinese baijiu', false, false, 3),
  createDish('dish-39', 'cat-8', '可口可乐', '经典汽水，畅爽解渴', 8, 'coca cola can drink', false, false, 4),
  createDish('dish-40', 'cat-8', '怡宝矿泉水', '纯净矿泉水', 5, 'bottled mineral water', false, false, 5),
];

const generateOrders = (): Order[] => {
  const orders: Order[] = [];
  const dishes = seedDishes.filter(d => d.isAvailable);
  
  for (let i = 0; i < 25; i++) {
    const dayOffset = Math.floor(Math.random() * 7);
    const orderDate = subDays(now, dayOffset);
    const hour = 11 + Math.floor(Math.random() * 3) + (Math.random() > 0.5 ? 6 : 0);
    orderDate.setHours(hour, Math.floor(Math.random() * 60));
    
    const table = seedTables[Math.floor(Math.random() * seedTables.length)];
    const itemCount = 3 + Math.floor(Math.random() * 5);
    const items: OrderItem[] = [];
    let total = 0;
    
    for (let j = 0; j < itemCount; j++) {
      const dish = dishes[Math.floor(Math.random() * dishes.length)];
      const qty = 1 + Math.floor(Math.random() * 3);
      const selectedSpecs = getDefaultSelectedSpecs(dish.specs);
      const specPriceAdjust = selectedSpecs.reduce((sum, s) => sum + s.priceChange, 0);
      const unitPrice = dish.price + specPriceAdjust;
      const price = unitPrice * qty;
      total += price;
      
      items.push({
        id: `item-${i}-${j}`,
        orderId: `order-${i}`,
        dishId: dish.id,
        dishName: dish.name,
        dishImage: dish.image,
        price: unitPrice,
        quantity: qty,
        selectedSpecs,
        cookingStatus: 'served' as const,
        remark: '',
      });
    }
    
    orders.push({
      id: `order-${i}`,
      tableId: table.id,
      tableName: table.name,
      sessionId: `session-${i}`,
      totalAmount: total,
      status: 'completed',
      remark: '',
      items,
      payments: [{
        id: `pay-${i}`,
        orderId: `order-${i}`,
        sessionId: `session-${i}`,
        orderItemIds: items.map(it => it.id),
        amount: total,
        payMethod: (['wechat', 'alipay', 'cash'] as const)[Math.floor(Math.random() * 3)],
        status: 'paid',
        payerName: '顾客',
        paidAt: orderDate.toISOString(),
      }],
      createdAt: orderDate.toISOString(),
      updatedAt: orderDate.toISOString(),
    });
  }
  
  return orders;
};

export const seedOrders: Order[] = generateOrders();

const formatReserveDateTime = (date: Date) => {
  const reservationDate = format(date, 'yyyy-MM-dd', { locale: zhCN });
  const reservationTime = format(date, 'HH:mm', { locale: zhCN });
  return { reservationDate, reservationTime };
};

export const seedReservations: Reservation[] = [
  {
    id: 'res-1',
    tableId: 'table-3',
    tableName: 'A03',
    customerName: '张先生',
    phone: '138****1234',
    email: 'zhang@example.com',
    ...formatReserveDateTime(setMinutes(setHours(addDays(now, 1), 12), 30)),
    guestCount: 6,
    status: 'confirmed',
    remark: '靠窗位置',
    confirmationSent: true,
    reminderSent: false,
    createdAt: subDays(now, 1).toISOString(),
  },
  {
    id: 'res-2',
    tableId: 'table-10',
    tableName: 'C01',
    customerName: '李女士',
    phone: '139****5678',
    ...formatReserveDateTime(setMinutes(setHours(addDays(now, 2), 18), 0)),
    guestCount: 10,
    status: 'pending',
    remark: '生日聚会，需要布置',
    confirmationSent: false,
    reminderSent: false,
    createdAt: now.toISOString(),
  },
  {
    id: 'res-3',
    tableId: 'table-12',
    tableName: 'VIP02',
    customerName: '王总',
    phone: '137****9012',
    ...formatReserveDateTime(setMinutes(setHours(addDays(now, 1), 19), 0)),
    guestCount: 8,
    status: 'confirmed',
    remark: '商务宴请',
    confirmationSent: true,
    reminderSent: false,
    createdAt: subDays(now, 2).toISOString(),
  },
  {
    id: 'res-4',
    tableId: 'table-14',
    tableName: 'VIP04',
    customerName: '赵女士',
    phone: '136****3456',
    ...formatReserveDateTime(setMinutes(setHours(addDays(now, 3), 12), 0)),
    guestCount: 10,
    status: 'confirmed',
    remark: '家庭聚餐',
    confirmationSent: true,
    reminderSent: false,
    createdAt: subDays(now, 1).toISOString(),
  },
];

export const generateDailyReports = (): DailyReport[] => {
  const reports: DailyReport[] = [];
  for (let i = 6; i >= 0; i--) {
    const date = subDays(now, i);
    const dateStr = format(date, 'yyyy-MM-dd', { locale: zhCN });
    const baseRevenue = 8000 + Math.random() * 4000;
    const orderCount = 40 + Math.floor(Math.random() * 30);
    reports.push({
      date: dateStr,
      totalRevenue: Math.round(baseRevenue),
      orderCount,
      customerCount: Math.round(orderCount * 2.5),
      avgOrderAmount: Math.round(baseRevenue / orderCount),
      tableTurnoverRate: parseFloat((2.5 + Math.random() * 1.5).toFixed(1)),
      peakHours: ['12:00-13:30', '18:30-20:00'],
    });
  }
  return reports;
};

export const seedDailyReports: DailyReport[] = generateDailyReports();

export const generateDishSalesRank = (): DishSalesRank[] => {
  return seedDishes.slice(0, 10).map((dish, index) => {
    const qty = 100 - index * 8 + Math.floor(Math.random() * 20);
    return {
      dishId: dish.id,
      dishName: dish.name,
      categoryId: dish.categoryId,
      quantity: qty,
      revenue: qty * dish.price,
      categoryName: seedCategories.find(c => c.id === dish.categoryId)?.name || '',
    };
  }).sort((a, b) => b.quantity - a.quantity);
};

export const seedDishSalesRank: DishSalesRank[] = generateDishSalesRank();

export const generateTableTurnoverStats = (): TableTurnoverStat[] => {
  return seedTables.slice(0, 10).map(table => ({
    tableId: table.id,
    tableName: table.name,
    turnoverCount: 10 + Math.floor(Math.random() * 20),
    avgDiningTime: 45 + Math.floor(Math.random() * 45),
    totalRevenue: 3000 + Math.floor(Math.random() * 5000),
  })).sort((a, b) => b.turnoverCount - a.turnoverCount);
};

export const seedTableTurnoverStats: TableTurnoverStat[] = generateTableTurnoverStats();
