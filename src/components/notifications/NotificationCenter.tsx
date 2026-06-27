import { useState } from 'react';
import {
  Bell,
  X,
  BookOpen,
  Award,
  CheckCircle,
  Trophy,
  Trash2,
  Clock,
} from 'lucide-react';

interface Notification {
  id: string;
  type: 'course_completed' | 'quiz_result' | 'badge_earned' | 'course_generated' | 'weekly_progress' | 'achievement';
  title: string;
  message: string;
  timestamp: Date;
  read: boolean;
  actionUrl?: string;
  dataNav?: string;
}

const mockNotifications: Notification[] = [
  {
    id: '1',
    type: 'badge_earned',
    title: 'New Badge Earned!',
    message: 'You earned the "Quick Learner" badge for completing 5 lessons in one day!',
    timestamp: new Date(Date.now() - 1000 * 60 * 5),
    read: false,
  },
  {
    id: '2',
    type: 'course_completed',
    title: 'Course Completed!',
    message: 'Congratulations! You completed Quantum Physics Fundamentals.',
    timestamp: new Date(Date.now() - 1000 * 60 * 30),
    read: false,
    actionUrl: '#!/certificate/1',
  },
  {
    id: '3',
    type: 'quiz_result',
    title: 'Quiz Passed!',
    message: 'You scored 92% on Section 2 Quiz: Wave-Particle Duality.',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2),
    read: true,
    actionUrl: '#!/quiz/sq2',
  },
  {
    id: '4',
    type: 'course_generated',
    title: 'Course Ready!',
    message: 'Your course "Molecular Biology Essentials" is ready to learn.',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24),
    read: true,
    actionUrl: '#!/course/2',
  },
  {
    id: '5',
    type: 'weekly_progress',
    title: 'Weekly Report',
    message: 'Great progress this week! You completed 12 lectures and 3 quizzes.',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2),
    read: true,
  },
];

const iconMap: Record<string, React.ElementType> = {
  badge_earned: Trophy,
  course_completed: CheckCircle,
  quiz_result: Award,
  course_generated: BookOpen,
  weekly_progress: Trophy,
  achievement: Trophy,
};

const typeColors: Record<string, string> = {
  badge_earned: 'bg-amber-100 text-amber-600',
  course_completed: 'bg-green-100 text-green-600',
  quiz_result: 'bg-primary-100 text-primary-600',
  course_generated: 'bg-secondary-100 text-secondary-600',
  weekly_progress: 'bg-indigo-100 text-indigo-600',
  achievement: 'bg-purple-100 text-purple-600',
};

function formatRelativeTime(date: Date): string {
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const minutes = Math.floor(diff / (1000 * 60));
  const hours = Math.floor(diff / (1000 * 60 * 60));
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));

  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 7) return `${days}d ago`;
  return date.toLocaleDateString();
}

export default function NotificationCenter() {
  const [notifications, setNotifications] = useState(mockNotifications);
  const [isOpen, setIsOpen] = useState(false);

  const unreadCount = notifications.filter(n => !n.read).length;

  const markAllRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const markAsRead = (id: string) => {
    setNotifications(prev =>
      prev.map(n => n.id === id ? { ...n, read: true } : n)
    );
  };

  const clearAll = () => {
    setNotifications([]);
    setIsOpen(false);
  };

  const deleteNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  return (
    <div className="relative">
      {/* Bell Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 rounded-xl hover:bg-gray-100 transition-colors"
      >
        <Bell className="w-5 h-5 text-gray-600" />
        {unreadCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 w-5 h-5 rounded-full bg-red-500 text-white text-xs font-bold flex items-center justify-center">
            {unreadCount}
          </span>
        )}
      </button>

      {/* Notification Panel */}
      {isOpen && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 z-40"
            onClick={() => setIsOpen(false)}
          />

          {/* Panel */}
          <div className="absolute right-0 top-full mt-2 w-96 max-h-[480px] bg-white rounded-2xl shadow-glass-lg border border-gray-100 z-50 flex flex-col">
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-gray-100">
              <h3 className="font-bold text-gray-900">Notifications</h3>
              <div className="flex items-center gap-2">
                {unreadCount > 0 && (
                  <button
                    onClick={markAllRead}
                    className="text-xs text-primary-600 hover:text-primary-700"
                  >
                    Mark all read
                  </button>
                )}
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-1 hover:bg-gray-100 rounded transition-colors"
                >
                  <X className="w-4 h-4 text-gray-400" />
                </button>
              </div>
            </div>

            {/* Notifications List */}
            <div className="flex-1 overflow-y-auto">
              {notifications.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mb-4">
                    <Bell className="w-8 h-8 text-gray-300" />
                  </div>
                  <p className="text-gray-600">All caught up!</p>
                  <p className="text-sm text-gray-400">No new notifications</p>
                </div>
              ) : (
                <div className="divide-y divide-gray-50">
                  {notifications.map((notification) => {
                    const Icon = iconMap[notification.type] || Bell;
                    const colorClass = typeColors[notification.type] || 'bg-gray-100 text-gray-600';

                    return (
                      <div
                        key={notification.id}
                        className={`p-4 hover:bg-gray-50 transition-colors relative group ${
                          !notification.read ? 'bg-primary-50/30' : ''
                        }`}
                      >
                        <div className="flex gap-3">
                          <div className={`w-10 h-10 rounded-xl ${colorClass} flex items-center justify-center flex-shrink-0`}>
                            <Icon className="w-5 h-5" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-2">
                              <p className="font-medium text-gray-900 text-sm">{notification.title}</p>
                              {!notification.read && (
                                <span className="w-2 h-2 rounded-full bg-primary-500 flex-shrink-0 mt-1.5" />
                              )}
                            </div>
                            <p className="text-sm text-gray-600 mt-0.5">{notification.message}</p>
                            <div className="flex items-center gap-3 mt-2">
                              <span className="text-xs text-gray-400 flex items-center gap-1">
                                <Clock className="w-3 h-3" />
                                {formatRelativeTime(notification.timestamp)}
                              </span>
                              {notification.actionUrl && (
                                <a
                                  href={notification.actionUrl}
                                  data-nav={notification.dataNav}
                                  onClick={() => {
                                  markAsRead(notification.id);
                                  setIsOpen(false);
                                }}
                                  className="text-xs text-primary-600 hover:underline"
                                >
                                  View
                                </a>
                              )}
                            </div>
                          </div>
                          {/* Actions */}
                          <button
                            onClick={() => deleteNotification(notification.id)}
                            className="opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:bg-gray-200 rounded"
                          >
                            <Trash2 className="w-4 h-4 text-gray-400" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Footer */}
            {notifications.length > 0 && (
              <div className="p-4 border-t border-gray-100">
                <button
                  onClick={clearAll}
                  className="w-full text-sm text-gray-500 hover:text-gray-700 text-center"
                >
                  Clear all notifications
                </button>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
