import aiProvider from './aiProvider.js';
import {
  CAREER_ROADMAP_SYSTEM_PROMPT,
  buildCareerRoadmapPrompt,
} from './promptTemplates.js';

class CareerRoadmapService {
  /**
   * Generate structured personalized learning roadmap
   * @param {Object} params - { targetRole, currentLevel, currentSkills, missingSkills, weeklyStudyHours, estimatedDuration }
   * @returns {Promise<Object>}
   */
  async generateRoadmap(params) {
    if (!params.targetRole || !params.targetRole.trim()) {
      throw new Error('A target role is required to generate a career roadmap.');
    }

    const prompt = buildCareerRoadmapPrompt({
      targetRole: params.targetRole.trim(),
      currentLevel: params.currentLevel || 'Mid-Level',
      currentSkills: Array.isArray(params.currentSkills) ? params.currentSkills : [],
      missingSkills: Array.isArray(params.missingSkills) ? params.missingSkills : [],
      weeklyStudyHours: params.weeklyStudyHours || 10,
      estimatedDuration: params.estimatedDuration || '16 weeks',
    });

    const result = await aiProvider.generateJSON(prompt, CAREER_ROADMAP_SYSTEM_PROMPT);

    const phases = Array.isArray(result.phases)
      ? result.phases.map((p, idx) => ({
          phaseNumber: p.phaseNumber || idx + 1,
          title: p.title || `Phase ${idx + 1}`,
          description: p.description || '',
          estimatedWeeks: Math.max(1, parseInt(p.estimatedWeeks, 10) || 3),
          skills: Array.isArray(p.skills) ? p.skills : [],
          topics: Array.isArray(p.topics)
            ? p.topics.map((t) => (typeof t === 'string' ? { name: t, completed: false } : { name: t.name, completed: false }))
            : [],
          practicalProjects: Array.isArray(p.practicalProjects)
            ? p.practicalProjects.map((proj) => ({
                title: proj.title || 'Practical Implementation Project',
                description: proj.description || '',
                deliverables: Array.isArray(proj.deliverables) ? proj.deliverables : [],
                completed: false,
              }))
            : [],
          resources: Array.isArray(p.resources)
            ? p.resources.map((r) => ({
                title: r.title || 'Official Documentation',
                platform: r.platform || 'Documentation',
                type: r.type || 'documentation',
                url: r.url && (r.url.startsWith('https://') || r.url.startsWith('http://')) ? r.url : '',
                relatedSkill: r.relatedSkill || '',
                explanation: r.explanation || '',
              }))
            : [],
          milestones: Array.isArray(p.milestones)
            ? p.milestones.map((m, mIdx) => ({
                id: m.id || `m_${idx + 1}_${mIdx + 1}`,
                title: m.title || `Milestone ${mIdx + 1}`,
                criteria: m.criteria || '',
                completed: false,
              }))
            : [],
          notes: '',
        }))
      : [];

    return {
      targetRole: params.targetRole,
      estimatedDuration: result.estimatedDuration || '16 weeks',
      totalPhases: phases.length,
      phases,
      overallProgress: 0,
    };
  }

  /**
   * Recalculate overall progress percentage
   * @param {Array<Object>} phases
   * @returns {number} 0-100
   */
  calculateProgress(phases) {
    if (!Array.isArray(phases) || phases.length === 0) return 0;

    let totalItems = 0;
    let completedItems = 0;

    phases.forEach((p) => {
      // Topics
      if (Array.isArray(p.topics)) {
        p.topics.forEach((t) => {
          totalItems += 1;
          if (t.completed) completedItems += 1;
        });
      }
      // Projects
      if (Array.isArray(p.practicalProjects)) {
        p.practicalProjects.forEach((proj) => {
          totalItems += 2; // Projects weighted 2x
          if (proj.completed) completedItems += 2;
        });
      }
      // Milestones
      if (Array.isArray(p.milestones)) {
        p.milestones.forEach((m) => {
          totalItems += 2; // Milestones weighted 2x
          if (m.completed) completedItems += 2;
        });
      }
    });

    if (totalItems === 0) return 0;
    return Math.min(100, Math.max(0, Math.round((completedItems / totalItems) * 100)));
  }
}

export const careerRoadmapService = new CareerRoadmapService();
export default careerRoadmapService;
