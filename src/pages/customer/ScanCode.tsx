import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  QrCode,
  MapPin,
  Search,
  ChevronRight,
  ScanLine,
  Camera,
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Badge } from '../../components/ui/Badge';
import { useAdminStore } from '../../store/adminStore';
import { tableStatusLabel, tableStatusColor } from '../../utils/format';
import { cn } from '../../lib/utils';

export const ScanCode = () => {
  const navigate = useNavigate();
  const { tables, floors } = useAdminStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFloor, setSelectedFloor] = useState<string>('all');

  const filteredTables = tables.filter(table => {
    const matchesSearch = !searchQuery || table.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFloor = selectedFloor === 'all' || table.floorId === selectedFloor;
    const isAvailable = table.status === 'available' || table.status === 'reserved';
    return matchesSearch && matchesFloor && isAvailable;
  });

  const handleTableSelect = (tableId: string) => {
    navigate(`/customer/menu/${tableId}`);
  };

  const availableCount = tables.filter(t => t.status === 'available').length;
  const reservedCount = tables.filter(t => t.status === 'reserved').length;

  return (
    <div className="min-h-screen bg-gray-50 pb-8">
      <div className="bg-gradient-to-br from-primary-700 to-primary-900 text-white pb-20">
        <div className="px-4 pt-12 pb-8 text-center">
          <div className="w-24 h-24 mx-auto mb-6 rounded-3xl gold-gradient flex items-center justify-center elegant-shadow animate-float">
            <QrCode size={48} className="text-primary-800" />
          </div>
          <h1 className="text-2xl font-bold font-serif mb-2 text-shadow">扫码点餐</h1>
          <p className="text-primary-200/80">扫描桌位二维码，享受自助点餐服务</p>
        </div>

        <div className="px-4">
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-3 text-center">
              <p className="text-2xl font-bold">{availableCount}</p>
              <p className="text-xs text-primary-200/80">空闲桌位</p>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-3 text-center">
              <p className="text-2xl font-bold">{reservedCount}</p>
              <p className="text-xs text-primary-200/80">已预订</p>
            </div>
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-3 text-center">
              <p className="text-2xl font-bold">{floors.length}</p>
              <p className="text-xs text-primary-200/80">楼层</p>
            </div>
          </div>
        </div>
      </div>

      <div className="px-4 -mt-12">
        <Card className="mb-6 overflow-hidden">
          <div className="bg-gradient-to-r from-gold-100 to-gold-50 p-6 text-center">
            <div className="w-16 h-16 mx-auto mb-3 rounded-2xl bg-white flex items-center justify-center shadow-md">
              <Camera size={32} className="text-primary-600" />
            </div>
            <h3 className="font-bold text-gray-900 mb-1">扫描二维码</h3>
            <p className="text-sm text-gray-500 mb-4">使用摄像头扫描桌上的二维码</p>
            <Button
              size="lg"
              onClick={() => {
                const firstAvailable = tables.find(t => t.status === 'available');
                if (firstAvailable) {
                  handleTableSelect(firstAvailable.id);
                }
              }}
            >
              <ScanLine size={18} className="mr-2" />
              开始扫码
            </Button>
            <p className="text-xs text-gray-400 mt-3">演示模式：点击将自动选择空闲桌位</p>
          </div>
        </Card>

        <Card className="mb-6">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">选择桌位</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 pt-2">
            <div className="relative">
              <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <Input
                placeholder="搜索桌号..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>

            <div className="flex gap-2 overflow-x-auto pb-2">
              <button
                onClick={() => setSelectedFloor('all')}
                className={cn(
                  'px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all',
                  selectedFloor === 'all'
                    ? 'bg-primary-600 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                )}
              >
                全部楼层
              </button>
              {floors.map(floor => (
                <button
                  key={floor.id}
                  onClick={() => setSelectedFloor(floor.id)}
                  className={cn(
                    'px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all',
                    selectedFloor === floor.id
                      ? 'bg-primary-600 text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  )}
                >
                  {floor.name}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-3">
              {filteredTables.map(table => (
                <button
                  key={table.id}
                  onClick={() => handleTableSelect(table.id)}
                  className="p-4 rounded-xl border border-gray-200 hover:border-primary-300 hover:shadow-md transition-all text-left group"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div
                      className="w-12 h-12 rounded-xl flex items-center justify-center text-white font-bold"
                      style={{ backgroundColor: tableStatusColor[table.status] }}
                    >
                      {table.name.slice(-1)}
                    </div>
                    <ChevronRight size={20} className="text-gray-300 group-hover:text-primary-600 transition-colors" />
                  </div>
                  <h4 className="font-semibold text-gray-900">{table.name}</h4>
                  <div className="flex items-center justify-between mt-2">
                    <div className="flex items-center gap-1 text-sm text-gray-500">
                      <MapPin size={14} />
                      {floors.find(f => f.id === table.floorId)?.name}
                    </div>
                    <Badge
                      variant={table.status === 'available' ? 'success' : 'warning'}
                      size="sm"
                    >
                      {tableStatusLabel[table.status]}
                    </Badge>
                  </div>
                  <div className="mt-2 pt-2 border-t border-gray-100">
                    <span className="text-xs text-gray-500">
                      可容纳 {table.capacity} 人 · {table.shape === 'round' ? '圆桌' : table.shape === 'rectangle' ? '长桌' : '方桌'}
                    </span>
                  </div>
                </button>
              ))}
            </div>

            {filteredTables.length === 0 && (
              <div className="py-8 text-center text-gray-400">
                <MapPin size={40} className="mx-auto mb-3 opacity-50" />
                <p>没有找到符合条件的桌位</p>
              </div>
            )}
          </CardContent>
        </Card>

        <div className="p-4 bg-blue-50 rounded-xl">
          <h4 className="font-semibold text-blue-800 mb-2">扫码点餐流程</h4>
          <ol className="space-y-2 text-sm text-blue-700">
            <li className="flex items-start gap-2">
              <span className="w-5 h-5 rounded-full bg-blue-200 text-blue-800 flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5">1</span>
              <span>扫描桌上二维码或手动选择桌位</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="w-5 h-5 rounded-full bg-blue-200 text-blue-800 flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5">2</span>
              <span>浏览菜单，选择菜品和规格</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="w-5 h-5 rounded-full bg-blue-200 text-blue-800 flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5">3</span>
              <span>确认订单，可支持AA分账</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="w-5 h-5 rounded-full bg-blue-200 text-blue-800 flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5">4</span>
              <span>实时查看菜品制作进度</span>
            </li>
          </ol>
        </div>
      </div>
    </div>
  );
};
