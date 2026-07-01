import { useState } from 'react';
import { Bell, AlertCircle, CheckCircle, Info, TrendingUp, Clock, Trash2 } from 'lucide-react';

interface Notification {
  id: number;
  type: 'alert' | 'info' | 'success' | 'update';
  title: string;
  message: string;
  time: string;
  read: boolean;
}

const initialNotifications: Notification[] = [
  { id: 1, type: 'alert', title: 'Tax Filing Deadline Approaching', message: 'Your income tax return for Y/A 2024/25 is due by 30 November 2025. Ensure all documents are ready.', time: '2 hours ago', read: false },
  { id: 2, type: 'update', title: 'New Tax Tables Released', message: 'APIT tax tables for 2025/26 assessment year have been published by the Inland Revenue Department.', time: '1 day ago', read: false },
  { id: 3, type: 'success', title: 'TIN Verification Complete', message: 'Your Taxpayer Identification Number has been successfully verified. You can now access all system features.', time: '3 days ago', read: false },
  { id: 4, type: 'info', title: 'Tax Relief Threshold Updated', message: 'Personal relief threshold has been increased to Rs. 3,600,000 for the 2024/25 assessment year.', time: '1 week ago', read: true },
  { id: 5, type: 'info', title: 'System Maintenance Completed', message: 'Scheduled system maintenance has been completed. All features are now available.', time: '2 weeks ago', read: true },
  { id: 6, type: 'update', title: 'AI Assistant Updated', message: 'The AI Tax Assistant has been updated with the latest Sri Lankan tax law information.', time: '3 weeks ago', read: true },
];

const typeConfig = {
  alert: { icon: AlertCircle, color: 'text-amber-500', bg: 'bg-amber-50', border: 'border-amber-100' },
  info: { icon: Info, color: 'text-blue-500', bg: 'bg-blue-50', border: 'border-blue-100' },
  success: { icon: CheckCircle, color: 'text-green-500', bg: 'bg-green-50', border: 'border-green-100' },
  update: { icon: TrendingUp, color: 'text-[#005BAC]', bg: 'bg-[#005BAC]/5', border: 'border-[#005BAC]/10' },
};

export default function Notifications() {
  const [notifications, setNotifications] = useState<Notification[]>(initialNotifications);
  const [filter, setFilter] = useState<'all' | 'unread'>('all');

  const shown = filter === 'unread' ? notifications.filter(n => !n.read) : notifications;
  const unreadCount = notifications.filter(n => !n.read).length;

  function markRead(id: number) {
    setNotifications(ns => ns.map(n => n.id === id ? { ...n, read: true } : n));
  }

  function markAllRead() {
    setNotifications(ns => ns.map(n => ({ ...n, read: true })));
  }

  function deleteNotification(id: number) {
    setNotifications(ns => ns.filter(n => n.id !== id));
  }

  return (
    <div className="p-4 lg:p-6 max-w-2xl mx-auto animate-fade-in">
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="w-10 h-10 bg-[#005BAC]/10 rounded-xl flex items-center justify-center">
              <Bell className="w-5 h-5 text-[#005BAC]" />
            </div>
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full text-white text-[10px] font-bold flex items-center justify-center">
                {unreadCount}
              </span>
            )}
          </div>
          <div>
            <h2 className="font-poppins font-bold text-slate-800 text-xl">Notifications</h2>
            <p className="font-inter text-xs text-slate-500">{unreadCount} unread messages</p>
          </div>
        </div>
        {unreadCount > 0 && (
          <button
            onClick={markAllRead}
            className="text-[#005BAC] font-inter text-sm font-medium hover:underline"
          >
            Mark all read
          </button>
        )}
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2 mb-5">
        {(['all', 'unread'] as const).map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-xl text-sm font-inter font-medium transition-all capitalize ${
              filter === f ? 'bg-[#005BAC] text-white' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            {f === 'all' ? `All (${notifications.length})` : `Unread (${unreadCount})`}
          </button>
        ))}
      </div>

      {/* Notifications list */}
      <div className="space-y-3">
        {shown.map(notif => {
          const { icon: Icon, color, bg, border } = typeConfig[notif.type];
          return (
            <div
              key={notif.id}
              onClick={() => markRead(notif.id)}
              className={`bg-white rounded-2xl border ${notif.read ? 'border-slate-100' : 'border-[#005BAC]/20 shadow-sm shadow-[#005BAC]/5'} p-5 cursor-pointer hover:border-slate-200 transition-all duration-200 relative`}
            >
              {!notif.read && (
                <div className="absolute top-4 right-4 w-2 h-2 bg-[#005BAC] rounded-full" />
              )}
              <div className="flex gap-4">
                <div className={`w-10 h-10 ${bg} border ${border} rounded-xl flex items-center justify-center flex-shrink-0`}>
                  <Icon className={`w-5 h-5 ${color}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <p className={`font-poppins font-semibold text-sm ${notif.read ? 'text-slate-600' : 'text-slate-800'}`}>
                      {notif.title}
                    </p>
                    <button
                      onClick={e => { e.stopPropagation(); deleteNotification(notif.id); }}
                      className="text-slate-300 hover:text-red-400 transition-colors flex-shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <p className="text-slate-500 font-inter text-xs mt-1 leading-relaxed">{notif.message}</p>
                  <div className="flex items-center gap-1 mt-2">
                    <Clock className="w-3 h-3 text-slate-400" />
                    <span className="text-slate-400 font-inter text-xs">{notif.time}</span>
                  </div>
                </div>
              </div>
            </div>
          );
        })}

        {shown.length === 0 && (
          <div className="bg-white rounded-3xl border border-slate-100 p-12 text-center">
            <Bell className="w-10 h-10 text-slate-200 mx-auto mb-3" />
            <p className="font-poppins font-semibold text-slate-400">No notifications</p>
            <p className="text-slate-400 font-inter text-sm mt-1">You're all caught up!</p>
          </div>
        )}
      </div>
    </div>
  );
}
