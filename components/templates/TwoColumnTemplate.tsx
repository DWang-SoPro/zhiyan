import React from 'react';
import { TemplateProps, A4Container } from './TemplateBase';

const TwoColumnTemplate: React.FC<TemplateProps> = ({ data, scale, highlightSection, primaryColor = '#1e293b' }) => {
  if (!data) return null;

  const { personalInfo, summary, sections } = data;

  const leftTypes = ['skills', 'languages', 'contact', 'volunteer'];
  const leftSections = sections?.filter(s => leftTypes.includes(s.type.toLowerCase())) || [];
  const rightSections = sections?.filter(s => !leftTypes.includes(s.type.toLowerCase())) || [];

  const renderSectionHeader = (title: string, sectionId: string, isLeft: boolean) => (
    <h2 
      className={`text-lg font-bold uppercase tracking-wider mb-3 pb-1 border-b-2 transition-colors duration-300 
      ${isLeft ? 'border-white/20 text-white' : 'border-gray-200 text-gray-800'}
      ${highlightSection === sectionId ? (isLeft ? 'bg-white/20' : 'bg-yellow-100') : ''}`}
    >
      {title}
    </h2>
  );

  return (
    <A4Container scale={scale} className="font-sans !p-0 flex">
      {/* Left Sidebar */}
      <div className="w-[35%] h-full p-8 text-white flex flex-col" style={{ backgroundColor: primaryColor }}>
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2 break-words leading-tight">{personalInfo?.name || ''}</h1>
        </div>

        <div className="flex flex-col gap-3 mb-8 text-sm opacity-90">
          {personalInfo?.email && <div>{personalInfo.email}</div>}
          {personalInfo?.phone && <div>{personalInfo.phone}</div>}
          {personalInfo?.location && <div>{personalInfo.location}</div>}
          {personalInfo?.linkedin && <div className="break-all">{personalInfo.linkedin}</div>}
          {personalInfo?.portfolio && <div className="break-all">{personalInfo.portfolio}</div>}
        </div>

        {leftSections.map(section => (
          <div key={section.id} className="mb-6">
            {renderSectionHeader(section.title, section.id, true)}
            <div className="flex flex-col gap-3">
              {section.items?.map(item => (
                <div key={item.id} className="text-sm">
                  <div className="font-semibold">{item.title}</div>
                  {item.subtitle && <div className="opacity-80 text-xs mt-0.5">{item.subtitle}</div>}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Right Main */}
      <div className="w-[65%] h-full p-8 bg-white text-gray-800 flex flex-col">
        {summary && (
          <section className={`mb-6 transition-colors duration-300 ${highlightSection === 'summary' ? 'bg-yellow-100' : ''}`}>
            <h2 className="text-lg font-bold uppercase tracking-wider mb-3 pb-1 border-b-2 border-gray-200 text-gray-800">Profile</h2>
            <p className="text-sm leading-relaxed text-black">{summary}</p>
          </section>
        )}

        {rightSections.map(section => (
          <section key={section.id} className="mb-6">
            {renderSectionHeader(section.title, section.id, false)}
            
            <div className="flex flex-col gap-5">
              {section.items?.map(item => (
                <div key={item.id} className="flex flex-col">
                  {item.title && (
                    <div className="flex justify-between items-start">
                      <h3 className="text-base font-bold text-gray-900">{item.title}</h3>
                      {item.dateRange && <span className="text-sm font-semibold text-black whitespace-nowrap ml-2">{item.dateRange}</span>}
                    </div>
                  )}
                  {(item.subtitle || item.location || item.gpa) && (
                    <div className="flex justify-between items-baseline text-sm font-semibold text-black mt-0.5">
                      {item.subtitle && <span>{item.subtitle}</span>}
                      {item.location && <span className="text-black italic">{item.location}</span>}
                      {item.gpa && <span className="text-black">GPA: {item.gpa}</span>}
                    </div>
                  )}
                  {item.courses && <div className="text-sm text-black mt-1">主修课程：{item.courses}</div>}
                  {item.description && <div className="text-sm text-black mt-1">{item.description}</div>}
                  {item.bullets && item.bullets.length > 0 && (
                    <ul className="list-disc list-outside ml-4 text-sm space-y-1.5 mt-2">
                      {item.bullets.map(bullet => (
                        <li key={bullet.id} className="text-black leading-snug">{bullet.rewritten || bullet.raw}</li>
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

export default TwoColumnTemplate;