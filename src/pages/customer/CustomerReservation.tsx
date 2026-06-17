import { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Calendar,
  Clock,
  Users,
  Phone,
  MapPin,
  CheckCircle,
  ChevronRight,
  AlertCircle,
  Sparkles,
  Search,
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input, TextArea } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { Badge } from '../../components/ui/Badge';
import { useAdminStore } from '../../store/adminStore';
import { useNotificationStore } from '../../store/notificationStore';
import { formatDate, formatDateTime, tableStatusColor, generateId } from '../../utils/format';
import { cn } from '../../lib/utils';
import type { Reservation } from '../../types';

const timeSlots = [
  '11:00', '11:30', '12:00', '12:30', '13:00', '13:30',
  '17:00', '17:30', '18:00', '18:30', '19:00', '19:30', '20:00', '20:30',
];

const isHoliday = (date: string) => {
  const d = new Date(date);
  const month = d.getMonth() + 1;
  const day = d.getDate();
  const holidays = ['1-1', '2-14', '4-5', '5-1', '6-1', '10-1', '12-25'];
  return holidays.includes(`${month}-${day}`) || d.getDay() === 0 || d.getDay() === 6;
};

export const CustomerReservation = () => {
  const navigate = useNavigate();
  const { tables, reservations, createReservation, loadTables, loadReservations } = useAdminStore();
  const { addNotification } = useNotificationStore();
  const [step, setStep] = useState<number>(1);
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [guestCount, setGuestCount] = useState(2);
  const [selectedTableId, setSelectedTableId] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [remark, setRemark] = useState('');
  const [reservationId, setReservationId] = useState('');

  useEffect(() => {
    loadTables();
    loadReservations();
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    setSelectedDate(tomorrow.toISOString().split('T')[0]);
  }, []);

  const availableTables = useMemo(() => {
    if (!selectedDate || !selectedTime) return [];
    
    const reservedTableIds = reservations
      .filter(r => 
        (r.status === 'pending' || r.status === 'confirmed') &&
        r.reservationDate === selectedDate &&
        r.reservationTime === selectedTime
      )
      .map(r => r.tableId);

    return tables.filter(t => 
      !reservedTableIds.includes(t.id) && 
      t.capacity >= guestCount &&
      t.status !== 'occupied'
    );
  }, [tables, reservations, selectedDate, selectedTime, guestCount]);

  const nextDays = useMemo(() => {
    const days = [];
    for (let i = 0; i < 14; i++) {
      const date = new Date();
      date.setDate(date.getDate() + i);
      const dateStr = date.toISOString().split('T')[0];
      days.push({
        date: dateStr,
        day: ['周日', '周一', '周二', '周三', '周四', '周五', '周六'][date.getDay()],
        dayNum: date.getDate(),
        month: date.getMonth() + 1,
        isHoliday: isHoliday(dateStr),
        isToday: i === 0,
        isTomorrow: i === 1,
      });
    }
    return days;
  }, []);

  const handleNextStep1 = () => {
    if (!selectedDate || !selectedTime) {
      alert('请选择日期和时间');
      return;
    }
    if (guestCount < 1) {
      alert('请输入用餐人数');
      return;
    }
    setStep(2);
  };

  const handleNextStep2 = () => {
    if (!selectedTableId) {
      alert('请选择桌位');
      return;
    }
    setStep(3);
  };

  const handleSubmit = () => {
    if (!customerName || !phone) {
      alert('请填写姓名和电话');
      return;
    }

    const newReservation: Reservation = {
      id: `res-${generateId()}`,
      customerName,
      phone,
      tableId: selectedTableId,
      reservationDate: selectedDate,
      reservationTime: selectedTime,
      guestCount,
      remark,
      status: 'pending',
      confirmationSent: false,
      reminderSent: false,
      createdAt: new Date().toISOString(),
    };

    createReservation(newReservation);
    setReservationId(newReservation.id);

    addNotification({
      type: 'reservation',
      title: '预订提交成功',
      message: `您已成功预订${formatDate(selectedDate)} ${selectedTime}的桌位`,
      relatedId: newReservation.id,
    });
  };

  const selectedTable = tables.find(t => t.id === selectedTableId);

  if (reservationId) {
    return (
      <div className="min-h-screen bg-gray-50 pb-24">
        <div className="bg-gradient-to-b from-primary-700 to-primary-800 text-white px-4 pt-12 pb-20 text-center">
          <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-white/20 flex items-center justify-center">
            <CheckCircle size={48} className="text-gold-400" />
          </div>
          <h1 className="text-2xl font-bold font-serif mb-2">预订成功！</h1>
          <p className="text-primary-200">我们会尽快确认您的预订</p>
        </div>

        <div className="px-4 -mt-12">
          <Card>
            <CardContent className="p-6 space-y-4">
              <div className="flex items-center justify-between pb-4 border-b">
                <span className="text-gray-500">预订编号</span>
                <span className="font-mono font-semibold text-primary-700">{reservationId}</span>
              </div>
              <div className="flex items-center gap-3">
                <Calendar size={20} className="text-primary-600" />
                <div>
                  <p className="font-semibold">{formatDate(selectedDate)} {selectedTime}</p>
                  <p className="text-sm text-gray-500">{isHoliday(selectedDate) ? '节假日' : ''}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <MapPin size={20} className="text-primary-600" />
                <div>
                  <p className="font-semibold">{selectedTable?.name}</p>
                  <p className="text-sm text-gray-500">{selectedTable?.capacity}人桌</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Users size={20} className="text-primary-600" />
                <p className="font-semibold">{guestCount}位客人</p>
              </div>
              <div className="flex items-center gap-3">
                <Phone size={20} className="text-primary-600" />
                <p className="font-semibold">{customerName} {phone}</p>
              </div>
              {remark && (
                <div className="p-4 bg-amber-50 rounded-xl">
                  <p className="text-sm text-amber-800">
                    <span className="font-medium">备注：</span>{remark}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          <div className="mt-6 space-y-3">
            <Button block size="lg" onClick={() => navigate('/')}>
              返回首页
            </Button>
            <Button variant="secondary" block onClick={() => { setReservationId(''); setStep(1); }}>
              继续预订
            </Button>
          </div>

          <div className="mt-6 p-4 bg-blue-50 rounded-xl">
            <h4 className="font-semibold text-blue-800 mb-2">预订须知</h4>
            <ul className="text-sm text-blue-700 space-y-1">
              <li>• 预订确认短信将发送至您的手机</li>
              <li>• 开餐前30分钟将收到提醒</li>
              <li>• 如需取消请提前2小时</li>
              <li>• 超过预订时间15分钟未到店，预订将自动取消</li>
            </ul>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-24">
      <div className="sticky top-0 z-30 bg-white border-b">
        <div className="px-4 py-4">
          <h1 className="text-xl font-bold font-serif text-gray-900">在线预订</h1>
          <p className="text-sm text-gray-500 mt-1">提前预订，享受专属服务</p>
        </div>

        <div className="px-4 pb-4">
          <div className="flex items-center justify-between">
            {[1, 2, 3].map((s) => (
              <div key={s} className="flex items-center">
                <div className={cn(
                  'w-10 h-10 rounded-full flex items-center justify-center font-bold text-white transition-all',
                  step >= s ? 'bg-primary-600' : 'bg-gray-300'
                )}>
                  {step > s ? <CheckCircle size={20} /> : s}
                </div>
                {s < 3 && (
                  <div className={cn(
                    'w-20 h-1 mx-2 rounded transition-all',
                    step > s ? 'bg-primary-600' : 'bg-gray-200'
                  )} />
                )}
              </div>
            ))}
          </div>
          <div className="flex justify-between mt-2 text-xs text-gray-500">
            <span>选择时间</span>
            <span>选择桌位</span>
            <span>填写信息</span>
          </div>
        </div>
      </div>

      <div className="px-4 py-4">
        {step === 1 && (
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calendar size={20} className="text-primary-600" />
                  选择日期
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto -mx-4 px-4">
                  <div className="flex gap-3 pb-2" style={{ width: 'max-content' }}>
                    {nextDays.map((day) => (
                      <button
                        key={day.date}
                        onClick={() => setSelectedDate(day.date)}
                        className={cn(
                          'flex-shrink-0 w-20 p-3 rounded-xl text-center transition-all',
                          selectedDate === day.date
                            ? 'bg-primary-600 text-white'
                            : 'bg-white border border-gray-200 hover:border-primary-300'
                        )}
                      >
                        <p className={cn(
                          'text-xs',
                          selectedDate === day.date ? 'text-primary-200' : 'text-gray-500'
                        )}>
                          {day.month}月
                        </p>
                        <p className="text-2xl font-bold">{day.dayNum}</p>
                        <p className={cn(
                          'text-xs',
                          selectedDate === day.date ? 'text-primary-200' : 'text-gray-500'
                        )}>
                          {day.isToday ? '今天' : day.isTomorrow ? '明天' : day.day}
                        </p>
                        {day.isHoliday && (
                          <Badge variant="warning" size="sm" className="mt-1">
                            节假日
                          </Badge>
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock size={20} className="text-primary-600" />
                  选择时间
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-4 gap-2">
                  {timeSlots.map((time) => {
                    const isPast = selectedDate === new Date().toISOString().split('T')[0] &&
                      time < new Date().toTimeString().slice(0, 5);
                    return (
                      <button
                        key={time}
                        onClick={() => !isPast && setSelectedTime(time)}
                        disabled={isPast}
                        className={cn(
                          'py-3 rounded-xl font-medium transition-all',
                          selectedTime === time
                            ? 'bg-primary-600 text-white'
                            : isPast
                              ? 'bg-gray-100 text-gray-300 cursor-not-allowed'
                              : 'bg-white border border-gray-200 hover:border-primary-300'
                        )}
                      >
                        {time}
                      </button>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users size={20} className="text-primary-600" />
                  用餐人数
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-center gap-6">
                  <button
                    className="w-14 h-14 rounded-2xl bg-gray-100 flex items-center justify-center text-2xl hover:bg-gray-200 transition-colors"
                    onClick={() => setGuestCount(Math.max(1, guestCount - 1))}
                  >
                    -
                  </button>
                  <div className="text-center">
                    <span className="text-5xl font-bold font-serif text-primary-700">{guestCount}</span>
                    <p className="text-sm text-gray-500 mt-1">位客人</p>
                  </div>
                  <button
                    className="w-14 h-14 rounded-2xl bg-primary-100 flex items-center justify-center text-2xl text-primary-700 hover:bg-primary-200 transition-colors"
                    onClick={() => setGuestCount(guestCount + 1)}
                  >
                    +
                  </button>
                </div>
              </CardContent>
            </Card>

            {isHoliday(selectedDate) && (
              <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl">
                <p className="text-sm text-amber-800 flex items-start gap-2">
                  <AlertCircle size={18} className="flex-shrink-0 mt-0.5" />
                  <span>
                    <strong>温馨提示：</strong>
                    节假日为用餐高峰期，建议提前预订。到店时间可能会根据实际情况有所调整。
                  </span>
                </p>
              </div>
            )}
          </div>
        )}

        {step === 2 && (
          <div className="space-y-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <MapPin size={20} className="text-primary-600" />
                  选择桌位
                </CardTitle>
                <Badge variant="outline">{availableTables.length}个可用</Badge>
              </CardHeader>
              <CardContent>
                {availableTables.length === 0 ? (
                  <div className="py-8 text-center text-gray-400">
                    <AlertCircle size={48} className="mx-auto mb-4 opacity-50" />
                    <p>该时段没有符合条件的桌位</p>
                    <p className="text-sm mt-1">请调整时间或人数后重试</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {availableTables.map((table) => (
                      <button
                        key={table.id}
                        onClick={() => setSelectedTableId(table.id)}
                        className={cn(
                          'w-full p-4 rounded-xl border-2 transition-all text-left',
                          selectedTableId === table.id
                            ? 'border-primary-600 bg-primary-50'
                            : 'border-gray-200 hover:border-primary-300'
                        )}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-4">
                            <div
                              className="w-14 h-14 rounded-xl flex items-center justify-center text-white font-bold"
                              style={{ backgroundColor: tableStatusColor[table.status] }}
                            >
                              {table.name.slice(-1)}
                            </div>
                            <div>
                              <h4 className="font-semibold text-gray-900">{table.name}</h4>
                              <p className="text-sm text-gray-500">
                                {table.shape === 'round' ? '圆桌' : table.shape === 'rectangle' ? '长桌' : '方桌'}
                                {' · '}{table.capacity}人
                              </p>
                            </div>
                          </div>
                          {selectedTableId === table.id && (
                            <CheckCircle size={24} className="text-primary-600" />
                          )}
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {selectedTable && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">已选桌位信息</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-gray-500">日期</span>
                      <span className="font-medium">{formatDate(selectedDate)} {selectedTime}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">桌号</span>
                      <span className="font-medium">{selectedTable.name}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">人数</span>
                      <span className="font-medium">{guestCount}位</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        )}

        {step === 3 && (
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users size={20} className="text-primary-600" />
                  预订信息
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Input
                  label="姓名"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="请输入您的姓名"
                />
                <Input
                  label="手机号"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="请输入手机号"
                />
                <TextArea
                  label="特殊要求（可选）"
                  value={remark}
                  onChange={(e) => setRemark(e.target.value)}
                  placeholder="如：靠窗位置、儿童椅、忌口等"
                  rows={3}
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">预订确认</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="flex justify-between py-2 border-b">
                  <span className="text-gray-500">日期时间</span>
                  <span className="font-medium">{formatDate(selectedDate)} {selectedTime}</span>
                </div>
                <div className="flex justify-between py-2 border-b">
                  <span className="text-gray-500">桌位</span>
                  <span className="font-medium">{selectedTable?.name}</span>
                </div>
                <div className="flex justify-between py-2 border-b">
                  <span className="text-gray-500">用餐人数</span>
                  <span className="font-medium">{guestCount}位</span>
                </div>
                <div className="flex justify-between py-2">
                  <span className="text-gray-500">预订人</span>
                  <span className="font-medium">{customerName || '-'}</span>
                </div>
              </CardContent>
            </Card>

            <div className="p-4 bg-primary-50 rounded-xl">
              <h4 className="font-semibold text-primary-800 mb-2 flex items-center gap-2">
                <Sparkles size={18} />
                预订福利
              </h4>
              <ul className="text-sm text-primary-700 space-y-1">
                <li>• 优先安排靠窗位置</li>
                <li>• 赠送精美开胃小菜</li>
                <li>• 节假日优先服务</li>
              </ul>
            </div>
          </div>
        )}
      </div>

      <div className="fixed bottom-0 left-0 right-0 p-4 bg-white border-t shadow-lg">
        {step > 1 && (
          <Button
            variant="outline"
            block
            className="mb-3"
            onClick={() => setStep((s) => s - 1)}
          >
            上一步
          </Button>
        )}
        {step < 3 ? (
          <Button
            block
            size="lg"
            onClick={step === 1 ? handleNextStep1 : handleNextStep2}
          >
            下一步
            <ChevronRight size={18} className="ml-2" />
          </Button>
        ) : (
          <Button
            block
            size="lg"
            onClick={handleSubmit}
          >
            <Sparkles size={18} className="mr-2" />
            确认预订
          </Button>
        )}
      </div>
    </div>
  );
};
