/** Wire types for the onboardingDetails API (mirrors the backend Zod schemas field for field). */

import type { PersonRef } from '@typeDefs/services/api/common.api.service.type';

/** The four uploads, as the URL names them. */
export type OnboardingDocumentKind = 'photo-id' | 'company-doc' | 'team-doc' | 'training-doc';

/** An uploaded file's metadata; the bytes come from the download route. */
export interface OnboardingFile {
  id: string;
  fileName: string;
  contentType: string;
  size: number;
  uploadedAt: string;
}

/** One person's onboarding record; `exists` is false until anything is saved. */
export interface OnboardingDetails {
  employeeId: string;
  exists: boolean;
  photoId: OnboardingFile | null;
  onboardingBuddy: PersonRef;
  kitStatus: boolean;
  companyDoc: OnboardingFile | null;
  teamDoc: OnboardingFile | null;
  trainingDoc: OnboardingFile | null;
  onboarded: boolean;
  updatedAt: string | null;
}

/** PATCH body: the plain fields (null buddy clears it). */
export interface UpdateOnboardingDetailsInput {
  onboardingBuddyId?: string | null;
  kitStatus?: boolean;
  onboarded?: boolean;
}

/** HR dashboard row. */
export interface OnboardingSummary {
  employeeId: string;
  name: string;
  employeeCode: string;
  status: 'invited' | 'active' | 'exiting' | 'inactive';
  dateOfJoining: string | null;
  onboardingBuddy: PersonRef;
  kitStatus: boolean;
  onboarded: boolean;
  photoId: boolean;
  companyDoc: boolean;
  teamDoc: boolean;
  trainingDoc: boolean;
}

/** A colleague who can be picked as a buddy. */
export interface BuddyOption {
  id: string;
  name: string;
  employeeCode: string;
  designation: string | null;
}

/** Whose record: 'me' (own, profile keys) or an employee id (HR, onboarding-details keys). */
export type OnboardingTarget = 'me' | string;
