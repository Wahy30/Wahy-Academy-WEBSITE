import { motion } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { collection, getCountFromServer } from 'firebase/firestore';
import { db } from '@/firebase/firestore';
import { Users, BookOpen, GraduationCap, MessageSquare, TrendingUp } from 'lucide-react';
import { useLanguageStore } from '@/shared/store/language.store';
import { useAuthStore } from '@/shared/store/auth.store';

interface StatCard {
  labelAr: string;
  labelEn: string;
  value: number | string;
  icon: React.ReactNode;
  color: string;
  bg: string;
  trend?: string;
}

function StatCardSkeleton() {
  return (
    <div className="bg-white rounded-2xl p-6 border border-[#E5E7EB] animate-pulse">
      <div className="flex items-center justify-between mb-4">
        <div className="w-12 h-12 rounded-xl bg-gray-200" />
        <div className="h-4 w-16 bg-gray-100 rounded-full" />
      </div>
      <div className="h-8 w-24 bg-gray-200 rounded-lg mb-1" />
      <div className="h-4 w-32 bg-gray-100 rounded-full" />
    </div>
  );
}

function useOverviewStats() {
  return useQuery({
    queryKey: ['dashboard-overview'],
    queryFn: async () => {
      const [teachers, courses, enrollments, messages] = await Promise.all([
        getCountFromServer(collection(db, 'teachers')),
        getCountFromServer(collection(db, 'courses')),
        getCountFromServer(collection(db, 'enrollments')),
        getCountFromServer(collection(db, 'contactMessages')),
      ]);
      return {
        teachers: teachers.data().count,
        courses: courses.data().count,
        enrollments: enrollments.data().count,
        messages: messages.data().count,
      };
    },
    staleTime: 1000 * 60 * 2,
  });
}

const containerVariants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08 } },
};
const itemVariants = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4 } },
};

export default function OverviewPage() {
  const { data: stats, isLoading } = useOverviewStats();
  const { language } = useLanguageStore();
  const { user } = useAuthStore();
  const isAr = language === 'ar';

  const cards: StatCard[] = [
    {
      labelAr: 'المعلمون',
      labelEn: 'Teachers',
      value: stats?.teachers ?? 0,
      icon: <Users size={22} />,
      color: 'text-[#0F3D36]',
      bg: 'bg-[#0F3D36]/10',
    },
    {
      labelAr: 'البرامج',
      labelEn: 'Programs',
      value: stats?.courses ?? 0,
      icon: <BookOpen size={22} />,
      color: 'text-[#C8A97E]',
      bg: 'bg-[#C8A97E]/15',
    },
    {
      labelAr: 'التسجيلات',
      labelEn: 'Enrollments',
      value: stats?.enrollments ?? 0,
      icon: <GraduationCap size={22} />,
      color: 'text-[#16A34A]',
      bg: 'bg-[#16A34A]/10',
    },
    {
      labelAr: 'الرسائل',
      labelEn: 'Messages',
      value: stats?.messages ?? 0,
      icon: <MessageSquare size={22} />,
      color: 'text-[#D97706]',
      bg: 'bg-[#D97706]/10',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-l from-[#0F3D36] to-[#1B6B5F] rounded-2xl p-6 text-white overflow-hidden relative"
      >
        <div className="absolute top-0 end-0 w-40 h-40 rounded-full bg-white/5 -translate-y-1/2 translate-x-1/3" />
        <div className="absolute bottom-0 start-16 w-24 h-24 rounded-full bg-[#C8A97E]/20 translate-y-1/2" />
        <div className="relative z-10">
          <p className="text-white/70 text-sm mb-1">
            {isAr ? 'مرحباً بعودتك،' : 'Welcome back,'}
          </p>
          <h2 className="text-2xl font-bold mb-2">
            {user?.displayName ?? user?.email}
          </h2>
          <p className="text-white/60 text-sm">
            {isAr
              ? 'هذه لمحة سريعة عن آخر الأنشطة في وحي أكاديمي'
              : 'Here is a quick overview of the latest activity in Wahy Academy'}
          </p>
        </div>
      </motion.div>

      {/* Stat Cards */}
      <div>
        <h3 className="text-base font-bold text-[#1F2937] mb-4">
          {isAr ? 'الإحصائيات العامة' : 'General Statistics'}
        </h3>
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
            {[1, 2, 3, 4].map((i) => <StatCardSkeleton key={i} />)}
          </div>
        ) : (
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="show"
            className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5"
          >
            {cards.map((card) => (
              <motion.div
                key={card.labelEn}
                variants={itemVariants}
                className="bg-white rounded-2xl p-6 border border-[#E5E7EB] hover:shadow-[0_10px_30px_rgba(0,0,0,0.06)] transition-shadow"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className={`w-12 h-12 rounded-xl ${card.bg} ${card.color} flex items-center justify-center`}>
                    {card.icon}
                  </div>
                  <div className="flex items-center gap-1 text-[#16A34A] text-xs font-medium bg-[#16A34A]/10 px-2 py-1 rounded-full">
                    <TrendingUp size={12} />
                    <span>{isAr ? 'نشط' : 'Active'}</span>
                  </div>
                </div>
                <p className="text-3xl font-bold text-[#1F2937] mb-1">
                  {typeof card.value === 'number' ? card.value.toLocaleString() : card.value}
                </p>
                <p className="text-[#6B7280] text-sm">
                  {isAr ? card.labelAr : card.labelEn}
                </p>
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>

      {/* Quick Actions */}
      <div>
        <h3 className="text-base font-bold text-[#1F2937] mb-4">
          {isAr ? 'إجراءات سريعة' : 'Quick Actions'}
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { labelAr: 'إضافة معلم', labelEn: 'Add Teacher', path: '/dashboard/teachers', icon: <Users size={20} />, color: 'text-[#0F3D36]', bg: 'bg-[#0F3D36]/10' },
            { labelAr: 'إضافة برنامج', labelEn: 'Add Program', path: '/dashboard/courses', icon: <BookOpen size={20} />, color: 'text-[#C8A97E]', bg: 'bg-[#C8A97E]/15' },
            { labelAr: 'تحرير المحتوى', labelEn: 'Edit Content', path: '/dashboard/content', icon: <GraduationCap size={20} />, color: 'text-[#16A34A]', bg: 'bg-[#16A34A]/10' },
            { labelAr: 'الرسائل', labelEn: 'View Messages', path: '/dashboard/contact', icon: <MessageSquare size={20} />, color: 'text-[#D97706]', bg: 'bg-[#D97706]/10' },
          ].map((action) => (
            <a
              key={action.path}
              href={action.path}
              className="bg-white rounded-xl p-4 border border-[#E5E7EB] hover:border-[#C8A97E]/40 hover:shadow-[0_4px_20px_rgba(0,0,0,0.06)] transition-all group text-center"
            >
              <div className={`w-10 h-10 rounded-xl ${action.bg} ${action.color} flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform`}>
                {action.icon}
              </div>
              <p className="text-sm font-semibold text-[#1F2937]">
                {isAr ? action.labelAr : action.labelEn}
              </p>
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
