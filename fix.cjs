const fs = require('fs');

function replaceFile(path, replacer) {
  if (fs.existsSync(path)) {
    const content = fs.readFileSync(path, 'utf8');
    const newContent = replacer(content);
    if (content !== newContent) {
      fs.writeFileSync(path, newContent);
      console.log('Fixed ' + path);
    }
  } else {
    console.log('File not found: ' + path);
  }
}

['src/features/courses/pages/CoursesPage.tsx', 'src/features/teachers/pages/TeachersPage.tsx', 'src/features/website-content/pages/WebsiteContentPage.tsx'].forEach(p => {
  replaceFile(p, c => c.replace(/import React(?:, \{[^}]*\})? from 'react';\r?\n/, ''));
});

replaceFile('src/features/home/sections/StatisticsSection.tsx', c => {
  return c.replace(/import \{ useRef, useEffect, useState \} from 'react';/, "import { useRef } from 'react';")
          .replace(/import \{ motion, useInView \} from 'framer-motion';/, "import { motion } from 'framer-motion';")
          .replace(/const inView = useInView\(sectionRef, \{ once: true, amount: 0\.3 \}\);\r?\n/, "");
});

const forms = [
  ['src/features/website-content/about/AboutForm.tsx', 'AboutContent', 'aboutId'],
  ['src/features/website-content/contact/ContactForm.tsx', 'ContactInfoContent', 'contactId'],
  ['src/features/website-content/cta/CTAForm.tsx', 'CTAContent', 'ctaId'],
  ['src/features/website-content/footer/FooterForm.tsx', 'FooterContent', 'footerId'],
  ['src/features/website-content/hero/HeroForm.tsx', 'HeroContent', 'heroId'],
  ['src/features/website-content/navbar/NavbarForm.tsx', 'NavbarContent', 'navbarId']
];

forms.forEach(([path, typeName, idName]) => {
  replaceFile(path, c => {
    let res = c.replace(new RegExp("import type \\\\{ " + typeName + " \\\\} from '\\.\\./types';\\\\r?\\\\n"), '');
    res = res.replace(new RegExp("const " + idName + " = watch\\('id'\\);\\\\r?\\\\n"), '');
    return res;
  });
});

replaceFile('src/features/website-content/navbar/NavbarForm.tsx', c => c.replace(/control, /g, '').replace(/ control /g, ' '));

replaceFile('src/features/website-content/services.ts', c => c.replace(/import \{ doc, getDoc, setDoc, updateDoc \} from 'firebase\/firestore';/, "import { doc, setDoc, updateDoc } from 'firebase/firestore';"));

replaceFile('src/features/website-content/statistics/StatisticsCRUD.tsx', c => c.replace(/const \{ t \} = useTranslation\(\);\r?\n/, ''));

replaceFile('src/shared/components/upload/ImageUploader.tsx', c => {
  return c.replace(/import \{ Upload, X, ImageIcon \} from 'lucide-react';/, "import { Upload, X } from 'lucide-react';")
          .replace(/const \{ t \} = useTranslation\(\);\r?\n/, '');
});
