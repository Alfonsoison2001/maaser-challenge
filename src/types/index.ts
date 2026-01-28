// User types
export interface User {
  id: string;
  email: string;
  name: string;
  avatarUrl?: string;
  isAdmin: boolean;
  createdAt: string;
  reminderEnabled: boolean;
}

// Institution types
export interface Institution {
  id: string;
  name: string;
  category: InstitutionCategory;
  description: string;
  imageUrl?: string;
  isActive: boolean;
}

export type InstitutionCategory =
  | 'educacion'
  | 'salud'
  | 'comunidad'
  | 'social'
  | 'religion'
  | 'otro';

export const INSTITUTION_CATEGORIES: Record<InstitutionCategory, string> = {
  educacion: 'Educación',
  salud: 'Salud',
  comunidad: 'Comunidad',
  social: 'Asistencia Social',
  religion: 'Religión',
  otro: 'Otro',
};

// Donation types
export interface Donation {
  id: string;
  userId: string;
  amount: number;
  month: string; // Format: YYYY-MM
  createdAt: string;
}

// Monthly closure types
export interface MonthlyClosure {
  id: string;
  month: string; // Format: YYYY-MM
  totalAmount: number;
  participantsCount: number;
  isPublished: boolean;
  publishedAt?: string;
  note?: string;
  allocations: InstitutionAllocation[];
}

export interface InstitutionAllocation {
  institutionId: string;
  amount: number;
  percentage: number;
}

// Stats types
export interface UserStats {
  totalDonated: number;
  currentMonthDonation: number;
  streak: number;
  monthsParticipated: number;
  goalAmount?: number;
  goalPercentage?: number;
}

export interface CommunityStats {
  totalDonated: number;
  currentMonthTotal: number;
  totalParticipants: number;
  currentMonthParticipants: number;
  averageDonation: number;
}

export interface MonthlyData {
  month: string;
  userDonation: number;
  communityTotal: number;
  participated: boolean;
}

export interface InstitutionImpact {
  institution: Institution;
  totalAmount: number;
  percentage: number;
}

// Maaser calculator types
export interface MaaserCalculation {
  grossIncome: number;
  incomeType: 'bruto' | 'neto';
  deductions: number;
  percentage: number;
  suggestedMonthly: number;
  annualProjection: number;
}

// Auth context types
export interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  register: (email: string, password: string, name: string) => Promise<boolean>;
  logout: () => void;
}
