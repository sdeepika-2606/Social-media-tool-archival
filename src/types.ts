/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface UserAccount {
  id: string;
  email: string;
  fullName: string;
  role: 'officer' | 'admin' | 'analyst' | 'legal' | 'inspector';
  district: string;
  country: string;
  countryCode: string;
  phoneNumber: string;
  badgeNumber: string;
  password?: string;
  registeredAt: string;
  isEnabled?: boolean; // To easily disable or enable accounts
}

export interface SOPStage {
  id: string;
  title: string;
  description: string;
  isRequired: boolean;
  notes?: string;
}

export interface SOPProtocol {
  id: string;
  name: string;
  category: 'Cybercrime General' | 'Defamation' | 'IP Theft' | 'Hate Speech' | 'Financial Fraud';
  version: string;
  formulatedBy: string; // e.g. "Admin DySP Krishnan"
  stages: SOPStage[];
  isActive: boolean;
  lastUpdated: string;
}

export interface InvestigationRemark {
  id: string;
  user: string;
  timestamp: string;
  text: string;
}

export interface EvidenceRecord {
  id: string; // e.g., CYB-2026-047
  firNumber: string; // e.g., FIR/2026/CHN/4821
  platform: string; // Instagram, Facebook, X (Twitter), Telegram, YouTube, WhatsApp, Blog, Website, etc.
  url: string;
  username: string; // @handle_021
  channelName?: string;
  postId?: string;
  description: string;
  district: string;
  priority: 'Normal' | 'High' | 'Critical';
  status: 'Completed' | 'Pending' | 'Processing';
  officerName: string;
  officerId: string;
  archiveDate: string;
  screenshotUrl?: string; // base64 or simulated asset URL
  screenshotSize?: string; // e.g. "1.4 MB"
  rawSourceSize?: string; // e.g. "4.12 KB"
  likesCount?: string;
  commentCount?: string;
  sharesCount?: string;
  geolocation?: string; // e.g. "Chennai, TN"
  postTimestamp?: string; // e.g. "2026-06-01 14:22"
  hashtags?: string[];
  screenshotHash: string;
  htmlHash: string;
  metadataHash: string;
  remarks: InvestigationRemark[];
  sopCompletedStages?: Record<string, boolean>; // Stage ID -> completed yes/no
  sopSufficient?: boolean; // certified
}

export interface AuditLog {
  id: string;
  timestamp: string;
  ipAddress: string;
  user: string;
  action: string;
  resource: string;
}

export interface CountryData {
  name: string;
  code: string;
  flag: string;
}
