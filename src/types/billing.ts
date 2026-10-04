// ============================================
// Domain Types — Billing & Usage
// ============================================

export type PlanTier = 'free' | 'pro' | 'performance' | 'enterprise';

export interface Plan {
  id: string;
  tier: PlanTier;
  name: string;
  description: string;
  priceMonthly: number;
  priceAnnual: number;
  features: PlanFeature[];
  limits: PlanLimits;
  highlighted?: boolean;
}

export interface PlanFeature {
  name: string;
  included: boolean;
  limit?: string;
}

export interface PlanLimits {
  inferencePerMonth: number;
  imageGenerations: number;
  audioGenerations: number;
  maxModelSize: string;
  managedComputeHours: number;
  projects: number;
  workflowRuns: number;
  storageGb: number;
}

export interface Subscription {
  id: string;
  planId: string;
  plan: Plan;
  status: 'active' | 'cancelled' | 'past_due' | 'trialing';
  currentPeriodStart: string;
  currentPeriodEnd: string;
  cancelAtPeriodEnd: boolean;
}

export interface UsageMetrics {
  period: string;
  inferenceCount: number;
  inferenceLimit: number;
  imageGenerations: number;
  imageLimit: number;
  audioGenerations: number;
  audioLimit: number;
  computeHoursUsed: number;
  computeHoursLimit: number;
  storageUsedGb: number;
  storageLimitGb: number;
}

export interface UsageRecord {
  date: string;
  inferences: number;
  images: number;
  audio: number;
  computeHours: number;
}

export interface BillingHistory {
  id: string;
  date: string;
  description: string;
  amount: number;
  currency: string;
  status: 'paid' | 'pending' | 'failed';
  invoiceUrl?: string;
}
