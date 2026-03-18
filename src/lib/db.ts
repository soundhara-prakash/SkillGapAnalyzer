// Simulated Database using LocalStorage for the MVP

export interface AssessmentRecord {
  id: string;
  roleId: string;
  roleName: string;
  studentName: string;
  matchScore: number;
  status: 'Ready' | 'Needs Training';
  missingSkillsCount: number;
  timestamp: string; // ISO string
}

export interface Role {
  id: string;
  title: string;
  description: string;
  iconName?: string;
  requiredSkills: string;
}

const DB_KEY = 'tn_auto_skills_assessments';
const ROLES_DB_KEY = 'tn_auto_skills_roles';

export const db = {
  // === ASSESSMENT CRUD ===
  
  saveAssessment: (data: Omit<AssessmentRecord, 'id' | 'timestamp'>) => {
    if (typeof window === 'undefined') return null;
    
    const id = `A-${Math.floor(Math.random() * 10000).toString().padStart(4, '0')}`;
    const timestamp = new Date().toISOString();
    
    const newRecord: AssessmentRecord = {
      ...data,
      id,
      timestamp
    };

    const existing = db.getAllAssessments();
    existing.unshift(newRecord); // Add to beginning of array
    
    localStorage.setItem(DB_KEY, JSON.stringify(existing));
    return newRecord;
  },

  getAllAssessments: (): AssessmentRecord[] => {
    if (typeof window === 'undefined') return [];
    const data = localStorage.getItem(DB_KEY);
    if (!data) return [];
    try { return JSON.parse(data); } catch (e) { return []; }
  },

  getDashboardStats: () => {
    const all = db.getAllAssessments();
    const totalAssessments = all.length;
    const readyAssessments = all.filter(a => a.status === 'Ready');
    const avgScore = totalAssessments > 0 ? Math.round(all.reduce((acc, curr) => acc + curr.matchScore, 0) / totalAssessments) : 0;
    const totalSkillGaps = all.reduce((acc, curr) => acc + curr.missingSkillsCount, 0);

    return { totalAssessments, avgScore, readyCount: readyAssessments.length, totalSkillGaps };
  },

  // === ROLE CRUD ===

  getAllRoles: (): Role[] => {
    if (typeof window === 'undefined') return [];
    const data = localStorage.getItem(ROLES_DB_KEY);
    if (!data) return [];
    try { return JSON.parse(data); } catch (e) { return []; }
  },

  saveRole: (roleData: Omit<Role, 'id'>): Role => {
    if (typeof window === 'undefined') throw new Error("Window undefined");
    const id = roleData.title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const newRole: Role = { ...roleData, id };

    const existing = db.getAllRoles();
    existing.push(newRole);
    localStorage.setItem(ROLES_DB_KEY, JSON.stringify(existing));
    return newRole;
  },

  updateRole: (id: string, updatedData: Partial<Role>): Role | null => {
    if (typeof window === 'undefined') return null;
    const existing = db.getAllRoles();
    const index = existing.findIndex(r => r.id === id);
    if (index === -1) return null;
    
    existing[index] = { ...existing[index], ...updatedData };
    localStorage.setItem(ROLES_DB_KEY, JSON.stringify(existing));
    return existing[index];
  },

  deleteRole: (id: string): boolean => {
    if (typeof window === 'undefined') return false;
    const existing = db.getAllRoles();
    const filtered = existing.filter(r => r.id !== id);
    if (filtered.length === existing.length) return false;
    
    localStorage.setItem(ROLES_DB_KEY, JSON.stringify(filtered));
    return true;
  },

  // === SEEDING ===
  
  seedIfEmpty: () => {
    if (typeof window === 'undefined') return;
    
    // Seed Assessments
    if (db.getAllAssessments().length === 0) {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      
      const seedData: AssessmentRecord[] = [
        { id: "A-1029", roleId: "ev-technician", roleName: "EV Technician", studentName: "Student 1", matchScore: 85, status: "Ready", missingSkillsCount: 1, timestamp: new Date().toISOString() },
        { id: "A-1028", roleId: "cnc-operator", roleName: "CNC Operator", studentName: "Student 2", matchScore: 45, status: "Needs Training", missingSkillsCount: 3, timestamp: new Date(Date.now() - 3600000).toISOString() },
        { id: "A-1027", roleId: "welding-technician", roleName: "Welding Technician", studentName: "Student 3", matchScore: 92, status: "Ready", missingSkillsCount: 0, timestamp: yesterday.toISOString() },
      ];
      localStorage.setItem(DB_KEY, JSON.stringify(seedData));
    }

    // Seed Roles
    if (db.getAllRoles().length === 0) {
      const seedRoles: Role[] = [
        {
          id: "ev-technician",
          title: "EV Technician",
          description: "Battery management and safety protocols",
          iconName: "BatteryCharging",
          requiredSkills: "Must mention battery handling safety, high voltage precautions, discharging protocols, and using insulated gloves."
        },
        {
          id: "cnc-operator",
          title: "CNC Operator",
          description: "Machine operation and code reading",
          iconName: "Settings",
          requiredSkills: "Must mention G-code programming, machine safety, coolants, emergency stops, and safety glasses."
        },
        {
          id: "welding-technician",
          title: "Welding Technician",
          description: "Precision welding and fire safety",
          iconName: "Zap",
          requiredSkills: "Must mention standard welding safety, PPE (helmets, aprons), ventilation, and fire hazard prevention."
        }
      ];
      localStorage.setItem(ROLES_DB_KEY, JSON.stringify(seedRoles));
    }
  }
};
