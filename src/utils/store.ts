/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { UserAccount, EvidenceRecord, SOPProtocol, AuditLog, InvestigationRemark, SOPStage } from '../types';
import { sha256 } from './crypto';

// Seed Initial Registered Officers & Admins
const SEED_USERS: UserAccount[] = [
  {
    id: 'usr-officer-1',
    email: 'officer1@cybercell.tn.gov',
    fullName: 'Inspector S. Krishnan',
    role: 'officer',
    district: 'Chennai',
    country: 'India',
    countryCode: '+91',
    phoneNumber: '9840123456',
    badgeNumber: 'INSP-CH-4819',
    password: 'password123',
    registeredAt: '2026-01-10T12:00:00Z'
  },
  {
    id: 'usr-officer-2',
    email: 'officer2@cybercell.tn.gov',
    fullName: 'Inspector M. Anjali',
    role: 'officer',
    district: 'Coimbatore',
    country: 'India',
    countryCode: '+91',
    phoneNumber: '9444556677',
    badgeNumber: 'INSP-CB-3091',
    password: 'password123',
    registeredAt: '2026-02-15T09:30:00Z'
  },
  {
    id: 'usr-admin-1',
    email: 'admin@cybercell.tn.gov',
    fullName: 'DySP V. Ranganathan',
    role: 'admin',
    district: 'Chennai',
    country: 'India',
    countryCode: '+91',
    phoneNumber: '9940112233',
    badgeNumber: 'DYSP-HQ-001',
    password: 'adminpassword',
    registeredAt: '2025-12-01T10:00:00Z'
  }
];

// Seed Standard Operating Protocols (SOPs)
const SEED_SOPS: SOPProtocol[] = [
  {
    id: 'sop-general',
    name: 'General Cybercrime Archival Protocol',
    category: 'Cybercrime General',
    version: 'v2.4',
    formulatedBy: 'DySP V. Ranganathan',
    isActive: true,
    lastUpdated: '2026-05-10',
    stages: [
      { id: 'stg-1', title: 'Incident Licensing & Authentication', description: 'Confirm legal authorization, case registration under IT Act, and register the FIR details.', isRequired: true },
      { id: 'stg-2', title: 'Target Link Active Verification', description: 'Perform DNS lookup, IP resolution of target webpage, and log physical routing hops.', isRequired: true },
      { id: 'stg-3', title: 'Full Screen Context Capture', description: 'Record target visual elements, high resolution screenshots, metadata overlay, and timestamping.', isRequired: true },
      { id: 'stg-4', title: 'Hash Fingerprinting', description: 'Generate SHA-256 integrity fingerprint for captured screenshots, HTML raw code, and metadata structure.', isRequired: true },
      { id: 'stg-5', title: 'Chain of Custody Sealing', description: 'Write secure audit logs, lock case folder, and sign verification certificates with officer digital badge.', isRequired: true }
    ]
  },
  {
    id: 'sop-defamation',
    name: 'Digital Defamation Evidence SOP',
    category: 'Defamation',
    version: 'v1.2',
    formulatedBy: 'DySP V. Ranganathan',
    isActive: true,
    lastUpdated: '2026-06-01',
    stages: [
      { id: 'def-1', title: 'Identify defamatory handle ID', description: 'Extract digital handle, unique account ID, account creation timeline, and owner metadata.', isRequired: true },
      { id: 'def-2', title: 'Reaction & Reach Extraction', description: 'Preserve view counts, shares, quote reposts, and comments list before deletion.', isRequired: true },
      { id: 'def-3', title: 'High-Fidelity Content Copy', description: 'Produce offline mirror copy of post HTML, parent comments context, and associated media assets.', isRequired: true },
      { id: 'def-4', title: 'Cryptographic Hash Archival', description: 'Compute instant SHA-256 of visual layout block and save with official investigator signature.', isRequired: true }
    ]
  },
  {
    id: 'sop-fraud',
    name: 'Financial Fraud Evidence Custody SOP',
    category: 'Financial Fraud',
    version: 'v1.8',
    formulatedBy: 'DySP V. Ranganathan',
    isActive: true,
    lastUpdated: '2026-05-28',
    stages: [
      { id: 'frd-1', title: 'Identify Phishing / Fraud links', description: 'Document scam domain registry, registrar details, IP hosting geocoding, and SSL certificates.', isRequired: true },
      { id: 'frd-2', title: 'Wallet / Bank detail tracking', description: 'Log digital bank account numbers, crypto addresses, UPI handles advertised on the social platform.', isRequired: true },
      { id: 'frd-3', title: 'Simulated interaction recording', description: 'Capture packet logs using network diagnostic tools of the transactions landing sequence.', isRequired: true },
      { id: 'frd-4', title: 'Strict Metadata Stamp', description: 'Timestamp and fingerprint entire download artifacts with standard NTP synced system clock.', isRequired: true }
    ]
  }
];

// Default base64-like placeholder screenshots to guarantee stunning visual cues out of the box
const MOCK_SCREENSHOT_INSTAGRAM = "https://images.unsplash.com/photo-1611162617213-7d7a39e9b1d7?auto=format&fit=crop&w=700&q=80";
const MOCK_SCREENSHOT_TELEGRAM = "https://images.unsplash.com/photo-1614680376593-902f74fa0d41?auto=format&fit=crop&w=700&q=80";
const MOCK_SCREENSHOT_FACEBOOK = "https://images.unsplash.com/photo-1541872703-74c5e44368f9?auto=format&fit=crop&w=700&q=80";
const MOCK_SCREENSHOT_X = "https://images.unsplash.com/photo-1611605698335-8b15d27e0397?auto=format&fit=crop&w=700&q=80";
const MOCK_SCREENSHOT_YOUTUBE = "https://images.unsplash.com/photo-1611162616305-c69b3fa7fbe0?auto=format&fit=crop&w=700&q=80";

// Seed Initial Evidence Records with detailed digital signatures and remarks
const SEED_RECORDS: EvidenceRecord[] = [
  {
    id: 'CYB-2026-047',
    firNumber: 'FIR/2026/CHN/4821',
    platform: 'Instagram',
    url: 'https://www.instagram.com/p/Ab12Cd34Ef5',
    username: '@handle_021',
    channelName: 'Intellectual Infringement Page',
    postId: 'Ab12Cd34Ef5',
    description: 'Circulation of proprietary trade secrets, copyright infringement media, and spoofed product designs leading to financial damage.',
    district: 'Chennai',
    priority: 'High',
    status: 'Completed',
    officerName: 'Inspector S. Krishnan',
    officerId: 'usr-officer-1',
    archiveDate: '2026-06-05',
    screenshotUrl: MOCK_SCREENSHOT_INSTAGRAM,
    screenshotSize: '1.42 MB',
    likesCount: '1,240',
    commentCount: '342',
    sharesCount: '87',
    geolocation: 'Chennai, TN',
    postTimestamp: '2026-06-01 14:22 UTC',
    hashtags: ['cybercrime', 'evidence', 'tnpolice'],
    screenshotHash: 'a5f36e479d2b4f5a7c8d9e0f1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b',
    htmlHash: 'b4d6e3f902c5a87e1d2b4f5a7c8d9e0f1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d',
    metadataHash: 'c5e7f4a013d6c98e2b3f5d6c8e9f0a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f',
    remarks: [
      { id: 'rem-1', user: 'Inspector S. Krishnan', timestamp: '2026-06-05 10:15 IST', text: 'Initial archival completed. Content preserved with full EXIF, routing headers, and raw DOM.' },
      { id: 'rem-2', user: 'DySP V. Ranganathan', timestamp: '2026-06-05 11:30 IST', text: 'Hash verification passed. Metadata files matching official timestamp registry. Evidence cleared for court submission.' }
    ],
    sopCompletedStages: { 'stg-1': true, 'stg-2': true, 'stg-3': true, 'stg-4': true, 'stg-5': true },
    sopSufficient: true
  },
  {
    id: 'CYB-2026-046',
    firNumber: 'FIR/2026/CBE/1029',
    platform: 'Telegram',
    url: 'https://t.me/channel_098/21',
    username: '@chan_098',
    channelName: 'Global Crypto Multipliers Group',
    postId: '21',
    description: 'Advertisement of illegal cryptocurrency investment structures, deceitful stock tipping, and laundering UPI ID listings.',
    district: 'Coimbatore',
    priority: 'Normal',
    status: 'Pending',
    officerName: 'Inspector M. Anjali',
    officerId: 'usr-officer-2',
    archiveDate: '2026-06-05',
    screenshotUrl: MOCK_SCREENSHOT_TELEGRAM,
    screenshotSize: '840 KB',
    likesCount: '--',
    commentCount: '19',
    sharesCount: '130',
    geolocation: 'Coimbatore, IN',
    postTimestamp: '2026-06-03 18:10 UTC',
    hashtags: ['forexfraud', 'cryptoscam', 'policecbe'],
    screenshotHash: 'd7a1b3c9e2f4a5b6c7d8e9f0a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0',
    htmlHash: 'e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b9c0d1e2f3',
    metadataHash: 'f4a5b6c7d8e9f0a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5',
    remarks: [
      { id: 'rem-3', user: 'Inspector M. Anjali', timestamp: '2026-06-05 14:10 IST', text: 'Discovered associated UPI ID inside group messages: scammerpay@ybl. Awaiting ISP subscriber info.' }
    ],
    sopCompletedStages: { 'stg-1': true, 'stg-2': true },
    sopSufficient: false
  },
  {
    id: 'CYB-2026-045',
    firNumber: 'FIR/2026/MDU/2290',
    platform: 'Facebook',
    url: 'https://www.facebook.com/post/10972412',
    username: '@fb_user_44',
    channelName: 'Madurai News Mirror Community',
    postId: '10972412',
    description: 'Promoting social disorder, publishing photoshopped sectarian images, and writing hate comments targeted to trigger unrest.',
    district: 'Madurai',
    priority: 'Critical',
    status: 'Completed',
    officerName: 'Inspector S. Krishnan',
    officerId: 'usr-officer-1',
    archiveDate: '2026-06-04',
    screenshotUrl: MOCK_SCREENSHOT_FACEBOOK,
    screenshotSize: '2.1 MB',
    likesCount: '4,520',
    commentCount: '1,890',
    sharesCount: '1,200',
    geolocation: 'Madurai, TN',
    postTimestamp: '2026-06-02 21:05 UTC',
    hashtags: ['defamation', 'publicsafety', 'stateaction'],
    screenshotHash: 'fa5d836e41b2c4d9e0f1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3',
    htmlHash: 'a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2',
    metadataHash: '9b0c1d2e3f4a5b6c7d8e9f0a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c',
    remarks: [
      { id: 'rem-4', user: 'Inspector S. Krishnan', timestamp: '2026-06-04 16:30 IST', text: 'Urgent notice issued to Meta grievance officer. Content has been geo-blocked in compliance with IT Act Section 69A.' }
    ],
    sopCompletedStages: { 'stg-1': true, 'stg-2': true, 'stg-3': true, 'stg-4': true, 'stg-5': true },
    sopSufficient: true
  },
  {
    id: 'CYB-2026-044',
    firNumber: 'FIR/2026/SLM/0091',
    platform: 'X (Twitter)',
    url: 'https://x.com/tw_9821/status/881204',
    username: '@tw_9821',
    postId: '881204',
    description: 'Impersonating police administrative officials, spreading unauthorized circulars regarding state lockouts, and creating public fear.',
    district: 'Salem',
    priority: 'High',
    status: 'Processing',
    officerName: 'Inspector M. Anjali',
    officerId: 'usr-officer-2',
    archiveDate: '2026-06-04',
    screenshotUrl: MOCK_SCREENSHOT_X,
    screenshotSize: '1.18 MB',
    likesCount: '230',
    commentCount: '45',
    sharesCount: '92',
    geolocation: 'Salem, IN',
    postTimestamp: '2026-06-04 02:11 UTC',
    hashtags: ['fakecircular', 'salemcrime', 'tngov'],
    screenshotHash: '8e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3d4e5f6a7b8c9d0e1f',
    htmlHash: '7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b',
    metadataHash: '6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e',
    remarks: [
      { id: 'rem-5', user: 'Inspector M. Anjali', timestamp: '2026-06-04 11:20 IST', text: 'DNS interrogation shows the tweet was launched via Tor Exit Node pool.' }
    ],
    sopCompletedStages: { 'stg-1': true, 'stg-2': true, 'stg-3': true },
    sopSufficient: false
  },
  {
    id: 'CYB-2026-043',
    firNumber: 'FIR/2026/TRY/3894',
    platform: 'YouTube',
    url: 'https://www.youtube.com/watch?v=xK902ld2',
    username: '@yt_ch_7',
    channelName: 'Sovereign Rights Advocate Channel',
    postId: 'xK902ld2',
    description: 'Broadcast of defamatory interviews, publishing edited video reels containing false testimonies on high court judges.',
    district: 'Tiruchirappalli',
    priority: 'Normal',
    status: 'Completed',
    officerName: 'Inspector M. Anjali',
    officerId: 'usr-officer-2',
    archiveDate: '2026-06-03',
    screenshotUrl: MOCK_SCREENSHOT_YOUTUBE,
    screenshotSize: '3.4 MB',
    likesCount: '12,900',
    commentCount: '2,490',
    sharesCount: '6,700',
    geolocation: 'Trichy, TN',
    postTimestamp: '2026-05-31 08:44 UTC',
    hashtags: ['defamation', 'highcourt', 'tribunalnews'],
    screenshotHash: '3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b9c0d1e2f3a4b',
    htmlHash: '4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c',
    metadataHash: '5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d',
    remarks: [
      { id: 'rem-6', user: 'Inspector M. Anjali', timestamp: '2026-06-03 10:00 IST', text: 'Captured whole high-definition MP4 stream using archival server plugins. MD5 verification done.' }
    ],
    sopCompletedStages: { 'stg-1': true, 'stg-2': true, 'stg-3': true, 'stg-4': true, 'stg-5': true },
    sopSufficient: true
  }
];

// Seed Audit Logs
const SEED_LOGS: AuditLog[] = [
  {
    id: 'log-101',
    timestamp: '2026-06-14 08:30:12',
    ipAddress: '10.220.14.82',
    user: 'officer1@cybercell.tn.gov',
    action: 'USER_LOGIN',
    resource: 'Inspector S. Krishnan logged into terminal successfully.'
  },
  {
    id: 'log-102',
    timestamp: '2026-06-14 08:15:30',
    ipAddress: '10.220.14.21',
    user: 'admin@cybercell.tn.gov',
    action: 'SOP_FORMULATION',
    resource: 'Updated requirements for Digital Defamation Evidence SOP to version v1.2'
  },
  {
    id: 'log-103',
    timestamp: '2026-06-13 15:42:01',
    ipAddress: '10.220.14.82',
    user: 'officer1@cybercell.tn.gov',
    action: 'EVIDENCE_ARCHIVED',
    resource: 'Created case record CYB-2026-047 (Instagram @handle_021).'
  },
  {
    id: 'log-104',
    timestamp: '2026-06-13 11:20:05',
    ipAddress: '10.220.12.91',
    user: 'officer2@cybercell.tn.gov',
    action: 'HASH_VERIFIED',
    resource: 'Verified screenshot and HTML signature consistency for CYB-2026-043.'
  }
];

// Load / Save Store Helper
export function getArchivalDatabase() {
  const users = localStorage.getItem('archival_db_users');
  const records = localStorage.getItem('archival_db_records');
  const sops = localStorage.getItem('archival_db_sops');
  const logs = localStorage.getItem('archival_db_logs');

  if (!users) {
    localStorage.setItem('archival_db_users', JSON.stringify(SEED_USERS));
    localStorage.setItem('archival_db_records', JSON.stringify(SEED_RECORDS));
    localStorage.setItem('archival_db_sops', JSON.stringify(SEED_SOPS));
    localStorage.setItem('archival_db_logs', JSON.stringify(SEED_LOGS));

    return {
      users: SEED_USERS,
      records: SEED_RECORDS,
      sops: SEED_SOPS,
      logs: SEED_LOGS,
    };
  }

  return {
    users: JSON.parse(users),
    records: JSON.parse(records || '[]'),
    sops: JSON.parse(sops || '[]'),
    logs: JSON.parse(logs || '[]'),
  };
}

export function saveArchivalDatabase(db: { users: UserAccount[]; records: EvidenceRecord[]; sops: SOPProtocol[]; logs: AuditLog[] }) {
  localStorage.setItem('archival_db_users', JSON.stringify(db.users));
  localStorage.setItem('archival_db_records', JSON.stringify(db.records));
  localStorage.setItem('archival_db_sops', JSON.stringify(db.sops));
  localStorage.setItem('archival_db_logs', JSON.stringify(db.logs));
}

// Global state modification utilities
export function writeAuditLog(userEmail: string, action: string, resource: string) {
  const db = getArchivalDatabase();
  const now = new Date();
  const timestamp = now.getFullYear() + '-' + 
    String(now.getMonth() + 1).padStart(2, '0') + '-' + 
    String(now.getDate()).padStart(2, '0') + ' ' + 
    String(now.getHours()).padStart(2, '0') + ':' + 
    String(now.getMinutes()).padStart(2, '0') + ':' + 
    String(now.getSeconds()).padStart(2, '0');

  const ipList = ['10.220.14.82', '10.220.14.21', '10.220.14.99', '192.168.22.42'];
  const ipAddress = ipList[Math.floor(Math.random() * ipList.length)];

  const newLog: AuditLog = {
    id: 'log-' + Math.floor(Math.random() * 100000 + 900000),
    timestamp,
    ipAddress,
    user: userEmail,
    action,
    resource
  };

  db.logs.unshift(newLog);
  saveArchivalDatabase(db);
  return db.logs;
}
