/**
 * ============================================================
 * Resume Scoring Engine
 * ============================================================
 * 
 * Five-dimension scoring engine for resume evaluation
 * Weights: ATS 25%, Content 25%, JobMatch 20%, Structure 15%, Language 15%
 * 
 * NOTE: Scores are estimates only, NOT from real ATS systems
 */

const STRONG_VERBS = [
  'led', 'developed', 'optimized', 'launched', 'achieved',
  'reduced', 'increased', 'designed', 'implemented', 'managed',
  'created', 'built', 'delivered', 'improved', 'spearheaded',
  'architected', 'established', 'spearheaded', 'transformed', 'streamlined'
];

const STAR_PATTERNS = [
  /\b(situation|task|action|result)\b/gi,
  /\b(context|challenge|approach|outcome)\b/gi,
];

const XYZ_PATTERN = /accomplished.*measured by.*by doing/i;

/**
 * Calculate ATS (Applicant Tracking System) compatibility score
 * Focuses on format compliance, date consistency, and strong verb usage
 * @param {Object} resumeData - Structured resume data
 * @returns {number} Score 0-100
 */
function calculateATSScore(resumeData) {
  let score = 0;
  const maxScore = 100;
  
  // Format compliance (40%)
  const hasStandardSections = ['education', 'experience', 'skills'].every(type =>
    resumeData.sections.some(s => s.type === type)
  );
  score += hasStandardSections ? 40 : 0;
  
  // Date format consistency (30%)
  const allDatesValid = resumeData.sections.every(section =>
    section.items.every(item => {
      if (!item.dateRange) return true;
      return /\d{4}/.test(item.dateRange); // Has year
    })
  );
  score += allDatesValid ? 30 : 0;
  
  // Strong verb usage (30%)
  const bullets = getAllBullets(resumeData);
  const strongVerbCount = bullets.filter(b =>
    STRONG_VERBS.some(verb => b.raw.toLowerCase().includes(verb))
  ).length;
  const verbRatio = bullets.length > 0 ? strongVerbCount / bullets.length : 0;
  score += Math.round(verbRatio * 30);
  
  return Math.min(maxScore, score);
}

/**
 * Calculate content quality score
 * Evaluates STAR/XYZ usage, metrics, and strong verbs
 * @param {Object} resumeData - Structured resume data
 * @returns {number} Score 0-100
 */
function calculateContentScore(resumeData) {
  let score = 0;
  const bullets = getAllBullets(resumeData);
  
  if (bullets.length === 0) return 0;
  
  // STAR/XYZ usage (40%)
  const starBullets = bullets.filter(b =>
    STAR_PATTERNS.some(pattern => pattern.test(b.raw)) ||
    XYZ_PATTERN.test(b.raw)
  );
  score += Math.round((starBullets.length / bullets.length) * 40);
  
  // Metrics/quantification (40%)
  const metricBullets = bullets.filter(b =>
    /\d+%|\$\d+|\d+\s*(year|month|day|time|user|customer)/i.test(b.raw)
  );
  score += Math.round((metricBullets.length / bullets.length) * 40);
  
  // Strong verbs (20%)
  const strongVerbBullets = bullets.filter(b =>
    STRONG_VERBS.some(verb => b.raw.toLowerCase().includes(verb))
  );
  score += Math.round((strongVerbBullets.length / bullets.length) * 20);
  
  return Math.min(100, score);
}

/**
 * Calculate job matching score
 * Compares resume keywords against job description
 * @param {Object} resumeData - Structured resume data
 * @param {string} targetJD - Target job description text
 * @returns {number} Score 0-100
 */
function calculateJobMatchScore(resumeData, targetJD = '') {
  if (!targetJD) return 50; // Default if no JD provided
  
  // Extract keywords from JD
  const jdKeywords = extractKeywords(targetJD);
  const resumeText = getFullText(resumeData).toLowerCase();
  
  // Calculate match ratio
  const matchedKeywords = jdKeywords.filter(kw => resumeText.includes(kw));
  const ratio = matchedKeywords.length / jdKeywords.length;
  
  return Math.round(ratio * 100);
}

/**
 * Calculate structure and organization score
 * Evaluates section completeness, hierarchy, and length
 * @param {Object} resumeData - Structured resume data
 * @returns {number} Score 0-100
 */
function calculateStructureScore(resumeData) {
  let score = 0;
  
  // Section completeness (40%)
  const requiredTypes = ['education', 'experience'];
  const hasRequired = requiredTypes.every(type =>
    resumeData.sections.some(s => s.type === type)
  );
  score += hasRequired ? 40 : 20;
  
  // Information hierarchy (30%)
  const hasClearHierarchy = resumeData.sections.every(s =>
    s.items.length <= 5 // Not too many items per section
  );
  score += hasClearHierarchy ? 30 : 15;
  
  // Length appropriateness (30%)
  const bullets = getAllBullets(resumeData);
  const appropriateLength = bullets.length >= 5 && bullets.length <= 30;
  score += appropriateLength ? 30 : 15;
  
  return Math.min(100, score);
}

/**
 * Calculate language quality score
 * Detects grammar issues, long sentences, and buzzwords
 * @param {Object} resumeData - Structured resume data
 * @returns {number} Score 0-100
 */
function calculateLanguageScore(resumeData) {
  let score = 100;
  const text = getFullText(resumeData);
  
  // Check for grammar issues (simplified)
  
  // Long sentences (>30 words)
  const sentences = text.split(/[.!?。！？]+/);
  const longSentences = sentences.filter(s => s.split(' ').length > 30);
  score -= longSentences.length * 5;
  
  // Redundant phrases
  const redundantPhrases = ['responsible for', 'duties included', 'worked on'];
  redundantPhrases.forEach(phrase => {
    if (text.toLowerCase().includes(phrase)) score -= 5;
  });
  
  // Buzzwords
  const buzzwords = ['synergy', 'leverage', 'paradigm', 'proactive'];
  buzzwords.forEach(word => {
    if (text.toLowerCase().includes(word)) score -= 3;
  });
  
  return Math.max(0, Math.min(100, score));
}

/**
 * Main scoring function - calculates all 5 dimensions
 * @param {Object} resumeData - Structured resume data
 * @param {string} targetJD - Target job description (optional)
 * @returns {Object} Scores object with all dimensions and overall
 */
function scoreResume(resumeData, targetJD = '') {
  const ats = calculateATSScore(resumeData);
  const content = calculateContentScore(resumeData);
  const jobMatch = calculateJobMatchScore(resumeData, targetJD);
  const structure = calculateStructureScore(resumeData);
  const language = calculateLanguageScore(resumeData);
  
  // Weighted overall score
  const overall = Math.round(
    ats * 0.25 +
    content * 0.25 +
    jobMatch * 0.20 +
    structure * 0.15 +
    language * 0.15
  );
  
  return {
    ats,
    content,
    jobMatch,
    structure,
    language,
    overall,
  };
}

// ==================== Helper Functions ====================

/**
 * Get all bullet points from resume sections
 * @param {Object} resumeData - Structured resume data
 * @returns {Array} Array of ResumeBullet objects
 */
function getAllBullets(resumeData) {
  return resumeData.sections.flatMap(s => s.items.flatMap(i => i.bullets));
}

/**
 * Get full text from resume for keyword matching
 * @param {Object} resumeData - Structured resume data
 * @returns {string} Concatenated resume text
 */
function getFullText(resumeData) {
  const parts = [
    resumeData.personalInfo?.name || '',
    resumeData.summary || '',
    ...resumeData.sections.flatMap(s =>
      s.items.flatMap(i => [i.title, i.subtitle, ...i.bullets.map(b => b.raw)])
    ),
  ];
  return parts.filter(Boolean).join(' ');
}

/**
 * Extract keywords from job description text
 * Simple keyword extraction (rule-based, no NLP library)
 * @param {string} text - Job description text
 * @returns {Array} Array of unique keywords
 */
function extractKeywords(text) {
  const words = text.toLowerCase().split(/\W+/);
  const commonWords = new Set(['the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by']);
  return [...new Set(words.filter(w => w.length > 3 && !commonWords.has(w)))];
}

module.exports = {
  scoreResume,
  calculateATSScore,
  calculateContentScore,
  calculateJobMatchScore,
  calculateStructureScore,
  calculateLanguageScore,
};
