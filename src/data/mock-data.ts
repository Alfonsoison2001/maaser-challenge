import { User, Institution, Donation, MonthlyClosure, InstitutionAllocation } from '@/types';

// ============================================
// localStorage keys
// ============================================
const STORAGE_KEYS = {
  users: 'maaser-data-users',
  institutions: 'maaser-data-institutions',
  donations: 'maaser-data-donations',
  closures: 'maaser-data-closures',
};

// ============================================
// Default data (only admin user)
// ============================================
const defaultUsers: User[] = [
  {
    id: 'user-admin',
    email: 'admin@jms.org',
    name: 'Admin JMS',
    isAdmin: true,
    createdAt: '2024-01-01',
    reminderEnabled: false,
  },
];

// ============================================
// Storage helpers
// ============================================
function isClient(): boolean {
  return typeof window !== 'undefined';
}

function loadFromStorage<T>(key: string, defaults: T[]): T[] {
  if (!isClient()) return defaults;
  try {
    const stored = localStorage.getItem(key);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch {
    // ignore parse errors
  }
  return defaults;
}

function saveToStorage<T>(key: string, data: T[]): void {
  if (!isClient()) return;
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch {
    // ignore storage errors
  }
}

// ============================================
// Mutable data stores (loaded from localStorage)
// ============================================
export let mockUsers: User[] = loadFromStorage(STORAGE_KEYS.users, defaultUsers);
export let mockInstitutions: Institution[] = loadFromStorage(STORAGE_KEYS.institutions, []);
export let mockDonations: Donation[] = loadFromStorage(STORAGE_KEYS.donations, []);
export let mockClosures: MonthlyClosure[] = loadFromStorage(STORAGE_KEYS.closures, []);

// Re-initialize on client side (handles SSR → client hydration)
if (isClient()) {
  mockUsers = loadFromStorage(STORAGE_KEYS.users, defaultUsers);
  mockInstitutions = loadFromStorage(STORAGE_KEYS.institutions, []);
  mockDonations = loadFromStorage(STORAGE_KEYS.donations, []);
  mockClosures = loadFromStorage(STORAGE_KEYS.closures, []);
}

// ============================================
// Data mutation functions
// ============================================
export function addUser(user: User): void {
  mockUsers.push(user);
  saveToStorage(STORAGE_KEYS.users, mockUsers);
}

export function addInstitution(institution: Institution): void {
  mockInstitutions.push(institution);
  saveToStorage(STORAGE_KEYS.institutions, mockInstitutions);
}

export function removeInstitution(id: string): void {
  mockInstitutions = mockInstitutions.filter(i => i.id !== id);
  saveToStorage(STORAGE_KEYS.institutions, mockInstitutions);
}

export function updateInstitutions(institutions: Institution[]): void {
  mockInstitutions = institutions;
  saveToStorage(STORAGE_KEYS.institutions, mockInstitutions);
}

export function addDonations(donations: Donation[]): void {
  mockDonations.push(...donations);
  saveToStorage(STORAGE_KEYS.donations, mockDonations);
}

export function addSingleDonation(donation: Donation): void {
  mockDonations.push(donation);
  saveToStorage(STORAGE_KEYS.donations, mockDonations);
}

export function removeDonation(id: string): void {
  mockDonations = mockDonations.filter(d => d.id !== id);
  saveToStorage(STORAGE_KEYS.donations, mockDonations);
}

export function removeUser(id: string): void {
  mockUsers = mockUsers.filter(u => u.id !== id);
  saveToStorage(STORAGE_KEYS.users, mockUsers);
  // Also remove all donations by this user
  mockDonations = mockDonations.filter(d => d.userId !== id);
  saveToStorage(STORAGE_KEYS.donations, mockDonations);
}

export function getNonAdminUsers(): User[] {
  return mockUsers.filter(u => !u.isAdmin);
}

export function getDonationCountByUser(userId: string): number {
  return mockDonations.filter(d => d.userId === userId).length;
}

export function addClosure(closure: MonthlyClosure): void {
  // Replace if same month exists
  const existingIndex = mockClosures.findIndex(c => c.month === closure.month);
  if (existingIndex >= 0) {
    mockClosures[existingIndex] = closure;
  } else {
    mockClosures.push(closure);
  }
  saveToStorage(STORAGE_KEYS.closures, mockClosures);
}

export function removeClosure(month: string): void {
  mockClosures = mockClosures.filter(c => c.month !== month);
  saveToStorage(STORAGE_KEYS.closures, mockClosures);
}

export function publishClosure(month: string): void {
  const closure = mockClosures.find(c => c.month === month);
  if (closure) {
    closure.isPublished = true;
    closure.publishedAt = new Date().toISOString().split('T')[0];
    saveToStorage(STORAGE_KEYS.closures, mockClosures);
  }
}

// ============================================
// Helper functions for data access
// ============================================
export function getUserById(id: string): User | undefined {
  return mockUsers.find(u => u.id === id);
}

export function getUserByEmail(email: string): User | undefined {
  return mockUsers.find(u => u.email === email);
}

export function getDonationsByUser(userId: string): Donation[] {
  return mockDonations.filter(d => d.userId === userId);
}

export function getDonationsByMonth(month: string): Donation[] {
  return mockDonations.filter(d => d.month === month);
}

export function getClosureByMonth(month: string): MonthlyClosure | undefined {
  return mockClosures.find(c => c.month === month);
}

export function getPublishedClosures(): MonthlyClosure[] {
  return mockClosures.filter(c => c.isPublished);
}

export function getInstitutionById(id: string): Institution | undefined {
  return mockInstitutions.find(i => i.id === id);
}

export function getActiveInstitutions(): Institution[] {
  return mockInstitutions.filter(i => i.isActive);
}

// ============================================
// Computed helpers
// ============================================

// Get all unique months from existing data
function getAllMonths(): string[] {
  const monthSet = new Set<string>();
  mockDonations.forEach(d => monthSet.add(d.month));
  mockClosures.forEach(c => monthSet.add(c.month));
  return Array.from(monthSet).sort();
}

function calculateMonthlyTotal(month: string): number {
  return mockDonations
    .filter(d => d.month === month)
    .reduce((sum, d) => sum + d.amount, 0);
}

function calculateMonthlyParticipants(month: string): number {
  const uniqueUsers = new Set(
    mockDonations.filter(d => d.month === month).map(d => d.userId)
  );
  return uniqueUsers.size;
}

// Calculate user streak (consecutive months)
export function calculateStreak(userId: string): number {
  const userDonations = getDonationsByUser(userId)
    .map(d => d.month)
    .sort()
    .reverse();

  if (userDonations.length === 0) return 0;

  let streak = 1;
  for (let i = 0; i < userDonations.length - 1; i++) {
    const current = new Date(userDonations[i] + '-01');
    const previous = new Date(userDonations[i + 1] + '-01');

    const diffMonths =
      (current.getFullYear() - previous.getFullYear()) * 12 +
      (current.getMonth() - previous.getMonth());

    if (diffMonths === 1) {
      streak++;
    } else {
      break;
    }
  }

  return streak;
}

// Calculate user's total donation
export function calculateUserTotal(userId: string): number {
  return getDonationsByUser(userId).reduce((sum, d) => sum + d.amount, 0);
}

// Calculate user's impact per institution
export function calculateUserImpactByInstitution(userId: string): Map<string, number> {
  const userDonations = getDonationsByUser(userId);
  const impactMap = new Map<string, number>();

  userDonations.forEach(donation => {
    const closure = getClosureByMonth(donation.month);
    if (!closure || !closure.isPublished) return;

    const userProportion = donation.amount / closure.totalAmount;

    closure.allocations.forEach(allocation => {
      const current = impactMap.get(allocation.institutionId) || 0;
      impactMap.set(allocation.institutionId, current + (allocation.amount * userProportion));
    });
  });

  return impactMap;
}

// Get community totals
export function getCommunityTotal(): number {
  return mockDonations.reduce((sum, d) => sum + d.amount, 0);
}

export function getCurrentMonthTotal(): number {
  const months = getAllMonths();
  const currentMonth = months.length > 0 ? months[months.length - 1] : '';
  return currentMonth ? calculateMonthlyTotal(currentMonth) : 0;
}

export function getMonthlyTrend(): Array<{ month: string; total: number; participants: number }> {
  const months = getAllMonths();
  return months.map(month => ({
    month,
    total: calculateMonthlyTotal(month),
    participants: calculateMonthlyParticipants(month),
  }));
}

// ============================================
// Filter Types and Filtered Data Functions
// ============================================

export interface DataFilters {
  startMonth?: string;
  endMonth?: string;
  institutionIds?: string[];
}

function isMonthInRange(month: string, startMonth?: string, endMonth?: string): boolean {
  if (startMonth && month < startMonth) return false;
  if (endMonth && month > endMonth) return false;
  return true;
}

// Get all available months for filters
export function getAvailableMonths(): string[] {
  return getAllMonths();
}

// Get donations by user with filters
export function getDonationsByUserFiltered(userId: string, filters: DataFilters): Donation[] {
  return mockDonations.filter(d => {
    if (d.userId !== userId) return false;
    return isMonthInRange(d.month, filters.startMonth, filters.endMonth);
  });
}

// Get monthly trend with filters
export function getMonthlyTrendFiltered(filters: DataFilters): Array<{ month: string; total: number; participants: number }> {
  const months = getAllMonths();
  return months
    .filter(month => isMonthInRange(month, filters.startMonth, filters.endMonth))
    .map(month => ({
      month,
      total: calculateMonthlyTotal(month),
      participants: calculateMonthlyParticipants(month),
    }));
}

// Get community total with filters
export function getCommunityTotalFiltered(filters: DataFilters): number {
  return mockDonations
    .filter(d => isMonthInRange(d.month, filters.startMonth, filters.endMonth))
    .reduce((sum, d) => sum + d.amount, 0);
}

// Get current month total with filters
export function getCurrentMonthTotalFiltered(filters: DataFilters): { month: string; total: number } {
  const months = getAllMonths();
  const filteredMonths = months.filter(month => isMonthInRange(month, filters.startMonth, filters.endMonth));
  const lastMonth = filteredMonths[filteredMonths.length - 1] || '';
  return {
    month: lastMonth,
    total: lastMonth ? calculateMonthlyTotal(lastMonth) : 0,
  };
}

// Calculate user total with filters
export function calculateUserTotalFiltered(userId: string, filters: DataFilters): number {
  return getDonationsByUserFiltered(userId, filters).reduce((sum, d) => sum + d.amount, 0);
}

// Calculate user streak with filters
export function calculateStreakFiltered(userId: string, filters: DataFilters): number {
  const userDonations = getDonationsByUserFiltered(userId, filters)
    .map(d => d.month)
    .sort()
    .reverse();

  if (userDonations.length === 0) return 0;

  let streak = 1;
  for (let i = 0; i < userDonations.length - 1; i++) {
    const current = new Date(userDonations[i] + '-01');
    const previous = new Date(userDonations[i + 1] + '-01');

    const diffMonths =
      (current.getFullYear() - previous.getFullYear()) * 12 +
      (current.getMonth() - previous.getMonth());

    if (diffMonths === 1) {
      streak++;
    } else {
      break;
    }
  }

  return streak;
}

// ============================================
// Institution Historical Totals
// ============================================

export interface InstitutionHistoricalTotal {
  institution: Institution;
  totalAmount: number;
  percentage: number;
  monthCount: number;
}

export function getInstitutionHistoricalTotals(): InstitutionHistoricalTotal[] {
  const closures = getPublishedClosures();
  const institutionTotals = new Map<string, { total: number; months: Set<string> }>();

  closures.forEach(closure => {
    closure.allocations.forEach(allocation => {
      const current = institutionTotals.get(allocation.institutionId) || { total: 0, months: new Set() };
      current.total += allocation.amount;
      current.months.add(closure.month);
      institutionTotals.set(allocation.institutionId, current);
    });
  });

  const grandTotal = Array.from(institutionTotals.values()).reduce((sum, { total }) => sum + total, 0);

  const results: InstitutionHistoricalTotal[] = [];
  institutionTotals.forEach((data, institutionId) => {
    const institution = getInstitutionById(institutionId);
    if (institution) {
      results.push({
        institution,
        totalAmount: data.total,
        percentage: grandTotal > 0 ? (data.total / grandTotal) * 100 : 0,
        monthCount: data.months.size,
      });
    }
  });

  return results.sort((a, b) => b.totalAmount - a.totalAmount);
}

export function getInstitutionHistoricalTotal(institutionId: string): number {
  const closures = getPublishedClosures();
  let total = 0;

  closures.forEach(closure => {
    const allocation = closure.allocations.find(a => a.institutionId === institutionId);
    if (allocation) {
      total += allocation.amount;
    }
  });

  return total;
}

// ============================================
// Participant Statistics
// ============================================

export interface ParticipantStats {
  totalParticipants: number;
  activeThisMonth: number;
  newThisMonth: number;
  retentionRate: number;
}

function getPreviousMonth(month: string): string {
  const [year, monthNum] = month.split('-').map(Number);
  const date = new Date(year, monthNum - 2);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}

export function getParticipantStats(filters?: DataFilters): ParticipantStats {
  const months = getAllMonths();
  const currentMonth = filters?.endMonth || (months.length > 0 ? months[months.length - 1] : '');

  if (!currentMonth) {
    return { totalParticipants: 0, activeThisMonth: 0, newThisMonth: 0, retentionRate: 0 };
  }

  const previousMonth = getPreviousMonth(currentMonth);

  const allParticipants = new Set<string>();
  mockDonations
    .filter(d => !filters || isMonthInRange(d.month, filters.startMonth, filters.endMonth))
    .forEach(d => allParticipants.add(d.userId));

  const activeThisMonth = new Set<string>();
  mockDonations
    .filter(d => d.month === currentMonth)
    .forEach(d => activeThisMonth.add(d.userId));

  const previousMonthParticipants = new Set<string>();
  mockDonations
    .filter(d => d.month === previousMonth)
    .forEach(d => previousMonthParticipants.add(d.userId));

  const firstDonationMonth = new Map<string, string>();
  mockDonations
    .sort((a, b) => a.month.localeCompare(b.month))
    .forEach(d => {
      if (!firstDonationMonth.has(d.userId)) {
        firstDonationMonth.set(d.userId, d.month);
      }
    });

  const newThisMonth = Array.from(activeThisMonth).filter(
    userId => firstDonationMonth.get(userId) === currentMonth
  ).length;

  const retentionRate = previousMonthParticipants.size > 0
    ? (Array.from(previousMonthParticipants).filter(
        userId => activeThisMonth.has(userId)
      ).length / previousMonthParticipants.size) * 100
    : 0;

  return {
    totalParticipants: allParticipants.size,
    activeThisMonth: activeThisMonth.size,
    newThisMonth,
    retentionRate,
  };
}

export interface ParticipantTrendItem {
  month: string;
  total: number;
  new: number;
  returning: number;
}

export function getParticipantTrend(filters?: DataFilters): ParticipantTrendItem[] {
  const firstDonationMonth = new Map<string, string>();
  mockDonations
    .sort((a, b) => a.month.localeCompare(b.month))
    .forEach(d => {
      if (!firstDonationMonth.has(d.userId)) {
        firstDonationMonth.set(d.userId, d.month);
      }
    });

  const months = getAllMonths();
  return months
    .filter(month => !filters || isMonthInRange(month, filters.startMonth, filters.endMonth))
    .map(month => {
      const monthParticipants = new Set<string>();
      mockDonations
        .filter(d => d.month === month)
        .forEach(d => monthParticipants.add(d.userId));

      const newParticipants = Array.from(monthParticipants).filter(
        userId => firstDonationMonth.get(userId) === month
      ).length;

      const returningParticipants = monthParticipants.size - newParticipants;

      return {
        month,
        total: monthParticipants.size,
        new: newParticipants,
        returning: returningParticipants,
      };
    });
}

export interface ParticipantListItem {
  user: User;
  monthsParticipated: number;
  totalDonated: number;
  lastDonation: string;
}

export function getParticipantsList(): ParticipantListItem[] {
  const userDonations = new Map<string, Donation[]>();
  mockDonations.forEach(d => {
    const donations = userDonations.get(d.userId) || [];
    donations.push(d);
    userDonations.set(d.userId, donations);
  });

  const results: ParticipantListItem[] = [];

  mockUsers
    .filter(u => !u.isAdmin)
    .forEach(user => {
      const donations = userDonations.get(user.id) || [];
      if (donations.length > 0) {
        const uniqueMonths = new Set(donations.map(d => d.month));
        const totalDonated = donations.reduce((sum, d) => sum + d.amount, 0);
        const lastDonation = donations
          .map(d => d.month)
          .sort()
          .reverse()[0];

        results.push({
          user,
          monthsParticipated: uniqueMonths.size,
          totalDonated,
          lastDonation,
        });
      }
    });

  return results.sort((a, b) => b.totalDonated - a.totalDonated);
}
