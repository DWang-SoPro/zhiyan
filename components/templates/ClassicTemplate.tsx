import React from 'react';
import { TemplateProps, A4Container } from './TemplateBase';

const ClassicTemplate: React.FC<TemplateProps> = ({ data, scale, highlightSection, primaryColor = '#000000' }) => {
  if (!data) return null;

  const { personalInfo, summary, sections } = data;

  const renderSectionHeader = (title: string, sectionId: string) => (
    <div 
      className={`border-b-2 border-black mb-3 mt-4 pb-1 transition-colors duration-300 ${highlightSection === sectionId ? 'bg-yellow-100' : ''}`}
    >
      <h2 className="text-lg font-bold uppercase tracking-wider">{title}</h2>
    </div>
  );

  return (
    <A4Container scale={scale} className="font-serif text-black">
      <div className="flex flex-col h-full">
        {/* Header */}
        <header className="text-center mb-6">
          <h1 className="text-3xl font-bold mb-2 uppercase" style={{ color: primaryColor }}>{personalInfo?.name || ''}</h1>
          <div className="text-sm flex justify-center flex-wrap gap-x-4 gap-y-1">
            {personalInfo?.email && <span>{personalInfo.email}</span>}
            {personalInfo?.phone && <span>{personalInfo.phone}</span>}
            {personalInfo?.location && <span>{personalInfo.location}</span>}
            {personalInfo?.linkedin && <span>{personalInfo.linkedin}</span>}
            {personalInfo?.portfolio && <span>{personalInfo.portfolio}</span>}
          </div>
        </header>

        {/* Summary */}
        {summary && (
          <section className={`mb-4 transition-colors duration-300 ${highlightSection === 'summary' ? 'bg-yellow-100' : ''}`}>
            <p className="text-sm leading-relaxed">{summary}</p>
          </section>
        )}

        {/* Sections */}
        {sections?.map(section => (
          <section key={section.id} className="mb-2">
            {renderSectionHeader(section.title, section.id)}
            
            <div className="flex flex-col gap-3">
              {section.items?.map(item => (
                <div key={item.id} className="flex flex-col">
                  {item.title && (
                    <div className="flex justify-between items-baseline">
                      <h3 className="text-base font-bold">{item.title}</h3>
                      {item.dateRange && <span className="text-sm font-semibold">{item.dateRange}</span>}
                    </div>
                  )}
                  {(item.subtitle || item.location || item.gpa) && (
                    <div className="flex justify-between items-baseline mb-1 text-sm italic">
                      {item.subtitle && <span>{item.subtitle}</span>}
                      {item.location && <span>{item.location}</span>}
                      {item.gpa && <span>GPA: {item.gpa}</span>}
                    </div>
                  )}
                  {item.courses && <div className="text-sm text-black mb-1">主修课程：{item.courses}</div>}
                  {item.description && <div className="text-sm text-black mb-1">{item.description}</div>}
                  {item.bullets && item.bullets.length > 0 && (
                    <ul className="list-disc list-outside ml-5 text-sm space-y-1">
                      {item.bullets.map(bullet => (
                        <li key={bullet.id} className="leading-snug text-black">{bullet.rewritten || bullet.raw}</li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>
    </A4Container>
  );
};

export default ClassicTemplate;