import type { Teacher } from '../types';
import { useLanguageStore } from '@/shared/store/language.store';
import { FacebookIcon, WhatsAppIcon, LinkedinIcon, TwitterIcon } from '@/shared/components/ui/SocialIcons';

interface TeacherCardProps {
  teacher: Teacher;
}

export function TeacherCard({ teacher }: TeacherCardProps) {
  const { language } = useLanguageStore();
  const isAr = language === 'ar';

  const name = isAr ? teacher.nameAr : teacher.nameEn;
  const title = isAr ? teacher.titleAr : teacher.titleEn;
  const bio = isAr ? teacher.shortBioAr : teacher.shortBioEn;

  // Format WhatsApp link correctly if available
  const whatsappUrl = teacher.whatsapp
    ? teacher.whatsapp.startsWith('http')
      ? teacher.whatsapp
      : `https://wa.me/${teacher.whatsapp.replace(/\D/g, '')}`
    : undefined;

  return (
    <div className="group bg-white rounded-3xl overflow-hidden shadow-[0_4px_20px_rgba(0,0,0,0.06)] hover:shadow-[0_15px_40px_rgba(0,0,0,0.12)] transition-all duration-300 flex flex-col h-full border border-gray-100/80">
      {/* Photo Container */}
      <div className="relative overflow-hidden aspect-square bg-gray-100">
        {teacher.image ? (
          <img
            src={teacher.image}
            alt={name}
            className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-[#0F3D36]/20 to-[#0F3D36]/40 flex items-center justify-center">
            <span className="text-5xl">👤</span>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0F3D36]/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
      </div>

      {/* Info Content */}
      <div className="p-5 flex flex-col flex-1">
        <h3 className="font-bold text-[#1F2937] text-base mb-1 line-clamp-1 group-hover:text-[#0F3D36] transition-colors">
          {name}
        </h3>
        
        <p className="text-[#C8A97E] text-xs font-semibold mb-3 line-clamp-1">
          {title}
        </p>

        {bio && (
          <p className="text-[#6B7280] text-xs leading-relaxed mb-4 line-clamp-2 flex-1">
            {bio}
          </p>
        )}

        {/* Dynamic Social Icons */}
        <div className="flex items-center gap-2 mt-auto pt-2 border-t border-gray-100">
          {teacher.facebook && (
            <a
              href={teacher.facebook}
              target="_blank"
              rel="noopener noreferrer"
              title="Facebook"
              className="w-8 h-8 rounded-full bg-[#0F3D36]/10 text-[#0F3D36] flex items-center justify-center hover:bg-[#1877F2] hover:text-white transition-colors"
            >
              <FacebookIcon size={14} />
            </a>
          )}

          {teacher.twitter && (
            <a
              href={teacher.twitter}
              target="_blank"
              rel="noopener noreferrer"
              title="Twitter / X"
              className="w-8 h-8 rounded-full bg-[#0F3D36]/10 text-[#0F3D36] flex items-center justify-center hover:bg-black hover:text-white transition-colors"
            >
              <TwitterIcon size={14} />
            </a>
          )}

          {teacher.linkedin && (
            <a
              href={teacher.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              title="LinkedIn"
              className="w-8 h-8 rounded-full bg-[#0F3D36]/10 text-[#0F3D36] flex items-center justify-center hover:bg-[#0A66C2] hover:text-white transition-colors"
            >
              <LinkedinIcon size={14} />
            </a>
          )}

          {whatsappUrl && (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              title="WhatsApp"
              className="w-8 h-8 rounded-full bg-[#0F3D36]/10 text-[#0F3D36] flex items-center justify-center hover:bg-[#25D366] hover:text-white transition-colors"
            >
              <WhatsAppIcon size={14} />
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
