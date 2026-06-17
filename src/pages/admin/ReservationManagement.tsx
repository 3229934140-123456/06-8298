import { useState, useMemo } from 'react';
import {
  Plus,
  Edit3,
  Trash2,
  Search,
  Calendar,
  Clock,
  Users,
  Phone,
  CheckCircle,
  XCircle,
  AlertCircle,
  Bell,
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { Modal } from '../../components/ui/Modal';
import { Badge } from '../../components/ui/Badge';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '../../components/ui/Tabs';
import { useAdminStore } from '../../store/adminStore';
import { useNotificationStore } from '../../store/notificationStore';
import { formatDateTime, formatDate, tableStatusColor, generateId } from '../../utils/format';
import { cn } from '../../lib/utils';
import type { Reservation, ReservationStatus, Table } from '../../types';

interface ReservationFormData {
  customerName: string;
  phone: string;
  tableId: string;
  reservationDate: string;
  reservationTime: string;
  guestCount: number;
  remark: string;
}

const defaultForm: ReservationFormData = {
  customerName: '',
  phone: '',
  tableId: '',
  reservationDate: new Date().toISOString().split('T')[0],
  reservationTime: '18:00',
  guestCount: 2,
  remark: '',
};

const statusTabs: { value: ReservationStatus | 'all'; label: string }[] = [
  { value: 'all', label: '全部' },
  { value: 'pending', label: '待确认' },
  { value: 'confirmed', label: '已确认' },
  { value: 'completed', label: '已完成' },
  { value: 'cancelled', label: '已取消' },
];

export const ReservationManagement = () => {
  const { reservations, tables, loadReservations, createReservation, updateReservation, deleteReservation, updateTable } = useAdminStore();
  const { addNotification } = useNotificationStore();
  const [statusFilter, setStatusFilter] = useState<ReservationStatus | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [dateFilter, setDateFilter] = useState<string>('');
  const [showFormModal, setShowFormModal] = useState(false);
  const [editingReservation, setEditingReservation] = useState<Reservation | null>(null);
  const [formData, setFormData] = useState<ReservationFormData>(defaultForm);

  const availableTables = useMemo(() => {
    const reservedTableIds = reservations
      .filter(r => r.status === 'confirmed' || r.status === 'pending')
      .map(r => r.tableId);
    return tables.filter(t => t.status === 'available' || !reservedTableIds.includes(t.id));
  }, [tables, reservations]);

  const filteredReservations = useMemo(() => {
    return reservations.filter(r => {
      const matchesStatus = statusFilter === 'all' || r.status === statusFilter;
      const matchesSearch = !searchQuery ||
        r.customerName.includes(searchQuery) ||
        r.phone.includes(searchQuery);
      const matchesDate = !dateFilter || r.reservationDate === dateFilter;
      return matchesStatus && matchesSearch && matchesDate;
    }).sort((a, b) => {
      const dateA = new Date(`${a.reservationDate}T${a.reservationTime}`);
      const dateB = new Date(`${b.reservationDate}T${b.reservationTime}`);
      return dateA.getTime() - dateB.getTime();
    });
  }, [reservations, statusFilter, searchQuery, dateFilter]);

  const stats = useMemo(() => {
    const today = new Date().toISOString().split('T')[0];
    const todayReservations = reservations.filter(r => r.reservationDate === today);
    return {
      total: reservations.length,
      today: todayReservations.length,
      pending: reservations.filter(r => r.status === 'pending').length,
      confirmed: reservations.filter(r => r.status === 'confirmed').length,
    };
  }, [reservations]);

  const handleAdd = () => {
    setEditingReservation(null);
    setFormData({ ...defaultForm, tableId: availableTables[0]?.id || '' });
    setShowFormModal(true);
  };

  const handleEdit = (reservation: Reservation) => {
    setEditingReservation(reservation);
    setFormData({
      customerName: reservation.customerName,
      phone: reservation.phone,
      tableId: reservation.tableId,
      reservationDate: reservation.reservationDate,
      reservationTime: reservation.reservationTime,
      guestCount: reservation.guestCount,
      remark: reservation.remark,
    });
    setShowFormModal(true);
  };

  const handleSave = () => {
    if (!formData.customerName || !formData.phone || !formData.tableId) {
      alert('请填写完整信息');
      return;
    }

    if (editingReservation) {
      updateReservation(editingReservation.id, formData);
      addNotification({
        type: 'reservation',
        title: '预订已更新',
        message: `${formData.customerName}的预订信息已更新`,
        relatedId: editingReservation.id,
      });
    } else {
      const newReservation: Reservation = {
        id: `res-${generateId()}`,
        ...formData,
        status: 'pending',
        confirmationSent: false,
        reminderSent: false,
        createdAt: new Date().toISOString(),
      };
      createReservation(newReservation);

      addNotification({
        type: 'reservation',
        title: '新预订通知',
        message: `${formData.customerName}预订了${formatDate(formData.reservationDate)} ${formData.reservationTime}的桌位`,
        relatedId: newReservation.id,
      });
    }

    setShowFormModal(false);
  };

  const handleConfirm = (reservation: Reservation) => {
    updateReservation(reservation.id, { status: 'confirmed' });
    updateTable(reservation.tableId, { status: 'reserved' });
    
    addNotification({
      type: 'reservation',
      title: '预订确认成功',
      message: `已确认${reservation.customerName}的预订，确认短信已发送`,
      relatedId: reservation.id,
    });
  };

  const handleCancel = (reservation: Reservation) => {
    if (confirm('确定要取消这个预订吗？')) {
      updateReservation(reservation.id, { status: 'cancelled' });
      const table = tables.find(t => t.id === reservation.tableId);
      if (table?.status === 'reserved') {
        updateTable(reservation.tableId, { status: 'available' });
      }
    }
  };

  const handleComplete = (reservation: Reservation) => {
    updateReservation(reservation.id, { status: 'completed' });
    updateTable(reservation.tableId, { status: 'occupied' });
  };

  const handleSendReminder = (reservation: Reservation) => {
    addNotification({
      type: 'reminder',
      title: '开餐提醒已发送',
      message: `已向${reservation.customerName}发送开餐提醒短信`,
      relatedId: reservation.id,
    });
  };

  const handleDelete = (id: string) => {
    if (confirm('确定要删除这个预订记录吗？')) {
      deleteReservation(id);
    }
  };

  const getStatusBadge = (status: ReservationStatus) => {
    switch (status) {
      case 'pending': return <Badge variant="warning">待确认</Badge>;
      case 'confirmed': return <Badge variant="primary">已确认</Badge>;
      case 'completed': return <Badge variant="success">已完成</Badge>;
      case 'cancelled': return <Badge variant="danger">已取消</Badge>;
    }
  };

  const getUpcomingReservations = () => {
    const now = new Date();
    const oneHourLater = new Date(now.getTime() + 60 * 60 * 1000);
    return reservations.filter(r => {
      if (r.status !== 'confirmed') return false;
      const reservationTime = new Date(`${r.reservationDate}T${r.reservationTime}`);
      return reservationTime > now && reservationTime < oneHourLater;
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold font-serif text-gray-900">预订管理</h1>
          <p className="text-sm text-gray-500 mt-1">管理桌位预订和客户信息</p>
        </div>
        <Button onClick={handleAdd}>
          <Plus size={16} className="mr-2" />
          新增预订
        </Button>
      </div>

      {getUpcomingReservations().length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4">
          <div className="flex items-center gap-3">
            <Bell size={20} className="text-amber-600 animate-pulse" />
            <div className="flex-1">
              <p className="font-medium text-amber-800">即将到店提醒</p>
              <p className="text-sm text-amber-700">
                有{getUpcomingReservations().length}个预订将在1小时内到店
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: '总预订', value: stats.total, color: 'bg-primary-600', icon: Calendar },
          { label: '今日预订', value: stats.today, color: 'bg-gold-500', icon: Clock },
          { label: '待确认', value: stats.pending, color: 'bg-warning-500', icon: AlertCircle },
          { label: '已确认', value: stats.confirmed, color: 'bg-success-500', icon: CheckCircle },
        ].map((item, index) => (
          <Card key={index} hoverable>
            <CardContent className="flex items-start justify-between">
              <div>
                <p className="text-sm text-gray-500 mb-1">{item.label}</p>
                <p className="text-2xl font-bold text-gray-900">{item.value}</p>
              </div>
              <div className={cn('w-12 h-12 rounded-xl flex items-center justify-center', item.color)}>
                <item.icon size={24} className="text-white" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between flex-wrap gap-4">
          <Tabs defaultValue={statusFilter} value={statusFilter} onValueChange={(v) => setStatusFilter(v as any)} className="w-full md:w-auto">
            <TabsList>
              {statusTabs.map(tab => (
                <TabsTrigger key={tab.value} value={tab.value}>
                  {tab.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>

          <div className="flex flex-wrap gap-3 w-full md:w-auto">
            <div className="relative flex-1 md:w-56">
              <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <Input
                placeholder="搜索姓名或电话..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="w-44"
            />
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredReservations.map(reservation => {
              const table = tables.find(t => t.id === reservation.tableId);
              const isToday = reservation.reservationDate === new Date().toISOString().split('T')[0];
              const isPast = new Date(`${reservation.reservationDate}T${reservation.reservationTime}`) < new Date();

              return (
                <div
                  key={reservation.id}
                  className={cn(
                    'p-5 rounded-2xl border transition-all hover:shadow-lg',
                    isToday && reservation.status === 'confirmed'
                      ? 'border-gold-400 bg-gold-50/50'
                      : 'border-gray-100 bg-white'
                  )}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="font-bold text-gray-900">{reservation.customerName}</h3>
                      <p className="text-sm text-gray-500 flex items-center gap-1 mt-1">
                        <Phone size={14} />
                        {reservation.phone}
                      </p>
                    </div>
                    {getStatusBadge(reservation.status)}
                  </div>

                  <div className="space-y-2 mb-4">
                    <div className="flex items-center gap-2 text-sm">
                      <Calendar size={14} className="text-gray-400" />
                      <span className="text-gray-600">
                        {formatDate(reservation.reservationDate)} {reservation.reservationTime}
                      </span>
                      {isToday && <Badge variant="warning" size="sm">今天</Badge>}
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <Users size={14} className="text-gray-400" />
                      <span className="text-gray-600">{reservation.guestCount}位客人</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <div
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: table ? tableStatusColor[table.status] : '#ccc' }}
                      />
                      <span className="text-gray-600">{table?.name || '未知桌位'}</span>
                    </div>
                  </div>

                  {reservation.remark && (
                    <div className="p-2 bg-gray-50 rounded-lg mb-4">
                      <p className="text-xs text-gray-500">备注：{reservation.remark}</p>
                    </div>
                  )}

                  <div className="flex items-center gap-2">
                    {reservation.status === 'pending' && (
                      <Button
                        size="sm"
                        className="flex-1"
                        onClick={() => handleConfirm(reservation)}
                      >
                        <CheckCircle size={14} className="mr-1" />
                        确认
                      </Button>
                    )}
                    {reservation.status === 'confirmed' && !isPast && (
                      <Button
                        size="sm"
                        variant="secondary"
                        className="flex-1"
                        onClick={() => handleSendReminder(reservation)}
                      >
                        <Bell size={14} className="mr-1" />
                        提醒
                      </Button>
                    )}
                    {reservation.status === 'confirmed' && isToday && (
                      <Button
                        size="sm"
                        className="flex-1"
                        onClick={() => handleComplete(reservation)}
                      >
                        <CheckCircle size={14} className="mr-1" />
                        到店
                      </Button>
                    )}
                    {['pending', 'confirmed'].includes(reservation.status) && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleEdit(reservation)}
                      >
                        <Edit3 size={14} />
                      </Button>
                    )}
                    {['pending', 'confirmed'].includes(reservation.status) && (
                      <Button
                        size="sm"
                        variant="outline"
                        className="text-red-500 hover:text-red-600"
                        onClick={() => handleCancel(reservation)}
                      >
                        <XCircle size={14} />
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant="ghost"
                      className="text-red-500 hover:text-red-600 ml-auto"
                      onClick={() => handleDelete(reservation.id)}
                    >
                      <Trash2 size={14} />
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>

          {filteredReservations.length === 0 && (
            <div className="py-12 text-center text-gray-400">
              <Calendar size={48} className="mx-auto mb-4 opacity-50" />
              <p className="text-lg">暂无预订记录</p>
              <p className="text-sm">点击「新增预订」创建新的预订</p>
            </div>
          )}
        </CardContent>
      </Card>

      <Modal
        open={showFormModal}
        onClose={() => setShowFormModal(false)}
        title={editingReservation ? '编辑预订' : '新增预订'}
      >
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="客户姓名"
              value={formData.customerName}
              onChange={(e) => setFormData(prev => ({ ...prev, customerName: e.target.value }))}
              placeholder="请输入姓名"
            />
            <Input
              label="联系电话"
              value={formData.phone}
              onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
              placeholder="请输入手机号"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="预订日期"
              type="date"
              value={formData.reservationDate}
              onChange={(e) => setFormData(prev => ({ ...prev, reservationDate: e.target.value }))}
            />
            <Input
              label="预订时间"
              type="time"
              value={formData.reservationTime}
              onChange={(e) => setFormData(prev => ({ ...prev, reservationTime: e.target.value }))}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Select
              label="选择桌位"
              value={formData.tableId}
              onChange={(e) => setFormData(prev => ({ ...prev, tableId: e.target.value }))}
            >
              {availableTables.map(table => (
                <option key={table.id} value={table.id}>
                  {table.name} ({table.capacity}人)
                </option>
              ))}
            </Select>
            <Input
              label="用餐人数"
              type="number"
              min={1}
              value={formData.guestCount}
              onChange={(e) => setFormData(prev => ({ ...prev, guestCount: parseInt(e.target.value) || 1 }))}
            />
          </div>

          <Input
            label="特殊要求"
            value={formData.remark}
            onChange={(e) => setFormData(prev => ({ ...prev, remark: e.target.value }))}
            placeholder="如：靠窗、儿童椅、忌口等"
          />
        </div>
        <div className="flex justify-end gap-3 mt-6">
          <Button variant="outline" onClick={() => setShowFormModal(false)}>
            取消
          </Button>
          <Button onClick={handleSave}>
            保存预订
          </Button>
        </div>
      </Modal>
    </div>
  );
};
