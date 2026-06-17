import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bell,
  Check,
  Trash2,
  Settings,
  ArrowLeft,
  Clock,
  ChefHat,
  AlertCircle,
  CreditCard,
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '../components/ui/Tabs';
import { Badge } from '../components/ui/Badge';
import { useNotificationStore } from '../store/notificationStore';
import { formatDateTime } from '../utils/format';
import { cn } from '../lib/utils';
import type { Notification } from '../types';

const NotificationIcon = ({ type }: { type: Notification['type'] }) => {
  switch (type) {
    case 'order': return <ChefHat size={18} />;
    case 'reservation': return <Clock size={18} />;
    case 'reminder': return <AlertCircle size={18} />;
    case 'payment': return <CreditCard size={18} />;
    case 'service': return <Settings size={18} />;
  }
};

const typeColors = {
  order: 'bg-primary-100 text-primary-700',
  reservation: 'bg-blue-100 text-blue-700',
  reminder: 'bg-amber-100 text-amber-700',
  payment: 'bg-green-100 text-green-700',
  service: 'bg-purple-100 text-purple-700',
};

const typeLabels = {
  order: '订单通知',
  reservation: '预订通知',
  reminder: '提醒消息',
  payment: '支付通知',
  service: '服务呼叫',
};

export const Notifications = () => {
  const navigate = useNavigate();
  const { notifications, markAsRead, markAllAsRead, clearAll, deleteNotification } = useNotificationStore();

  const unreadCount = notifications.filter(n => !n.read).length;

  const handleNotificationClick = (notification: Notification) => {
    markAsRead(notification.id);
    if (notification.type === 'order' && notification.relatedId) {
      navigate(`/customer/order/${notification.relatedId}`);
    } else if (notification.type === 'reservation') {
      navigate('/admin/reservations');
    }
  };

  const groupedNotifications = {
    unread: notifications.filter(n => !n.read),
    read: notifications.filter(n => n.read),
  };

  const NotificationItem = ({ notification }: { notification: Notification }) => (
    <div
      className={cn(
        'p-4 rounded-xl border transition-all cursor-pointer group',
        notification.read
          ? 'bg-white border-gray-100 hover:bg-gray-50'
          : 'bg-primary-50 border-primary-200 hover:bg-primary-100'
      )}
      onClick={() => handleNotificationClick(notification)}
    >
      <div className="flex items-start gap-4">
        <div className={cn(
          'w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0',
          typeColors[notification.type]
        )}>
          <NotificationIcon type={notification.type} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="flex items-center gap-2">
                <h4 className="font-semibold text-gray-900">{notification.title}</h4>
                {!notification.read && (
                  <span className="w-2 h-2 rounded-full bg-primary-600 animate-pulse" />
                )}
              </div>
              <p className="text-sm text-gray-600 mt-1">{notification.message}</p>
            </div>
            <button
              onClick={(e) => { e.stopPropagation(); deleteNotification(notification.id); }}
              className="p-1 opacity-0 group-hover:opacity-100 text-gray-400 hover:text-red-500 transition-all"
            >
              <Trash2 size={16} />
            </button>
          </div>
          <div className="flex items-center gap-3 mt-3">
            <Badge variant="outline" size="sm">
              {typeLabels[notification.type]}
            </Badge>
            <span className="text-xs text-gray-400">{formatDateTime(notification.createdAt)}</span>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 pb-8">
      <div className="sticky top-0 z-30 bg-white border-b">
        <div className="flex items-center justify-between px-4 py-3">
          <button onClick={() => navigate(-1)} className="p-2 -ml-2">
            <ArrowLeft size={24} className="text-gray-600" />
          </button>
          <div className="flex items-center gap-2">
            <h1 className="font-bold font-serif text-lg">消息通知</h1>
            {unreadCount > 0 && (
              <Badge variant="primary" size="sm">{unreadCount}条未读</Badge>
            )}
          </div>
          <div className="flex gap-2">
            {unreadCount > 0 && (
              <Button variant="ghost" size="sm" onClick={() => markAllAsRead()}>
                <Check size={16} className="mr-1" />
                全部已读
              </Button>
            )}
          </div>
        </div>
      </div>

      <div className="px-4 py-4">
        <Tabs defaultValue="unread">
          <TabsList className="grid grid-cols-2 mb-4">
            <TabsTrigger value="unread">
              未读
              {groupedNotifications.unread.length > 0 && (
                <Badge variant="primary" size="sm" className="ml-2">
                  {groupedNotifications.unread.length}
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="read">
              已读
              {groupedNotifications.read.length > 0 && (
                <Badge variant="outline" size="sm" className="ml-2">
                  {groupedNotifications.read.length}
                </Badge>
              )}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="unread" className="mt-0 space-y-3">
            {groupedNotifications.unread.length === 0 ? (
              <EmptyState message="暂无未读消息" />
            ) : (
              groupedNotifications.unread
                .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
                .map(notification => (
                  <NotificationItem key={notification.id} notification={notification} />
                ))
            )}
          </TabsContent>

          <TabsContent value="read" className="mt-0 space-y-3">
            {groupedNotifications.read.length === 0 ? (
              <EmptyState message="暂无已读消息" />
            ) : (
              <>
                {groupedNotifications.read
                  .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
                  .slice(0, 20)
                  .map(notification => (
                    <NotificationItem key={notification.id} notification={notification} />
                  ))}

                {groupedNotifications.read.length > 0 && (
                  <Button
                    variant="outline"
                    block
                    className="mt-4"
                    onClick={() => { if (confirm('确定清空所有已读消息吗？')) clearAll(); }}
                  >
                    <Trash2 size={16} className="mr-2" />
                    清空已读消息
                  </Button>
                )}
              </>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

const EmptyState = ({ message }: { message: string }) => (
  <div className="py-16 text-center">
    <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-gray-100 flex items-center justify-center">
      <Bell size={40} className="text-gray-300" />
    </div>
    <p className="text-gray-400">{message}</p>
  </div>
);
