import { useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import ReactECharts from 'echarts-for-react';
import {
  TrendingUp,
  Users,
  UtensilsCrossed,
  DollarSign,
  Clock,
  ArrowUpRight,
  ArrowDownRight,
  MoreHorizontal,
  ChefHat,
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { useAdminStore } from '../../store/adminStore';
import { formatCurrency, formatDateTime, tableStatusLabel, tableStatusColor } from '../../utils/format';
import type { Table, Order } from '../../types';

interface StatCardProps {
  title: string;
  value: string;
  change?: number;
  icon: React.ElementType;
  color: string;
}

const StatCard = ({ title, value, change, icon: Icon, color }: StatCardProps) => (
  <Card hoverable className="animate-slide-up">
    <CardContent className="flex items-start justify-between">
      <div>
        <p className="text-sm text-gray-500 mb-1">{title}</p>
        <p className="text-3xl font-bold text-gray-900 font-serif">{value}</p>
        {change !== undefined && (
          <div className="flex items-center gap-1 mt-2">
            {change >= 0 ? (
              <ArrowUpRight size={16} className="text-green-500" />
            ) : (
              <ArrowDownRight size={16} className="text-red-500" />
            )}
            <span className={cn(
              'text-sm font-medium',
              change >= 0 ? 'text-green-600' : 'text-red-600'
            )}>
              {Math.abs(change)}%
            </span>
            <span className="text-xs text-gray-400">较昨日</span>
          </div>
        )}
      </div>
      <div className={cn(
        'w-14 h-14 rounded-2xl flex items-center justify-center',
        color
      )}>
        <Icon size={28} className="text-white" />
      </div>
    </CardContent>
  </Card>
);

import { cn } from '../../lib/utils';

export const Dashboard = () => {
  const navigate = useNavigate();
  const { 
    floors, 
    tables, 
    orders, 
    reservations, 
    dailyReports,
    dishSalesRank,
    loadAll 
  } = useAdminStore();

  useEffect(() => {
    loadAll();
  }, []);

  const stats = useMemo(() => {
    const today = new Date().toISOString().split('T')[0];
    const todayOrders = orders.filter(o => o.createdAt.startsWith(today));
    const todayRevenue = todayOrders.reduce((sum, o) => sum + o.totalAmount, 0);
    const occupiedTables = tables.filter(t => t.status === 'occupied').length;
    const totalCapacity = tables.reduce((sum, t) => sum + t.capacity, 0);
    const avgOrderAmount = todayOrders.length > 0 ? todayRevenue / todayOrders.length : 0;

    return {
      todayRevenue,
      todayOrders: todayOrders.length,
      occupiedTables,
      totalTables: tables.length,
      totalCapacity,
      avgOrderAmount,
      pendingReservations: reservations.filter(r => r.status === 'pending').length,
    };
  }, [orders, tables, reservations]);

  const revenueChartOption = useMemo(() => ({
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(255, 255, 255, 0.95)',
      borderColor: '#e5e7eb',
      borderWidth: 1,
      textStyle: { color: '#374151' },
      formatter: (params: any) => {
        const data = params[0];
        return `${data.name}<br/>营业额：¥${data.value.toLocaleString()}`;
      },
    },
    grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
    xAxis: {
      type: 'category',
      data: dailyReports.map(r => r.date.slice(5)),
      axisLine: { lineStyle: { color: '#e5e7eb' } },
      axisLabel: { color: '#6b7280', fontSize: 12 },
    },
    yAxis: {
      type: 'value',
      axisLine: { show: false },
      splitLine: { lineStyle: { color: '#f3f4f6' } },
      axisLabel: { 
        color: '#6b7280', 
        fontSize: 12,
        formatter: (value: number) => `¥${(value / 1000).toFixed(0)}k`
      },
    },
    series: [{
      data: dailyReports.map(r => r.totalRevenue),
      type: 'line',
      smooth: true,
      symbol: 'circle',
      symbolSize: 8,
      lineStyle: { color: '#8B0000', width: 3 },
      itemStyle: { color: '#8B0000', borderColor: '#fff', borderWidth: 2 },
      areaStyle: {
        color: {
          type: 'linear',
          x: 0, y: 0, x2: 0, y2: 1,
          colorStops: [
            { offset: 0, color: 'rgba(139, 0, 0, 0.2)' },
            { offset: 1, color: 'rgba(139, 0, 0, 0)' },
          ],
        },
      },
    }],
  }), [dailyReports]);

  const turnoverChartOption = useMemo(() => ({
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(255, 255, 255, 0.95)',
      borderColor: '#e5e7eb',
      borderWidth: 1,
      textStyle: { color: '#374151' },
    },
    grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
    xAxis: {
      type: 'category',
      data: dailyReports.map(r => r.date.slice(5)),
      axisLine: { lineStyle: { color: '#e5e7eb' } },
      axisLabel: { color: '#6b7280', fontSize: 12 },
    },
    yAxis: {
      type: 'value',
      name: '翻台率',
      axisLine: { show: false },
      splitLine: { lineStyle: { color: '#f3f4f6' } },
      axisLabel: { color: '#6b7280', fontSize: 12 },
    },
    series: [{
      data: dailyReports.map(r => r.tableTurnoverRate),
      type: 'bar',
      barWidth: '50%',
      itemStyle: {
        color: {
          type: 'linear',
          x: 0, y: 0, x2: 0, y2: 1,
          colorStops: [
            { offset: 0, color: '#D4AF37' },
            { offset: 1, color: '#c4a030' },
          ],
          borderRadius: [6, 6, 0, 0],
        },
      },
    }],
  }), [dailyReports]);

  const recentOrders = orders.slice(0, 5);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="今日营业额"
          value={formatCurrency(stats.todayRevenue)}
          change={12.5}
          icon={DollarSign}
          color="bg-gradient-to-br from-primary-600 to-primary-800"
        />
        <StatCard
          title="今日订单"
          value={stats.todayOrders.toString()}
          change={8.2}
          icon={UtensilsCrossed}
          color="bg-gradient-to-br from-gold-500 to-gold-700"
        />
        <StatCard
          title="在用桌位"
          value={`${stats.occupiedTables}/${stats.totalTables}`}
          icon={Users}
          color="bg-gradient-to-br from-success-400 to-success-600"
        />
        <StatCard
          title="客单价"
          value={formatCurrency(stats.avgOrderAmount)}
          change={-2.1}
          icon={TrendingUp}
          color="bg-gradient-to-br from-warning-400 to-warning-600"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>营业额趋势</CardTitle>
            <Button variant="ghost" size="sm">
              <MoreHorizontal size={18} />
            </Button>
          </CardHeader>
          <CardContent>
            <ReactECharts 
              option={revenueChartOption} 
              style={{ height: '300px' }}
              opts={{ renderer: 'canvas' }}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>桌位状态</CardTitle>
            <Button variant="ghost" size="sm" onClick={() => navigate('/admin/table-status')}>
              查看全部
            </Button>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              {(['available', 'reserved', 'occupied', 'cleaning'] as const).map(status => {
                const count = tables.filter(t => t.status === status).length;
                return (
                  <div 
                    key={status}
                    className="p-4 rounded-xl bg-gray-50 hover:bg-gray-100 transition-colors cursor-pointer"
                    onClick={() => navigate('/admin/table-status')}
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <span 
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: tableStatusColor[status] }}
                      />
                      <span className="text-sm text-gray-600">{tableStatusLabel[status]}</span>
                    </div>
                    <p className="text-2xl font-bold text-gray-900">{count}</p>
                  </div>
                );
              })}
            </div>

            <div className="mt-6">
              <h4 className="text-sm font-medium text-gray-700 mb-3">楼层概览</h4>
              <div className="space-y-3">
                {floors.map(floor => {
                  const floorTables = tables.filter(t => t.floorId === floor.id);
                  const occupied = floorTables.filter(t => t.status === 'occupied').length;
                  const rate = floorTables.length > 0 ? Math.round((occupied / floorTables.length) * 100) : 0;
                  return (
                    <div key={floor.id} className="flex items-center gap-3">
                      <span className="text-sm font-medium text-gray-700 w-16">{floor.name}</span>
                      <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-gradient-to-r from-primary-600 to-primary-800 rounded-full transition-all duration-500"
                          style={{ width: `${rate}%` }}
                        />
                      </div>
                      <span className="text-sm font-medium text-gray-600 w-12 text-right">{rate}%</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>翻台率统计</CardTitle>
            <div className="flex items-center gap-2 text-sm text-gray-500">
              <Clock size={16} />
              近7天
            </div>
          </CardHeader>
          <CardContent>
            <ReactECharts 
              option={turnoverChartOption} 
              style={{ height: '280px' }}
              opts={{ renderer: 'canvas' }}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>热销菜品</CardTitle>
            <Button variant="ghost" size="sm" onClick={() => navigate('/admin/reports')}>
              更多
            </Button>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {dishSalesRank.slice(0, 5).map((item, index) => (
                <div key={item.dishId} className="flex items-center gap-3">
                  <span className={cn(
                    'w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-white',
                    index === 0 ? 'bg-gold-500' :
                    index === 1 ? 'bg-gray-400' :
                    index === 2 ? 'bg-amber-600' : 'bg-gray-300'
                  )}>
                    {index + 1}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">{item.dishName}</p>
                    <p className="text-xs text-gray-500">{item.categoryName}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-gray-900">{item.quantity}份</p>
                    <p className="text-xs text-gray-500">{formatCurrency(item.revenue)}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>最近订单</CardTitle>
          <Button variant="ghost" size="sm" onClick={() => navigate('/admin/orders')}>
            查看全部
          </Button>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">订单号</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">桌号</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">菜品</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">金额</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">状态</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">时间</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.map(order => (
                  <tr key={order.id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                    <td className="py-3 px-4 text-sm font-mono text-primary-800">{order.id}</td>
                    <td className="py-3 px-4 text-sm text-gray-900">{order.tableName}</td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-1">
                        <ChefHat size={14} className="text-gray-400" />
                        <span className="text-sm text-gray-600">{order.items.length}道菜</span>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-sm font-semibold text-gray-900">{formatCurrency(order.totalAmount)}</td>
                    <td className="py-3 px-4">
                      <Badge variant={order.status === 'completed' ? 'success' : order.status === 'cancelled' ? 'danger' : 'warning'}>
                        {order.status === 'completed' ? '已完成' : order.status === 'cancelled' ? '已取消' : '进行中'}
                      </Badge>
                    </td>
                    <td className="py-3 px-4 text-sm text-gray-500">{formatDateTime(order.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
