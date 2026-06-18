import React from 'react';
import { TemplateProps, A4Container } from './TemplateBase';

const ModernTemplate: React.FC<TemplateProps> = ({ data, scale, highlightSection, primaryColor = '#2563eb' }) => {
  if (!data) return null;

  const { personalInfo, summary, sections } = data;

  const renderSectionHeader = (title: string, sectionId: string) => (
    <div 
      className={`mb-4 mt-6 flex items-center gap-3 transition-colors duration-300 ${highlightSection === sectionId ? 'bg-yellow-100' : ''}`}
    >
      <h2 className="text-xl font-bold tracking-wide" style={{ color: primaryColor }}>{title}</h2>
      <div className="flex-grow h-px opacity-30" style={{ backgroundColor: primaryColor }}></div>
    </div>
  );

  return (
    <A4Container scale={scale} className="font-sans text-gray-800">
      <div className="flex flex-col h-full">
        {/* Header */}
        <header className="mb-8">
          <h1 className="text-4xl font-extrabold mb-3 tracking-tight text-gray-900">{personalInfo?.name || ''}</h1>
          <div className="text-sm font-medium text-gray-600 flex flex-wrap gap-x-5 gap-y-2">
            {personalInfo?.email && <span className="flex items-center">{personalInfo.email}</span>}
            {personalInfo?.phone && <span className="flex items-center">{personalInfo.phone}</span>}
            {personalInfo?.location && <span className="flex items-center">{personalInfo.location}</span>}
            {personalInfo?.linkedin && <span className="flex items-center">{personalInfo.linkedin}</span>}
            {personalInfo?.portfolio && <span className="flex items-center">{personalInfo.portfolio}</span>}
          </div>
        </header>

        {/* Summary */}
        {summary && (
          <section className={`mb-6 transition-colors duration-300 ${highlightSection === 'summary' ? 'bg-yellow-100' : ''}`}>
            <p className="text-sm leading-relaxed text-black">{summary}</p>
          </section>
        )}

        {/* Sections */}
        {sections?.map(section => (
          <section key={section.id} className="mb-4">
            {renderSectionHeader(section.title, section.id)}
            
            {section.type === 'skills' ? (
              <div className="flex flex-wrap gap-2">
                {section.items?.map(item => (
                  <span
                    key={item.id}
                    className="px-3 py-1 text-xs font-semibold rounded-full bg-opacity-10 border border-opacity-20"
                    style={{ backgroundColor: `${primaryColor}15`, color: primaryColor, borderColor: primaryColor }}
                  >
                    {item.title}
                  </span>
                ))}
              </div>
            ) : (
              <div className="flex flex-col gap-5">
                {section.items?.map(item => (
                  <div key={item.id} className="flex flex-col">
                    {item.title && (
                      <div className="flex justify-between items-start mb-1">
                        <div>
                          <h3 className="text-base font-bold text-gray-900">{item.title}</h3>
                          {item.subtitle && <div className="text-sm font-semibold text-black mt-0.5">{item.subtitle}</div>}
                        </div>
                        <div className="text-right">
                          {item.dateRange && <div className="text-sm font-semibold" style={{ color: primaryColor }}>{item.dateRange}</div>}
                          {item.location && <div className="text-xs text-black mt-0.5">{item.location}</div>}
                          {item.gpa && <div className="text-xs text-black mt-0.5">GPA: {item.gpa}</div>}
                        </div>
                      </div>
                    )}
                    {item.courses && <div className="text-sm text-black mt-1">主修课程：{item.courses}</div>}
                    {item.description && <div className="text-sm text-black mt-1">{item.description}</div>}
                    {item.bullets && item.bullets.length > 0 && (
                      <ul className="list-none ml-0 text-sm space-y-1.5 mt-2">
                        {item.bullets.map(bullet => (
                          <li key={bullet.id} className="text-black flex items-start">
                            <span className="mr-2 mt-1.5 h-1.5 w-1.5 rounded-full flex-shrink-0" style={{ backgroundColor: primaryColor }}></span>
                            <span className="leading-relaxed">{bullet.rewritten || bullet.raw}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
        ))}
      </div>
    </A4Container>
  );
};

export default ModernTemplate;