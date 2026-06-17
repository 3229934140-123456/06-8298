import { useState, useMemo } from 'react';
import ReactECharts from 'echarts-for-react';
import {
  Calendar,
  TrendingUp,
  UtensilsCrossed,
  DollarSign,
  Users,
  Clock,
  Download,
  BarChart3,
  PieChart,
  LineChart,
  Filter,
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Select } from '../../components/ui/Select';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '../../components/ui/Tabs';
import { Badge } from '../../components/ui/Badge';
import { useAdminStore } from '../../store/adminStore';
import { formatCurrency, formatDate } from '../../utils/format';
import { cn } from '../../lib/utils';

export const Reports = () => {
  const { dailyReports, dishSalesRank, categorySales, orders, dishes, loadReports } = useAdminStore();
  const [dateRange, setDateRange] = useState<'7d' | '30d' | '90d'>('7d');
  const [activeTab, setActiveTab] = useState<'overview' | 'sales' | 'dishes' | 'tables'>('overview');

  const reports = useMemo(() => {
    const days = dateRange === '7d' ? 7 : dateRange === '30d' ? 30 : 90;
    return dailyReports.slice(-days);
  }, [dailyReports, dateRange]);

  const summary = useMemo(() => {
    const totalRevenue = reports.reduce((sum, r) => sum + r.totalRevenue, 0);
    const totalOrders = reports.reduce((sum, r) => sum + r.orderCount, 0);
    const totalCustomers = reports.reduce((sum, r) => sum + r.customerCount, 0);
    const avgTurnover = reports.length > 0
      ? (reports.reduce((sum, r) => sum + r.tableTurnoverRate, 0) / reports.length).toFixed(1)
      : '0';
    const avgOrderAmount = totalOrders > 0 ? totalRevenue / totalOrders : 0;

    return {
      totalRevenue,
      totalOrders,
      totalCustomers,
      avgTurnover,
      avgOrderAmount,
    };
  }, [reports]);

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
      data: reports.map(r => r.date.slice(5)),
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
        formatter: (value: number) => `¥${(value / 1000).toFixed(0)}k`,
      },
    },
    series: [{
      data: reports.map(r => r.totalRevenue),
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
  }), [reports]);

  const orderChartOption = useMemo(() => ({
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(255, 255, 255, 0.95)',
      borderColor: '#e5e7eb',
      borderWidth: 1,
      textStyle: { color: '#374151' },
    },
    legend: {
      data: ['订单数', '顾客数'],
      top: 0,
      textStyle: { color: '#6b7280', fontSize: 12 },
    },
    grid: { left: '3%', right: '4%', bottom: '3%', top: '15%', containLabel: true },
    xAxis: {
      type: 'category',
      data: reports.map(r => r.date.slice(5)),
      axisLine: { lineStyle: { color: '#e5e7eb' } },
      axisLabel: { color: '#6b7280', fontSize: 12 },
    },
    yAxis: {
      type: 'value',
      axisLine: { show: false },
      splitLine: { lineStyle: { color: '#f3f4f6' } },
      axisLabel: { color: '#6b7280', fontSize: 12 },
    },
    series: [
      {
        name: '订单数',
        data: reports.map(r => r.orderCount),
        type: 'bar',
        barWidth: '35%',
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
      },
      {
        name: '顾客数',
        data: reports.map(r => r.customerCount),
        type: 'bar',
        barWidth: '35%',
        itemStyle: {
          color: {
            type: 'linear',
            x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [
              { offset: 0, color: '#2F4F4F' },
              { offset: 1, color: '#1a3333' },
            ],
            borderRadius: [6, 6, 0, 0],
          },
        },
      },
    ],
  }), [reports]);

  const categoryChartOption = useMemo(() => ({
    tooltip: {
      trigger: 'item',
      backgroundColor: 'rgba(255, 255, 255, 0.95)',
      borderColor: '#e5e7eb',
      borderWidth: 1,
      textStyle: { color: '#374151' },
      formatter: '{b}: ¥{c} ({d}%)',
    },
    legend: {
      orient: 'vertical',
      right: '5%',
      top: 'center',
      textStyle: { color: '#6b7280', fontSize: 12 },
    },
    series: [{
      type: 'pie',
      radius: ['45%', '70%'],
      center: ['35%', '50%'],
      avoidLabelOverlap: false,
      itemStyle: {
        borderRadius: 8,
        borderColor: '#fff',
        borderWidth: 2,
      },
      label: { show: false },
      emphasis: {
        label: {
          show: true,
          fontSize: 14,
          fontWeight: 'bold',
        },
      },
      data: categorySales.map((item, index) => ({
        value: item.revenue,
        name: item.categoryName,
        itemStyle: {
          color: [
            '#8B0000', '#D4AF37', '#2F4F4F', '#FF8C00',
            '#6B7280', '#9F7AEA', '#38B2AC', '#48BB78',
          ][index % 8],
        },
      })),
    }],
  }), [categorySales]);

  const turnoverChartOption = useMemo(() => ({
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(255, 255, 255, 0.95)',
      borderColor: '#e5e7eb',
      borderWidth: 1,
      textStyle: { color: '#374151' },
      formatter: (params: any) => {
        return `${params[0].name}<br/>翻台率：${params[0].value} 次/桌`;
      },
    },
    grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
    xAxis: {
      type: 'category',
      data: reports.map(r => r.date.slice(5)),
      axisLine: { lineStyle: { color: '#e5e7eb' } },
      axisLabel: { color: '#6b7280', fontSize: 12 },
    },
    yAxis: {
      type: 'value',
      name: '次/桌',
      axisLine: { show: false },
      splitLine: { lineStyle: { color: '#f3f4f6' } },
      axisLabel: { color: '#6b7280', fontSize: 12 },
    },
    series: [{
      data: reports.map(r => r.tableTurnoverRate),
      type: 'line',
      smooth: true,
      symbol: 'circle',
      symbolSize: 8,
      lineStyle: { color: '#2F4F4F', width: 3 },
      itemStyle: { color: '#2F4F4F', borderColor: '#fff', borderWidth: 2 },
      areaStyle: {
        color: {
          type: 'linear',
          x: 0, y: 0, x2: 0, y2: 1,
          colorStops: [
            { offset: 0, color: 'rgba(47, 79, 79, 0.2)' },
            { offset: 1, color: 'rgba(47, 79, 79, 0)' },
          ],
        },
      },
    }],
  }), [reports]);

  const StatCard = ({
    title,
    value,
    icon: Icon,
    color,
    subtitle,
  }: {
    title: string;
    value: string;
    icon: React.ElementType;
    color: string;
    subtitle?: string;
  }) => (
    <Card hoverable>
      <CardContent className="flex items-start justify-between">
        <div>
          <p className="text-sm text-gray-500 mb-1">{title}</p>
          <p className="text-2xl font-bold text-gray-900 font-serif">{value}</p>
          {subtitle && <p className="text-xs text-gray-400 mt-1">{subtitle}</p>}
        </div>
        <div className={cn(
          'w-12 h-12 rounded-xl flex items-center justify-center',
          color
        )}>
          <Icon size={24} className="text-white" />
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold font-serif text-gray-900">报表统计</h1>
          <p className="text-sm text-gray-500 mt-1">营业数据、销售分析、翻台率统计</p>
        </div>
        <div className="flex items-center gap-3">
          <Select
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value as any)}
            className="w-36"
          >
            <option value="7d">最近7天</option>
            <option value="30d">最近30天</option>
            <option value="90d">最近90天</option>
          </Select>
          <Button variant="outline">
            <Download size={16} className="mr-2" />
            导出报表
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        <StatCard
          title="总营业额"
          value={formatCurrency(summary.totalRevenue)}
          icon={DollarSign}
          color="bg-gradient-to-br from-primary-600 to-primary-800"
          subtitle={`${reports.length}天累计`}
        />
        <StatCard
          title="订单总数"
          value={summary.totalOrders.toLocaleString()}
          icon={UtensilsCrossed}
          color="bg-gradient-to-br from-gold-500 to-gold-700"
        />
        <StatCard
          title="顾客总数"
          value={summary.totalCustomers.toLocaleString()}
          icon={Users}
          color="bg-gradient-to-br from-success-400 to-success-600"
        />
        <StatCard
          title="平均翻台率"
          value={`${summary.avgTurnover}次`}
          icon={Clock}
          color="bg-gradient-to-br from-warning-400 to-warning-600"
        />
        <StatCard
          title="客单价"
          value={formatCurrency(summary.avgOrderAmount)}
          icon={TrendingUp}
          color="bg-gradient-to-br from-purple-500 to-purple-700"
        />
      </div>

      <Tabs defaultValue={activeTab} value={activeTab} onValueChange={(v) => setActiveTab(v as any)}>
        <TabsList>
          <TabsTrigger value="overview" className="flex items-center gap-2">
            <BarChart3 size={16} />
            数据概览
          </TabsTrigger>
          <TabsTrigger value="sales" className="flex items-center gap-2">
            <LineChart size={16} />
            销售分析
          </TabsTrigger>
          <TabsTrigger value="dishes" className="flex items-center gap-2">
            <PieChart size={16} />
            菜品排行
          </TabsTrigger>
          <TabsTrigger value="tables" className="flex items-center gap-2">
            <Calendar size={16} />
            翻台分析
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="mt-6 space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>营业额趋势</CardTitle>
              </CardHeader>
              <CardContent>
                <ReactECharts
                  option={revenueChartOption}
                  style={{ height: '350px' }}
                  opts={{ renderer: 'canvas' }}
                />
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>订单与顾客趋势</CardTitle>
              </CardHeader>
              <CardContent>
                <ReactECharts
                  option={orderChartOption}
                  style={{ height: '350px' }}
                  opts={{ renderer: 'canvas' }}
                />
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="sales" className="mt-6 space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>分类销售占比</CardTitle>
              </CardHeader>
              <CardContent>
                <ReactECharts
                  option={categoryChartOption}
                  style={{ height: '350px' }}
                  opts={{ renderer: 'canvas' }}
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>分类销售明细</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {categorySales.map((item, index) => (
                    <div key={item.categoryId} className="flex items-center gap-4">
                      <span className="w-8 h-8 rounded-lg flex items-center justify-center text-white font-bold text-sm"
                        style={{
                          backgroundColor: ['#8B0000', '#D4AF37', '#2F4F4F', '#FF8C00', '#6B7280'][index % 5]
                        }}
                      >
                        {index + 1}
                      </span>
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-medium text-gray-900">{item.categoryName}</span>
                          <span className="font-semibold text-gray-900">{formatCurrency(item.revenue)}</span>
                        </div>
                        <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all"
                            style={{
                              width: `${(item.revenue / (categorySales[0]?.revenue || 1)) * 100}%`,
                              backgroundColor: ['#8B0000', '#D4AF37', '#2F4F4F', '#FF8C00', '#6B7280'][index % 5],
                            }}
                          />
                        </div>
                      </div>
                      <Badge variant="outline">{item.quantity}份</Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="dishes" className="mt-6 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>热销菜品排行榜</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-100">
                      <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">排名</th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">菜品名称</th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">分类</th>
                      <th className="text-right py-3 px-4 text-sm font-medium text-gray-500">销量</th>
                      <th className="text-right py-3 px-4 text-sm font-medium text-gray-500">销售额</th>
                      <th className="text-right py-3 px-4 text-sm font-medium text-gray-500">占比</th>
                    </tr>
                  </thead>
                  <tbody>
                    {dishSalesRank.map((item, index) => {
                      const totalRevenue = dishSalesRank.reduce((sum, d) => sum + d.revenue, 0);
                      const percentage = totalRevenue > 0 ? ((item.revenue / totalRevenue) * 100).toFixed(1) : '0';
                      return (
                        <tr key={item.dishId} className="border-b border-gray-50 hover:bg-gray-50">
                          <td className="py-4 px-4">
                            <span className={cn(
                              'w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white',
                              index === 0 ? 'bg-gold-500' :
                              index === 1 ? 'bg-gray-400' :
                              index === 2 ? 'bg-amber-600' : 'bg-gray-300'
                            )}>
                              {index + 1}
                            </span>
                          </td>
                          <td className="py-4 px-4 font-medium text-gray-900">{item.dishName}</td>
                          <td className="py-4 px-4 text-gray-600">{item.categoryName}</td>
                          <td className="py-4 px-4 text-right font-semibold text-gray-900">{item.quantity}份</td>
                          <td className="py-4 px-4 text-right font-semibold text-primary-700">{formatCurrency(item.revenue)}</td>
                          <td className="py-4 px-4 text-right">
                            <div className="flex items-center justify-end gap-2">
                              <div className="w-20 h-2 bg-gray-100 rounded-full overflow-hidden">
                                <div
                                  className="h-full bg-primary-600 rounded-full"
                                  style={{ width: `${percentage}%` }}
                                />
                              </div>
                              <span className="text-sm text-gray-600">{percentage}%</span>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="tables" className="mt-6 space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>翻台率趋势</CardTitle>
              </CardHeader>
              <CardContent>
                <ReactECharts
                  option={turnoverChartOption}
                  style={{ height: '350px' }}
                  opts={{ renderer: 'canvas' }}
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>每日数据明细</CardTitle>
              </CardHeader>
              <CardContent className="max-h-[350px] overflow-y-auto">
                <div className="space-y-3">
                  {reports.slice().reverse().map((report, index) => (
                    <div
                      key={report.date}
                      className="flex items-center justify-between p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors"
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-12 text-center">
                          <p className="text-lg font-bold text-gray-900">{formatDate(report.date).slice(3)}</p>
                        </div>
                        <div>
                          <p className="font-semibold text-gray-900">{formatCurrency(report.totalRevenue)}</p>
                          <p className="text-xs text-gray-500">{report.orderCount}单 · {report.customerCount}人</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <Badge variant={report.tableTurnoverRate >= 3 ? 'success' : report.tableTurnoverRate >= 2 ? 'warning' : 'secondary'}>
                          翻台率 {report.tableTurnoverRate}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};
