import { useState, useCallback, useRef, useEffect } from 'react';
import { DndProvider, useDrag, useDrop } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import {
  Plus,
  Trash2,
  Edit3,
  Save,
  RotateCcw,
  Square,
  Circle,
  RectangleHorizontal,
  LayoutGrid,
  Settings,
  Users,
  CheckCircle2,
  Clock,
  UtensilsCrossed,
  Sparkles,
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { Modal } from '../../components/ui/Modal';
import { Badge } from '../../components/ui/Badge';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '../../components/ui/Tabs';
import { useAdminStore } from '../../store/adminStore';
import { cn } from '../../lib/utils';
import { tableStatusLabel, tableStatusColor, generateId } from '../../utils/format';
import type { Table, TableShape, TableStatus, Floor } from '../../types';

interface DragItem {
  type: 'table' | 'new-table';
  id?: string;
  shape?: TableShape;
  currentX?: number;
  currentY?: number;
}

interface TableItemProps {
  table: Table;
  isSelected: boolean;
  isEditing: boolean;
  onSelect: () => void;
  onUpdate: (updates: Partial<Table>) => void;
  onDelete: () => void;
}

const TableItem = ({ table, isSelected, isEditing, onSelect, onUpdate, onDelete, canvasRef }: TableItemProps & { canvasRef: React.RefObject<HTMLDivElement> }) => {
  const ref = useRef<HTMLDivElement>(null);

  const [{ isDragging }, drag] = useDrag<DragItem, unknown, { isDragging: boolean }>(() => ({
    type: 'table',
    item: { type: 'table', id: table.id, currentX: table.positionX, currentY: table.positionY },
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
    canDrag: isEditing,
  }), [table.id, table.positionX, table.positionY, isEditing]);

  drag(ref);

  const shapeClass = {
    square: 'rounded-lg',
    round: 'rounded-full',
    rectangle: 'rounded-lg',
  }[table.shape];

  return (
    <div
      ref={ref}
      className={cn(
        'absolute cursor-pointer transition-all duration-200 flex flex-col items-center justify-center',
        shapeClass,
        isSelected && 'ring-4 ring-gold-500 ring-offset-2 z-10',
        isDragging && 'opacity-50 scale-105 z-20',
        isEditing && 'hover:ring-2 hover:ring-gold-400'
      )}
      style={{
        left: table.positionX,
        top: table.positionY,
        width: table.width,
        height: table.height,
        backgroundColor: tableStatusColor[table.status],
      }}
      onClick={onSelect}
    >
      <span className="text-white font-bold text-sm drop-shadow-lg">{table.name}</span>
      <div className="flex items-center gap-1 mt-1">
        <Users size={12} className="text-white/90" />
        <span className="text-white/90 text-xs">{table.capacity}</span>
      </div>
      {table.status === 'occupied' && (
        <div className="absolute -top-1 -right-1">
          <Sparkles size={14} className="text-gold-400 animate-pulse" />
        </div>
      )}
      {isEditing && isSelected && (
        <button
          className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 rounded-full flex items-center justify-center text-white hover:bg-red-600 transition-colors"
          onClick={(e) => { e.stopPropagation(); onDelete(); }}
        >
          <Trash2 size={12} />
        </button>
      )}
    </div>
  );
};

const NewTablePalette = ({ onAdd }: { onAdd: (shape: TableShape, x?: number, y?: number) => void }) => {
  const shapes: { shape: TableShape; label: string; icon: React.ElementType }[] = [
    { shape: 'square', label: '方桌', icon: Square },
    { shape: 'round', label: '圆桌', icon: Circle },
    { shape: 'rectangle', label: '长桌', icon: RectangleHorizontal },
  ];

  const ShapeButton = ({ shape, label, icon: Icon }: { shape: TableShape; label: string; icon: React.ElementType }) => {
    const ref = useRef<HTMLButtonElement>(null);
    const [{ isDragging }, drag] = useDrag<DragItem, unknown, { isDragging: boolean }>(() => ({
      type: 'new-table',
      item: { type: 'new-table', shape },
      collect: (monitor) => ({
        isDragging: monitor.isDragging(),
      }),
    }), [shape]);

    drag(ref);

    return (
      <Button
        ref={ref}
        key={shape}
        variant="outline"
        size="sm"
        onClick={() => onAdd(shape)}
        className={cn('flex items-center gap-2', isDragging && 'opacity-50')}
      >
        <Icon size={16} />
        添加{label}
      </Button>
    );
  };

  return (
    <div className="flex gap-2">
      {shapes.map((s) => (
        <ShapeButton key={s.shape} {...s} />
      ))}
    </div>
  );
};

export const FloorPlanEditor = () => {
  const { floors, tables, loadFloors, loadTables, updateFloor, updateTable, deleteTable, createTable } = useAdminStore();
  const [selectedFloorId, setSelectedFloorId] = useState<string>(floors[0]?.id || '');
  const [isEditing, setIsEditing] = useState(false);
  const [selectedTable, setSelectedTable] = useState<Table | null>(null);
  const [showTableModal, setShowTableModal] = useState(false);
  const [editForm, setEditForm] = useState({ name: '', capacity: 4, status: 'available' as TableStatus });
  const [floorName, setFloorName] = useState('');
  const [showFloorModal, setShowFloorModal] = useState(false);

  const canvasRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    loadFloors();
    loadTables();
  }, []);

  useEffect(() => {
    if (floors.length > 0 && !selectedFloorId) {
      setSelectedFloorId(floors[0].id);
    }
  }, [floors, selectedFloorId]);

  const currentFloor = floors.find(f => f.id === selectedFloorId);
  const floorTables = tables.filter(t => t.floorId === selectedFloorId);

  const [, drop] = useDrop<DragItem>(() => ({
    accept: ['table', 'new-table'],
    drop: (item: DragItem, monitor) => {
      const canvasRect = canvasRef.current?.getBoundingClientRect();
      if (!canvasRect) return;

      if (item.type === 'table' && item.id) {
        const delta = monitor.getDifferenceFromInitialOffset();
        if (delta && item.currentX !== undefined && item.currentY !== undefined) {
          const table = tables.find(t => t.id === item.id);
          if (!table) return;

          let newX = item.currentX + delta.x;
          let newY = item.currentY + delta.y;

          const canvasWidth = canvasRect.width;
          const canvasHeight = 500;

          newX = Math.max(0, Math.min(canvasWidth - table.width, newX));
          newY = Math.max(0, Math.min(canvasHeight - table.height, newY));

          updateTable(item.id, { positionX: Math.round(newX), positionY: Math.round(newY) });
          if (selectedTable?.id === item.id) {
            setSelectedTable(prev => prev ? { ...prev, positionX: Math.round(newX), positionY: Math.round(newY) } : null);
          }
        }
      } else if (item.type === 'new-table') {
        const clientOffset = monitor.getClientOffset();
        if (clientOffset) {
          const shape = item.shape || 'square';
          const defaultWidth = shape === 'rectangle' ? 120 : 80;
          const defaultHeight = shape === 'rectangle' ? 60 : 80;
          let x = clientOffset.x - canvasRect.left - defaultWidth / 2;
          let y = clientOffset.y - canvasRect.top - defaultHeight / 2;

          const canvasWidth = canvasRect.width;
          const canvasHeight = 500;

          x = Math.max(0, Math.min(canvasWidth - defaultWidth, x));
          y = Math.max(0, Math.min(canvasHeight - defaultHeight, y));

          handleAddTable(shape, Math.round(x), Math.round(y));
        }
      }
    },
  }), [tables, selectedTable, updateTable]);

  drop(canvasRef);

  const handleAddTable = (shape: TableShape, x?: number, y?: number) => {
    const newTable: Table = {
      id: `table-${generateId()}`,
      floorId: selectedFloorId,
      name: `桌${floorTables.length + 1}`,
      capacity: 4,
      status: 'available',
      positionX: x ?? 100 + floorTables.length * 30,
      positionY: y ?? 100 + floorTables.length * 30,
      width: shape === 'rectangle' ? 120 : shape === 'round' ? 80 : 80,
      height: shape === 'rectangle' ? 60 : shape === 'round' ? 80 : 80,
      shape,
      createdAt: new Date().toISOString(),
    };
    createTable(newTable);
    setSelectedTable(newTable);
    setShowTableModal(true);
    setEditForm({ name: newTable.name, capacity: newTable.capacity, status: newTable.status });
  };

  const handleSelectTable = (table: Table) => {
    if (selectedTable?.id === table.id) {
      setSelectedTable(null);
    } else {
      setSelectedTable(table);
      if (isEditing) {
        setEditForm({ name: table.name, capacity: table.capacity, status: table.status });
      }
    }
  };

  const handleUpdateTable = (id: string, updates: Partial<Table>) => {
    updateTable(id, updates);
    if (selectedTable?.id === id) {
      setSelectedTable({ ...selectedTable, ...updates });
    }
  };

  const handleDeleteTable = (id: string) => {
    if (confirm('确定要删除这个桌位吗？')) {
      deleteTable(id);
      setSelectedTable(null);
    }
  };

  const handleSaveTable = () => {
    if (selectedTable) {
      updateTable(selectedTable.id, editForm);
      const updatedTable = { ...selectedTable, ...editForm };
      setSelectedTable(updatedTable);
      setShowTableModal(false);
      setTimeout(() => setSelectedTable(null), 300);
    }
  };

  const handleSaveFloor = () => {
    if (currentFloor && floorName) {
      updateFloor(currentFloor.id, { name: floorName });
      setShowFloorModal(false);
    }
  };

  const handleStartEdit = () => {
    setIsEditing(true);
  };

  const handleStopEdit = () => {
    setIsEditing(false);
    setSelectedTable(null);
  };

  const handleCanvasClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      setSelectedTable(null);
    }
  };

  const stats = {
    total: floorTables.length,
    available: floorTables.filter(t => t.status === 'available').length,
    reserved: floorTables.filter(t => t.status === 'reserved').length,
    occupied: floorTables.filter(t => t.status === 'occupied').length,
    cleaning: floorTables.filter(t => t.status === 'cleaning').length,
  };

  return (
    <DndProvider backend={HTML5Backend}>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold font-serif text-gray-900">楼层平面图</h1>
            <p className="text-sm text-gray-500 mt-1">可视化管理桌位布局和状态</p>
          </div>
          <div className="flex items-center gap-3">
            {isEditing ? (
              <>
                <NewTablePalette onAdd={handleAddTable} />
                <Button variant="outline" onClick={handleStopEdit}>
                  <RotateCcw size={16} className="mr-2" />
                  取消编辑
                </Button>
              </>
            ) : (
              <Button onClick={handleStartEdit}>
                <Edit3 size={16} className="mr-2" />
                编辑布局
              </Button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <div className="lg:col-span-3 space-y-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div className="flex items-center gap-4">
                  <Tabs defaultValue={selectedFloorId} value={selectedFloorId} onValueChange={setSelectedFloorId} className="w-full">
                    <TabsList>
                      {floors.map(floor => (
                        <TabsTrigger key={floor.id} value={floor.id}>
                          {floor.name}
                        </TabsTrigger>
                      ))}
                    </TabsList>
                  </Tabs>
                  {currentFloor && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => { setFloorName(currentFloor.name); setShowFloorModal(true); }}
                    >
                      <Settings size={16} className="mr-2" />
                      楼层设置
                    </Button>
                  )}
                </div>
                <div className="flex items-center gap-4">
                  {(['available', 'reserved', 'occupied', 'cleaning'] as const).map(status => (
                    <div key={status} className="flex items-center gap-2">
                      <span
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: tableStatusColor[status] }}
                      />
                      <span className="text-sm text-gray-600">
                        {tableStatusLabel[status]} {stats[status]}
                      </span>
                    </div>
                  ))}
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <div
                  ref={canvasRef}
                  className={cn(
                    'relative w-full bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl border-2 border-dashed border-gray-200 overflow-hidden',
                    isEditing && 'border-gold-400 bg-gold-50/30'
                  )}
                  style={{ height: '500px' }}
                  onClick={handleCanvasClick}
                >
                  <div
                    className="absolute inset-0 opacity-20"
                    style={{
                      backgroundImage: 'radial-gradient(circle, #d1d5db 1px, transparent 1px)',
                      backgroundSize: '20px 20px',
                    }}
                  />

                  {floorTables.map(table => (
                    <TableItem
                      key={table.id}
                      table={table}
                      isSelected={selectedTable?.id === table.id}
                      isEditing={isEditing}
                      onSelect={() => handleSelectTable(table)}
                      onUpdate={(updates) => handleUpdateTable(table.id, updates)}
                      onDelete={() => handleDeleteTable(table.id)}
                      canvasRef={canvasRef}
                    />
                  ))}

                  {floorTables.length === 0 && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-gray-400">
                      <LayoutGrid size={48} className="mb-4 opacity-50" />
                      <p className="text-lg">暂无桌位</p>
                      <p className="text-sm">点击「编辑布局」添加桌位</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {selectedTable && !isEditing && (
              <Card className="animate-slide-up">
                <CardHeader>
                  <CardTitle className="flex items-center gap-3">
                    <span
                      className="w-4 h-4 rounded-full"
                      style={{ backgroundColor: tableStatusColor[selectedTable.status] }}
                    />
                    桌位详情 - {selectedTable.name}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="p-4 bg-gray-50 rounded-xl">
                      <p className="text-sm text-gray-500 mb-1">容纳人数</p>
                      <p className="text-2xl font-bold text-gray-900">{selectedTable.capacity}人</p>
                    </div>
                    <div className="p-4 bg-gray-50 rounded-xl">
                      <p className="text-sm text-gray-500 mb-1">当前状态</p>
                      <Badge variant={selectedTable.status === 'available' ? 'success' : selectedTable.status === 'occupied' ? 'danger' : 'warning'}>
                        {tableStatusLabel[selectedTable.status]}
                      </Badge>
                    </div>
                    <div className="p-4 bg-gray-50 rounded-xl">
                      <p className="text-sm text-gray-500 mb-1">桌型</p>
                      <p className="text-lg font-semibold text-gray-900">
                        {selectedTable.shape === 'square' ? '方桌' : selectedTable.shape === 'round' ? '圆桌' : '长桌'}
                      </p>
                    </div>
                    <div className="p-4 bg-gray-50 rounded-xl">
                      <p className="text-sm text-gray-500 mb-1">尺寸</p>
                      <p className="text-lg font-semibold text-gray-900">
                        {selectedTable.width} × {selectedTable.height}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>楼层概览</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {floors.map(floor => {
                  const fTables = tables.filter(t => t.floorId === floor.id);
                  const occupancy = fTables.length > 0
                    ? Math.round((fTables.filter(t => t.status === 'occupied').length / fTables.length) * 100)
                    : 0;
                  return (
                    <div
                      key={floor.id}
                      className={cn(
                        'p-4 rounded-xl cursor-pointer transition-all',
                        selectedFloorId === floor.id
                          ? 'bg-primary-50 border-2 border-primary-200'
                          : 'bg-gray-50 hover:bg-gray-100 border-2 border-transparent'
                      )}
                      onClick={() => setSelectedFloorId(floor.id)}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="font-semibold text-gray-900">{floor.name}</h4>
                        <Badge variant="outline">{fTables.length}桌</Badge>
                      </div>
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-sm text-gray-500">上座率</span>
                        <span className="text-sm font-semibold text-primary-700">{occupancy}%</span>
                      </div>
                      <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-primary-600 to-primary-800 rounded-full transition-all"
                          style={{ width: `${occupancy}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>快捷操作</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button
                  variant="outline"
                  block
                  className="justify-start"
                  onClick={() => {
                    const available = tables.find(t => t.status === 'available');
                    if (available) {
                      updateTable(available.id, { status: 'cleaning' });
                    }
                  }}
                >
                  <CheckCircle2 size={16} className="mr-2 text-green-500" />
                  标记清洁完成
                </Button>
                <Button
                  variant="outline"
                  block
                  className="justify-start"
                >
                  <Clock size={16} className="mr-2 text-blue-500" />
                  查看预订记录
                </Button>
                <Button
                  variant="outline"
                  block
                  className="justify-start"
                >
                  <UtensilsCrossed size={16} className="mr-2 text-primary-600" />
                  生成桌位二维码
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>

        <Modal open={showTableModal} onClose={() => setShowTableModal(false)} title="编辑桌位">
          <div className="space-y-4">
            <Input
              label="桌位名称"
              value={editForm.name}
              onChange={(e) => setEditForm(prev => ({ ...prev, name: e.target.value }))}
              placeholder="如：A1、B2等"
            />
            <Input
              label="容纳人数"
              type="number"
              min={1}
              max={20}
              value={editForm.capacity}
              onChange={(e) => setEditForm(prev => ({ ...prev, capacity: parseInt(e.target.value) || 1 }))}
            />
            <Select
              label="当前状态"
              value={editForm.status}
              onChange={(e) => setEditForm(prev => ({ ...prev, status: e.target.value as TableStatus }))}
            >
              <option value="available">空闲</option>
              <option value="reserved">已预订</option>
              <option value="occupied">用餐中</option>
              <option value="cleaning">清洁中</option>
            </Select>
          </div>
          <div className="flex justify-end gap-3 mt-6">
            <Button variant="outline" onClick={() => setShowTableModal(false)}>
              取消
            </Button>
            <Button onClick={handleSaveTable}>
              <Save size={16} className="mr-2" />
              保存
            </Button>
          </div>
        </Modal>

        <Modal open={showFloorModal} onClose={() => setShowFloorModal(false)} title="楼层设置">
          <div className="space-y-4">
            <Input
              label="楼层名称"
              value={floorName}
              onChange={(e) => setFloorName(e.target.value)}
              placeholder="如：一楼大厅、二楼包厢等"
            />
          </div>
          <div className="flex justify-end gap-3 mt-6">
            <Button variant="outline" onClick={() => setShowFloorModal(false)}>
              取消
            </Button>
            <Button onClick={handleSaveFloor}>
              <Save size={16} className="mr-2" />
              保存
            </Button>
          </div>
        </Modal>
      </div>
    </DndProvider>
  );
};
