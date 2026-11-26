import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getCourses, deleteCourse } from '../services/courses.service';
import type { FullCourse } from '../types/course.types';
import { Plus, Edit2, Trash2, GripVertical, Search, ExternalLink, AlertTriangle } from 'lucide-react';
import { useTranslation } from 'react-i18next';

const mockUser = { id: 'admin1', name: 'Admin User' };

export const CoursesCRUD: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [courses, setCourses] = useState<FullCourse[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [deletingCourse, setDeletingCourse] = useState<FullCourse | null>(null);

  const loadCourses = async () => {
    setLoading(true);
    const data = await getCourses();
    setCourses(data);
    setLoading(false);
  };

  useEffect(() => {
    loadCourses();
  }, []);

  const confirmDelete = async () => {
    if (!deletingCourse) return;
    await deleteCourse(deletingCourse.id, mockUser, deletingCourse);
    setDeletingCourse(null);
    loadCourses();
  };

  const filteredCourses = courses.filter(course =>
    (course.titleAr && course.titleAr.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (course.titleEn && course.titleEn.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
      {/* Table Action Bar */}
      <div className="p-6 border-b border-gray-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-gray-50/50">
        <div className="relative flex-1 max-w-md w-full">
          <Search className="absolute start-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="بحث عن دورة..."
            className="w-full ps-10 pe-4 py-2 border border-gray-300 rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <button
          onClick={() => navigate('/dashboard/courses/create')}
          className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-semibold flex items-center gap-2 shadow-sm transition-colors"
        >
          <Plus size={18} /> إضافة دورة جديدة
        </button>
      </div>

      {/* Courses List Table */}
      {loading ? (
        <div className="text-center py-16 text-gray-500">جاري تحميل الدورات...</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3.5 text-start text-xs font-semibold text-gray-500 uppercase tracking-wider">التريب</th>
                <th className="px-6 py-3.5 text-start text-xs font-semibold text-gray-500 uppercase tracking-wider w-[320px] max-w-[320px]">الدورة</th>
                <th className="px-6 py-3.5 text-start text-xs font-semibold text-gray-500 uppercase tracking-wider">النوع والتصنيف</th>
                <th className="px-6 py-3.5 text-start text-xs font-semibold text-gray-500 uppercase tracking-wider">السعر</th>
                <th className="px-6 py-3.5 text-start text-xs font-semibold text-gray-500 uppercase tracking-wider">الحالة</th>
                <th className="px-6 py-3.5 text-end text-xs font-semibold text-gray-500 uppercase tracking-wider">إجراءات</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredCourses.map((course) => (
                <tr key={course.id} className="hover:bg-gray-50/80 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    <div className="flex items-center gap-2">
                      <GripVertical size={16} className="text-gray-400" />
                      <span>{course.order || 1}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 w-[320px] max-w-[320px]">
                    <div className="flex items-center gap-3">
                      {course.featuredImage ? (
                        <img className="h-10 w-14 rounded-lg object-cover border border-gray-200 flex-shrink-0" src={course.featuredImage} alt="" />
                      ) : (
                        <div className="h-10 w-14 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-sm flex-shrink-0">📖</div>
                      )}
                      <div className="truncate">
                        <div className="text-sm font-bold text-[#0F3D36] truncate" title={course.titleAr || course.titleEn}>
                          {course.titleAr || course.titleEn}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                    <span className="inline-block bg-gray-100 text-gray-700 px-2.5 py-1 rounded-md text-xs font-medium">
                      {course.type || 'individual'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-gray-900">
                    {course.isFree ? 'مجانية' : `${course.price} ${course.currency || 'ر.س'}`}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2.5 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${course.status === 'published' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                      {course.status === 'published' ? 'منشور' : 'مسودة'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-end text-sm font-medium">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => window.open(`/courses/${course.id}`, '_blank')}
                        className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-gray-100 rounded-lg transition-colors"
                        title="معاينة الدورة"
                      >
                        <ExternalLink size={18} />
                      </button>
                      <button
                        onClick={() => navigate(`/dashboard/courses/${course.id}/edit`)}
                        className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                        title="تعديل"
                      >
                        <Edit2 size={18} />
                      </button>
                      <button
                        onClick={() => setDeletingCourse(course)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        title="حذف"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredCourses.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-sm text-gray-500">
                    لا توجد دورات حالياً. اضغط "إضافة دورة جديدة" للبدء.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deletingCourse && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 text-center shadow-2xl">
            <div className="w-12 h-12 rounded-full bg-red-100 text-red-600 flex items-center justify-center mx-auto mb-4">
              <AlertTriangle size={24} />
            </div>
            <h3 className="text-lg font-bold text-gray-900 mb-2">حذف الدورة التعليمية</h3>
            <p className="text-sm text-gray-600 mb-6">
              هل أنت تأكد من رغبتك في حذف <strong className="text-gray-900">{deletingCourse.titleAr}</strong>؟ لا يمكن التراجع عن هذا الإجراء.
            </p>
            <div className="flex justify-center gap-3">
              <button
                onClick={() => setDeletingCourse(null)}
                className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
              >
                إلغاء
              </button>
              <button
                onClick={confirmDelete}
                className="px-5 py-2 rounded-lg text-sm font-medium text-white bg-red-600 hover:bg-red-700"
              >
                نعم، احذف
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
