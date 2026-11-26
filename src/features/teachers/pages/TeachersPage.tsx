import { useTranslation } from 'react-i18next';
import { TeachersCRUD } from '../components/TeachersCRUD';

export default function TeachersPage() {
  const { t } = useTranslation();

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">
          {t('nav.teachers', 'Teachers & Staff')}
        </h1>
        <p className="text-gray-500">
          Manage your teaching staff. Upload their photos, set their bios, and mark them as featured to display on the Home Page.
        </p>
      </div>

      <TeachersCRUD />
    </div>
  );
}
