import { useTranslation } from 'react-i18next';
import { CoursesCRUD } from '../components/CoursesCRUD';

export default function CoursesPage() {
  const { t } = useTranslation();

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">
          {t('nav.programs', 'Programs & Courses')}
        </h1>
        <p className="text-gray-500">
          Manage your educational programs and courses. Mark them as featured to display on the Home Page.
        </p>
      </div>

      <CoursesCRUD />
    </div>
  );
}
