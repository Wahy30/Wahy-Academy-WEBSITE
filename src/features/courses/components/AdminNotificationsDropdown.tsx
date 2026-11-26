import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, Star, HelpCircle, ExternalLink } from 'lucide-react';
import {
  subscribeAdminNotifications,
  markNotificationAsRead,
  type AdminNotification,
} from '../services/notifications.service';
import { useLanguageStore } from '@/shared/store/language.store';

export default function AdminNotificationsDropdown() {
  const { language } = useLanguageStore();
  const isAr = language === 'ar';
  const navigate = useNavigate();

  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState<AdminNotification[]>([]);
  const [loading, setLoading] = useState(true);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setLoading(true);
    const unsubscribe = subscribeAdminNotifications((data) => {
      setNotifications(data);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Close dropdown on click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const handleNotificationClick = async (notification: AdminNotification) => {
    if (!notification.isRead) {
      await markNotificationAsRead(notification.id);
      setNotifications((prev) =>
        prev.map((n) => (n.id === notification.id ? { ...n, isRead: true } : n))
      );
    }
    setIsOpen(false);

    // Target tab based on notification type
    const tabParam = notification.type === 'review' ? 'reviews' : 'faq';
    navigate(`/dashboard/courses/${notification.courseId}/edit?tab=${tabParam}`);
  };

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Bell Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative w-9 h-9 rounded-xl bg-[#F8F6F3] text-[#6B7280] flex items-center justify-center hover:bg-[#E5E7EB] transition-colors"
        title={isAr ? 'الإشعارات' : 'Notifications'}
      >
        <Bell size={18} />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -end-1 bg-[#DC2626] text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center border-2 border-white animate-pulse">
            {unreadCount}
          </span>
        )}
      </button>

      {/* Dropdown Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            transition={{ duration: 0.15 }}
            className={`absolute end-0 mt-3 w-80 sm:w-96 bg-white rounded-2xl shadow-2xl border border-gray-200 overflow-hidden z-50`}
            dir={isAr ? 'rtl' : 'ltr'}
          >
            {/* Dropdown Header */}
            <div className="p-4 bg-[#0F3D36] text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Bell size={16} className="text-[#C8A97E]" />
                <h3 className="font-bold text-sm">
                  {isAr ? 'إشعارات النظام' : 'System Notifications'}
                </h3>
              </div>
              {unreadCount > 0 && (
                <span className="text-xs bg-[#C8A97E] text-[#0F3D36] font-bold px-2 py-0.5 rounded-full">
                  {unreadCount} {isAr ? 'جديد' : 'new'}
                </span>
              )}
            </div>

            {/* Notifications List */}
            <div className="max-h-96 overflow-y-auto divide-y divide-gray-100">
              {loading && notifications.length === 0 ? (
                <div className="p-6 text-center text-xs text-gray-400">
                  {isAr ? 'جاري التحميل...' : 'Loading...'}
                </div>
              ) : notifications.length === 0 ? (
                <div className="p-8 text-center text-xs text-gray-400 space-y-1">
                  <p className="font-semibold text-gray-500">
                    {isAr ? 'لا توجد إشعارات حتى الآن' : 'No notifications yet'}
                  </p>
                  <p>{isAr ? 'ستظهر هنا تقييمات وأسئلة الطلاب الجديدة' : 'New reviews and questions will appear here'}</p>
                </div>
              ) : (
                notifications.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => handleNotificationClick(item)}
                    className={`p-4 hover:bg-gray-50 transition-colors cursor-pointer flex items-start gap-3 relative ${
                      !item.isRead ? 'bg-[#0F3D36]/5 font-medium' : ''
                    }`}
                  >
                    {!item.isRead && (
                      <span className="w-2 h-2 rounded-full bg-[#0F3D36] shrink-0 mt-1.5" />
                    )}

                    <div className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 mt-0.5 bg-[#F8F6F3]">
                      {item.type === 'review' ? (
                        <Star size={16} className="text-[#C8A97E]" />
                      ) : (
                        <HelpCircle size={16} className="text-[#0F3D36]" />
                      )}
                    </div>

                    <div className="flex-1 min-w-0 space-y-1">
                      <div className="flex items-center justify-between">
                        <p className="text-xs font-bold text-gray-900 truncate">
                          {item.title}
                        </p>
                        <span className="text-[10px] text-gray-400 shrink-0">
                          {new Date(item.createdAt).toLocaleTimeString(isAr ? 'ar-EG' : 'en-US', {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      </div>
                      <p className="text-xs text-gray-600 line-clamp-2 leading-relaxed">
                        {item.message}
                      </p>
                      <div className="flex items-center gap-1 text-[10px] text-indigo-600 font-bold pt-1">
                        <span>{isAr ? 'تعديل الدورة' : 'Edit Course'}</span>
                        <ExternalLink size={10} />
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
