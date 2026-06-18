import React from 'react';
import { TemplateProps, A4Container } from './TemplateBase';

const AcademicTemplate: React.FC<TemplateProps> = ({ data, scale, highlightSection, primaryColor = '#000000' }) => {
  if (!data) return null;

  const { personalInfo, summary, sections } = data;

  const renderSectionHeader = (title: string, sectionId: string) => (
    <div 
      className={`mb-4 mt-6 border-b border-gray-400 pb-1 transition-colors duration-300 ${highlightSection === sectionId ? 'bg-yellow-100' : ''}`}
    >
      <h2 className="text-xl font-bold tracking-wide uppercase" style={{ color: primaryColor }}>{title}</h2>
    </div>
  );

  const isPublication = (title: string, type: string) => {
    const t = (title + type).toLowerCase();
    return t.includes('publication') || t.includes('paper') || t.includes('research');
  };

  return (
    <A4Container scale={scale} className="font-serif text-black leading-relaxed">
      <div className="flex flex-col h-full">
        {/* Header */}
        <header className="text-center mb-8">
          <h1 className="text-4xl font-normal mb-3" style={{ color: primaryColor }}>{personalInfo?.name || 'Curriculum Vitae'}</h1>
          <div className="text-sm flex justify-center flex-wrap gap-x-6 gap-y-1">
            {personalInfo?.email && <span>{personalInfo.email}</span>}
            {personalInfo?.phone && <span>{personalInfo.phone}</span>}
            {personalInfo?.location && <span>{personalInfo.location}</span>}
            {personalInfo?.linkedin && <span>{personalInfo.linkedin}</span>}
            {personalInfo?.portfolio && <span>{personalInfo.portfolio}</span>}
          </div>
        </header>

        {/* Summary */}
        {summary && (
          <section className={`mb-6 transition-colors duration-300 ${highlightSection === 'summary' ? 'bg-yellow-100' : ''}`}>
            <p className="text-base text-justify">{summary}</p>
          </section>
        )}

        {/* Sections */}
        {sections?.map(section => (
          <section key={section.id} className="mb-6">
            {renderSectionHeader(section.title, section.id)}
            
            <div className="flex flex-col gap-5">
              {section.items?.map(item => {
                const isPub = isPublication(section.title, section.type);
                return (
                  <div key={item.id} className="flex flex-col">
                    {!isPub && item.title && (
                      <div className="flex justify-between items-baseline mb-0.5">
                        <h3 className="text-lg font-bold">{item.title}</h3>
                        {item.dateRange && <span className="text-base whitespace-nowrap ml-4">{item.dateRange}</span>}
                      </div>
                    )}

                    {!isPub && (item.subtitle || item.location || item.gpa) && (
                      <div className="flex justify-between items-baseline text-base italic mb-1.5">
                        {item.subtitle && <span>{item.subtitle}</span>}
                        {item.location && <span>{item.location}</span>}
                        {item.gpa && <span>GPA: {item.gpa}</span>}
                      </div>
                    )}

                    {item.courses && <div className="text-base italic mb-1.5">主修课程：{item.courses}</div>}
                    {item.description && <div className="text-base mb-1.5">{item.description}</div>}

                    {/* Academic handling: For publications, use a hanging indent style */}
                    {item.bullets && item.bullets.length > 0 && (
                      <ul className={`${isPub ? 'list-none pl-6 -indent-6' : 'list-disc list-outside ml-6'} text-base space-y-1.5`}>
                        {item.bullets.map(bullet => (
                          <li key={bullet.id}>
                            {isPub && (item.dateRange || item.title) && <span className="font-bold mr-2">{item.dateRange || item.title}</span>}
                            <span>{bullet.rewritten || bullet.raw}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </A4Container>
  );
};

export default AcademicTemplate;