import React, { useState, useEffect } from 'react';
import { UserAccount, EvidenceRecord, AuditLog, InvestigationRemark } from './types';
import { getArchivalDatabase, saveArchivalDatabase, writeAuditLog } from './utils/store';
import { sha256 } from './utils/crypto';
import RegistrationView, { TAMILNADU_DISTRICTS } from './components/RegistrationView';
import DirectoryBrowserView from './components/DirectoryBrowserView';
import EvidenceScreenshotView from './components/EvidenceScreenshotView';
import AboutView from './components/AboutView';
import { 
  LayoutDashboard, 
  CirclePlus, 
  Plus,
  Archive, 
  FolderOpen, 
  FileSpreadsheet, 
  FileText,
  Users, 
  ShieldCheck, 
  MessageSquare, 
  MapPin, 
  Eye, 
  Trash2, 
  ListTodo, 
  ShieldAlert, 
  Clock, 
  Search, 
  Send, 
  Download, 
  LogOut,
  Camera,
  AlertOctagon,
  UserPlus,
  Home
} from 'lucide-react';

export default function App() {
  // Session State
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(() => {
    const cached = localStorage.getItem('archival_active_user');
    return cached ? JSON.parse(cached) : null;
  });

  // DB States
  const [records, setRecords] = useState<EvidenceRecord[]>([]);
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [registeredUsers, setRegisteredUsers] = useState<UserAccount[]>([]);

  // Navigation state
  const [activeTab, setActiveTab] = useState<'dashboard' | 'new-archive' | 'records' | 'record-detail' | 'view-folders' | 'users' | 'home'>('dashboard');
  const [isSidebarVisible, setIsSidebarVisible] = useState<boolean>(true);

  // Selected details view focus
  const [focusedRecordId, setFocusedRecordId] = useState<string>('CYB-2026-047');

  // Search states for filtering
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [filterPlatform, setFilterPlatform] = useState<string>('All Platforms');
  const [filterDistrict, setFilterDistrict] = useState<string>('All Districts');

  // Input states for New Archive Case Form
  const [newCaseNo, setNewCaseNo] = useState<string>('');
  const [newFirNumber, setNewFirNumber] = useState<string>('');
  const [newDistrict, setNewDistrict] = useState<string>('Chennai');
  const [newPlatform, setNewPlatform] = useState<string>('Instagram');
  const [newTargetUrl, setNewTargetUrl] = useState<string>('');
  const [newUsername, setNewUsername] = useState<string>('');
  const [newPostId, setNewPostId] = useState<string>('');
  const [newDescription, setNewDescription] = useState<string>('');
  
  const [newSopAudited, setNewSopAudited] = useState<boolean>(false);
  
  // Screenshot upload states
  const [screenshotPreview, setScreenshotPreview] = useState<string>('');
  const [screenshotSize, setScreenshotSize] = useState<string>('');
  const [uploadedScreenshotHash, setUploadedScreenshotHash] = useState<string>('');
  const [isCapturingProgress, setIsCapturingProgress] = useState<boolean>(false);

  // Bulk URL Input state
  const [isBulkMode, setIsBulkMode] = useState<boolean>(false);
  const [bulkInputText, setBulkInputText] = useState<string>('');
  const [bulkDetectedUrls, setBulkDetectedUrls] = useState<string[]>([]);

  // Remark input state for detail pane
  const [newRemarkText, setNewRemarkText] = useState<string>('');

  // Inline User Creation Modal/Form State (For Admin User Account Creation)
  const [showAddUserForm, setShowAddUserForm] = useState<boolean>(false);
  const [newUserName, setNewUserName] = useState<string>('');
  const [newUserEmail, setNewUserEmail] = useState<string>('');
  const [newUserDistrict, setNewUserDistrict] = useState<string>('Chennai');
  const [newUserPhone, setNewUserPhone] = useState<string>('');
  const [newUserRole, setNewUserRole] = useState<'officer' | 'admin'>('officer');
  const [newUserError, setNewUserError] = useState<string>('');

  // States for Forensic Reports, Cert-Signing, and Inline Confirmation
  const [confirmDeleteRecordId, setConfirmDeleteRecordId] = useState<string | null>(null);
  const [confirmDeleteUserId, setConfirmDeleteUserId] = useState<string | null>(null);
  const [selectedReportRecordId, setSelectedReportRecordId] = useState<string>('');
  const [coSignedCases, setCoSignedCases] = useState<string[]>([]);

  // Load database once on standup
  useEffect(() => {
    const db = getArchivalDatabase();
    setRecords(db.records);
    setLogs(db.logs);
    setRegisteredUsers(db.users);
    
    // Seed initial input fields
    const generatedCase = 'CYB-2026-' + Math.floor(Math.random() * 900 + 100);
    setNewCaseNo(generatedCase);
    setNewFirNumber('FIR/2026/CHN/' + Math.floor(Math.random() * 9000 + 1000));
    
    if (db.records && db.records.length > 0) {
      setSelectedReportRecordId(db.records[0].id);
    }
  }, []);

  // Synchronize state with Storage
  const syncWithDatabase = (revisedRecords: EvidenceRecord[], revisedUsers?: UserAccount[]) => {
    const db = getArchivalDatabase();
    db.records = revisedRecords;
    if (revisedUsers) {
      db.users = revisedUsers;
      setRegisteredUsers(revisedUsers);
    } else {
      db.users = registeredUsers;
    }
    db.logs = logs;
    saveArchivalDatabase(db);
    setRecords(revisedRecords);
  };

  const handleLoginSuccess = (user: UserAccount) => {
    setCurrentUser(user);
    localStorage.setItem('archival_active_user', JSON.stringify(user));
    setNewDistrict(user.district);
    
    // Write audit trail
    const db = getArchivalDatabase();
    const updatedLogs = writeAuditLog(user.email, 'USER_LOGIN', `Officer ${user.fullName} checked in.`);
    setLogs(updatedLogs);
    setRegisteredUsers(db.users);
  };

  const handleLogout = () => {
    if (currentUser) {
      writeAuditLog(currentUser.email, 'USER_LOGOUT', `Officer logged out.`);
    }
    setCurrentUser(null);
    localStorage.removeItem('archival_active_user');
  };

  const toggleSimulationRole = () => {
    const db = getArchivalDatabase();
    if (currentUser?.role === 'admin') {
      const officer = db.users.find(u => u.role === 'officer') || {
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
      };
      setCurrentUser(officer as UserAccount);
      localStorage.setItem('archival_active_user', JSON.stringify(officer));
      writeAuditLog(officer.email, 'SIMULATION_PERSPECTIVE_SWAP', `Evaluator swapped session to standard Officer Terminal view.`);
    } else {
      const admin = db.users.find(u => u.role === 'admin') || {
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
      };
      setCurrentUser(admin as UserAccount);
      localStorage.setItem('archival_active_user', JSON.stringify(admin));
      writeAuditLog(admin.email, 'SIMULATION_PERSPECTIVE_SWAP', `Evaluator swapped session to Admin Supervisor control view.`);
    }
  };

  // Screenshot handler on file browser upload
  const handleScreenshotUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const sizeStr = (file.size / (1024 * 1024)).toFixed(2) + ' MB';
    setScreenshotSize(sizeStr);

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      setScreenshotPreview(dataUrl);

      // Compute SHA255 configuration
      const hash = sha256(dataUrl + file.name + file.size);
      setUploadedScreenshotHash(hash);
    };
    reader.readAsDataURL(file);
  };

  // Parse bulk input lines
  useEffect(() => {
    if (!bulkInputText) {
      setBulkDetectedUrls([]);
      return;
    }
    const lines = bulkInputText.split('\n')
      .map(line => line.trim())
      .filter(line => line.startsWith('http://') || line.startsWith('https://'));
    setBulkDetectedUrls(lines);
  }, [bulkInputText]);

  // Execute Submission of New Request
  const handleSubmitRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;

    if (!newCaseNo || (!isBulkMode && !newTargetUrl)) {
      alert('Kindly complete the mandatory fields.');
      return;
    }

    setIsCapturingProgress(true);

    setTimeout(() => {
      let updatedRecordsList = [...records];
      
      if (!isBulkMode) {
        // Compute cryptographic checksums
        const generatedScrHash = uploadedScreenshotHash || sha256(newCaseNo + newTargetUrl + "screenshot");
        const generatedHtmlHash = sha256(newCaseNo + newTargetUrl + "html_source");
        const generatedMetaHash = sha256(newCaseNo + newTargetUrl + "metadata_block");

        // Set realistic mock likes/views based on platform
        const mockLikes = Math.floor(Math.random() * 8000 + 400).toLocaleString();
        const mockComments = Math.floor(Math.random() * 900 + 20).toLocaleString();
        const mockShares = Math.floor(Math.random() * 400 + 10).toLocaleString();

        const newCase: EvidenceRecord = {
          id: newCaseNo,
          firNumber: newFirNumber,
          platform: newPlatform,
          url: newTargetUrl,
          username: newUsername || ('@user_' + Math.floor(Math.random() * 900 + 100)),
          channelName: newPlatform + ' Public Post',
          postId: newPostId || String(Math.floor(Math.random() * 900000 + 100000)),
          description: newDescription || 'Evidence captured matching incident reports.',
          district: newDistrict,
          priority: 'Normal',
          status: 'Completed',
          officerName: currentUser.fullName,
          officerId: currentUser.id,
          archiveDate: new Date().toISOString().split('T')[0],
          screenshotUrl: screenshotPreview || 'https://images.unsplash.com/photo-1614680376593-902f74fa0d41?auto=format&fit=crop&w=700&q=80',
          screenshotSize: screenshotSize || '1.1 MB',
          rawSourceSize: '4.12 KB',
          likesCount: mockLikes,
          commentCount: mockComments,
          sharesCount: mockShares,
          geolocation: newDistrict + ', TN',
          postTimestamp: new Date().toISOString().split('T')[0] + ' 10:44 UTC',
          hashtags: ['investigation', 'cybercheck'],
          screenshotHash: generatedScrHash,
          htmlHash: generatedHtmlHash,
          metadataHash: generatedMetaHash,
          remarks: [
            { id: 'rem-' + Date.now(), user: currentUser.fullName, timestamp: new Date().toLocaleTimeString(), text: 'Created case container & preserved link.' }
          ],
          sopCompletedStages: { 'stg-1': true, 'stg-2': true, 'stg-3': true },
          sopSufficient: newSopAudited
        };

        updatedRecordsList.unshift(newCase);
        writeAuditLog(currentUser.email, 'EVIDENCE_ARCHIVED', `SOP Capturing complete for case ${newCase.id} (${newCase.platform}).`);
        setFocusedRecordId(newCase.id);
      } else {
        // BULK SUBMISSION INTERPOLATION
        bulkDetectedUrls.forEach((url, index) => {
          const bulkCaseNo = `${newCaseNo}-${index + 1}`;
          const gScr = sha256(bulkCaseNo + url + "screenshot");
          const gHtml = sha256(bulkCaseNo + url + "html");
          const gMeta = sha256(bulkCaseNo + url + "meta");

          const platformFromUrl = url.toLowerCase().includes('instagram') ? 'Instagram' :
                                  url.toLowerCase().includes('facebook') ? 'Facebook' :
                                  url.toLowerCase().includes('telegram') ? 'Telegram' :
                                  url.toLowerCase().includes('twitter') ? 'X (Twitter)' :
                                  url.toLowerCase().includes('x.com') ? 'X (Twitter)' :
                                  url.toLowerCase().includes('youtube') ? 'YouTube' : 'Website';

          const bulkCase: EvidenceRecord = {
            id: bulkCaseNo,
            firNumber: newFirNumber,
            platform: platformFromUrl,
            url: url,
            username: '@harvester_bot',
            channelName: platformFromUrl + ' Batch Capture',
            postId: String(Math.floor(Math.random() * 900000 + 100000)),
            description: `Bulk imported target URL in session under reference FIR ${newFirNumber}. Description: ${newDescription}`,
            district: newDistrict,
            priority: 'Normal',
            status: 'Completed',
            officerName: currentUser.fullName,
            officerId: currentUser.id,
            archiveDate: new Date().toISOString().split('T')[0],
            screenshotUrl: undefined,
            screenshotSize: '820 KB',
            likesCount: 'N/A',
            commentCount: 'N/A',
            sharesCount: 'N/A',
            geolocation: newDistrict +', IN',
            screenshotHash: gScr,
            htmlHash: gHtml,
            metadataHash: gMeta,
            remarks: [
              { id: 'rem-b-' + index, user: currentUser.fullName, timestamp: new Date().toLocaleTimeString(), text: 'Bulk automated archive task initiated.' }
            ],
            sopSufficient: newSopAudited
          };

          updatedRecordsList.unshift(bulkCase);
        });

        writeAuditLog(currentUser.email, 'BULK_ARCHIVAL', `Automated bulk ingest completed for ${bulkDetectedUrls.length} links under Case ${newCaseNo}.`);
      }

      // Update state
      syncWithDatabase(updatedRecordsList);
      setIsCapturingProgress(false);

      // Clean form state
      setNewCaseNo('CYB-2026-' + Math.floor(Math.random() * 900 + 100));
      setNewTargetUrl('');
      setNewUsername('');
      setNewPostId('');
      setNewDescription('');
      setScreenshotPreview('');
      setScreenshotSize('');
      setUploadedScreenshotHash('');
      setBulkInputText('');
      setNewSopAudited(false);
      
      // Go to records list
      setActiveTab('records');
    }, 2000);
  };

  // Add Investigation Remarks
  const handleAddRemark = () => {
    if (!newRemarkText || !currentUser) return;

    const revisedRecords = records.map(r => {
      if (r.id === focusedRecordId) {
        const newRemark: InvestigationRemark = {
          id: 'rem-' + Date.now(),
          user: currentUser.fullName,
          timestamp: new Date().toLocaleDateString() + ' ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + ' IST',
          text: newRemarkText
        };
        return {
          ...r,
          remarks: [...(r.remarks || []), newRemark]
        };
      }
      return r;
    });

    syncWithDatabase(revisedRecords);
    writeAuditLog(currentUser.email, 'ADD_REMARK', `Added case remark to Case: ${focusedRecordId}`);
    setNewRemarkText('');
  };

  // Toggle SOP checklist items of focused case
  const handleToggleSopStage = (stageId: string) => {
    const revisedRecords = records.map(r => {
      if (r.id === focusedRecordId) {
        const completedMap = { ...(r.sopCompletedStages || {}) };
        completedMap[stageId] = !completedMap[stageId];
        return {
          ...r,
          sopCompletedStages: completedMap
        };
      }
      return r;
    });
    syncWithDatabase(revisedRecords);
  };

  // Certify SOP Compliance sign-off
  const handleCertifySop = () => {
    if (!currentUser) return;
    const revisedRecords = records.map(r => {
      if (r.id === focusedRecordId) {
        return {
          ...r,
          sopSufficient: true
        };
      }
      return r;
    });

    syncWithDatabase(revisedRecords);
    writeAuditLog(currentUser.email, 'SOP_CERTIFICATION', `Digital signed audit compliance seal for Case: ${focusedRecordId}`);
  };

  // Download Case Records as .CSV
  const handleDownloadCSV = () => {
    if (records.length === 0) {
      alert('No archival records available to download.');
      return;
    }

    // Compose CSV Headers
    let csvContent = "Case Number,FIR Number,Platform,Target URL,Social Handle,District Division,Status,Archive Date,Screenshot Checksum (SHA-256),SOP Compliant\n";

    // Append Rows
    records.forEach(rec => {
      const escapedUrl = `"${rec.url.replace(/"/g, '""')}"`;
      const isCertified = rec.sopSufficient ? "COMPLIANT" : "PENDING";
      
      csvContent += `${rec.id},${rec.firNumber},${rec.platform},${escapedUrl},${rec.username},${rec.district},${rec.status},${rec.archiveDate},${rec.screenshotHash},${isCertified}\n`;
    });

    // Create Download Trigger blob
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    
    link.setAttribute('href', url);
    link.setAttribute('download', `TN_Cybercrime_Evidence_Dump_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    if (currentUser) {
      writeAuditLog(currentUser.email, 'EXPORT_CSV', `Initiated CSV download of ${records.length} records.`);
    }
  };

  // Handle addition of a new user from Officer Registry view
  const handleCreateNewUser = (e: React.FormEvent) => {
    e.preventDefault();
    setNewUserError('');

    if (!newUserName || !newUserEmail || !newUserPhone) {
      setNewUserError('Kindly fill out all details.');
      return;
    }

    const emailInUse = registeredUsers.some(u => u.email.toLowerCase().trim() === newUserEmail.toLowerCase().trim());
    if (emailInUse) {
      setNewUserError('Email already registered in the Cyber Cell database.');
      return;
    }

    const generatedBadge = `TN-IO-${Math.floor(Math.random() * 9000 + 1000)}`;
    const newAccount: UserAccount = {
      id: 'usr-' + Math.floor(Math.random() * 100000 + 100000),
      email: newUserEmail.trim(),
      fullName: newUserName.trim(),
      role: newUserRole,
      district: newUserDistrict,
      country: 'India',
      countryCode: '+91',
      phoneNumber: newUserPhone.trim(),
      badgeNumber: generatedBadge,
      registeredAt: new Date().toISOString()
    };

    const updatedUsers = [...registeredUsers, newAccount];
    syncWithDatabase(records, updatedUsers);
    writeAuditLog(currentUser?.email || 'admin', 'USER_CREATION', `Admin created user ${newAccount.fullName} for district ${newAccount.district}.`);

    // Reset states
    setNewUserName('');
    setNewUserEmail('');
    setNewUserPhone('');
    setShowAddUserForm(false);
  };

  // Handle toggling of user enabled/disabled status in Officer Registry
  const handleToggleUserStatus = (userId: string) => {
    if (userId === currentUser?.id) {
      alert('You cannot lock or disable your own active running session administration account.');
      return;
    }
    const updatedUsers = registeredUsers.map(u => {
      if (u.id === userId) {
        const nextState = u.isEnabled === false ? true : false;
        writeAuditLog(currentUser?.email || 'admin', 'USER_STATUS_CHANGE', `${nextState ? 'Enabled' : 'Disabled'} officer account: ${u.fullName} (${u.badgeNumber})`);
        return { ...u, isEnabled: nextState };
      }
      return u;
    });
    syncWithDatabase(records, updatedUsers);
  };

  // Permanently delete a user account from registry
  const handleDeleteUser = (userId: string) => {
    if (userId === currentUser?.id) {
      return;
    }
    const userToDelete = registeredUsers.find(u => u.id === userId);
    if (!userToDelete) return;

    const updatedUsers = registeredUsers.filter(u => u.id !== userId);
    if (currentUser) {
      writeAuditLog(currentUser.email, 'USER_DELETION', `Permanently deleted investigator account: ${userToDelete.fullName} (${userToDelete.badgeNumber})`);
    }
    syncWithDatabase(records, updatedUsers);
    setConfirmDeleteUserId(null);
  };

  // Filter records based on active query constraints
  const filteredRecords = records.filter(rec => {
    const matchesSearch = 
      rec.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      rec.firNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      rec.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
      rec.url.toLowerCase().includes(searchQuery.toLowerCase()) ||
      rec.description.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesPlatform = filterPlatform === 'All Platforms' || rec.platform === filterPlatform;
    const matchesDistrict = filterDistrict === 'All Districts' || rec.district === filterDistrict;

    return matchesSearch && matchesPlatform && matchesDistrict;
  });

  // Selected focused detail case
  const activeRecord = records.find(r => r.id === focusedRecordId) || records[0];

  // Derive counts for Dashboard: Pending, Completed, and Total Cases
  const countTotal = records.length;
  const countPending = records.filter(r => r.status === 'Pending' || r.status === 'Processing' || !r.sopSufficient).length;
  const countCompleted = records.filter(r => r.status === 'Completed' && r.sopSufficient).length;

  return (
    <div className="min-h-screen bg-slate-50 flex text-slate-800 antialiased font-sans">
      
      {/* 1. AUTHENTICATED SESSION CONTROL SHELL */}
      {!currentUser ? (
        <div className="flex-grow min-h-screen flex items-center justify-center p-4 bg-slate-50 relative overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(59,130,246,0.08),transparent_60%)] pointer-events-none" />
          <RegistrationView onLoginSuccess={handleLoginSuccess} />
        </div>
      ) : (
        
        /* 2. AUTHENTICATED LAYOUT CONTAINER */
        <div id="app" className="flex flex-grow gap-4 p-3.5 h-screen overflow-hidden bg-slate-50 relative">

          {/* SIDEBAR NAVIGATION PANEL */}
          <aside className={`bg-white border border-slate-200 rounded-[18px] flex flex-col shrink-0 overflow-hidden select-none shadow-sm transition-all duration-300 relative ${isSidebarVisible ? 'w-64' : 'w-0 opacity-0 -translate-x-10'}`}>
            <div className={`w-64 flex flex-col h-full transition-opacity duration-200 ${isSidebarVisible ? 'opacity-100' : 'opacity-0'}`}>
              {/* Sidebar Logo Header */}
              <div className="p-5 flex items-center justify-between border-b border-slate-100 bg-gradient-to-br from-white to-slate-50/50">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-blue-950 rounded-xl flex items-center justify-center font-black text-xs text-white tracking-widest shadow-md shrink-0">
                    SM
                  </div>
                  <div className="min-w-0 text-left">
                    <h2 className="text-slate-900 text-xs font-black font-sans leading-tight tracking-tight uppercase">Social Media</h2>
                    <span className="text-slate-500 text-[10px] leading-tight font-black tracking-wide block truncate uppercase">Evidence Archival Tool</span>
                  </div>
                </div>
                <button 
                  onClick={() => setIsSidebarVisible(false)}
                  className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
                  title="Hide Panel"
                >
                  <LayoutDashboard className="w-4 h-4" />
                </button>
              </div>

              {/* Menu Items */}
              <nav className="flex-grow px-3 py-4 space-y-1 overflow-y-auto scrollbar-thin">
                <button
                  onClick={() => setActiveTab('home')}
                  className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-left text-[12px] font-bold tracking-wide uppercase transition-all cursor-pointer ${
                    activeTab === 'home'
                      ? 'bg-blue-950 text-white shadow-md'
                      : 'text-slate-600 hover:text-blue-950 hover:bg-slate-100'
                  }`}
                >
                  <Home className="w-4 h-4 shrink-0" /> Home
                </button>

                <button
                  onClick={() => setActiveTab('dashboard')}
                  className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-left text-[12px] font-bold tracking-wide uppercase transition-all cursor-pointer ${
                    activeTab === 'dashboard'
                      ? 'bg-blue-950 text-white shadow-md'
                      : 'text-slate-600 hover:text-blue-950 hover:bg-slate-100'
                  }`}
                >
                  <LayoutDashboard className="w-4 h-4 shrink-0" /> Dashboard
                </button>

                <button
                  onClick={() => setActiveTab('new-archive')}
                  className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-left text-[12px] font-bold tracking-wide uppercase transition-all cursor-pointer ${
                    activeTab === 'new-archive'
                      ? 'bg-blue-950 text-white shadow-md'
                      : 'text-slate-600 hover:text-blue-950 hover:bg-slate-100'
                  }`}
                >
                  <CirclePlus className="w-4 h-4 shrink-0" /> New Archive
                </button>

                <button
                  onClick={() => setActiveTab('record-detail')}
                  className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-left text-[12px] font-bold tracking-wide uppercase transition-all cursor-pointer ${
                    activeTab === 'record-detail'
                      ? 'bg-blue-950 text-white shadow-md'
                      : 'text-slate-600 hover:text-blue-950 hover:bg-slate-100'
                  }`}
                >
                  <FileText className="w-4 h-4 shrink-0" /> Record Details
                </button>

                <button
                  onClick={() => setActiveTab('view-folders')}
                  className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-left text-[12px] font-bold tracking-wide uppercase transition-all cursor-pointer ${
                    activeTab === 'view-folders'
                      ? 'bg-blue-950 text-white shadow-md'
                      : 'text-slate-600 hover:text-blue-950 hover:bg-slate-100'
                  }`}
                >
                  <FolderOpen className="w-4 h-4 shrink-0" /> View Folders
                </button>

                <div className="text-[9px] uppercase font-bold text-slate-400 tracking-widest pt-4 pb-1 px-3 border-t border-slate-100 mt-4">
                  Reports &amp; Admin
                </div>

                <button
                  onClick={() => setActiveTab('reports')}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-left text-[12px] font-bold tracking-wide uppercase transition-all cursor-pointer ${
                    activeTab === 'reports'
                      ? 'bg-blue-950 text-white shadow-md'
                      : 'text-slate-600 hover:text-blue-950 hover:bg-slate-100'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <FileText className="w-4 h-4 shrink-0" /> Forensic Reports
                  </div>
                </button>

                <button
                  onClick={() => setActiveTab('users')}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-left text-[12px] font-bold tracking-wide uppercase transition-all cursor-pointer ${
                    activeTab === 'users'
                      ? 'bg-blue-950 text-white shadow-md'
                      : 'text-slate-600 hover:text-blue-950 hover:bg-slate-100'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Users className="w-4 h-4 shrink-0" /> User Accounts
                  </div>
                </button>
              </nav>

              {/* Sidebar bottom cases badge */}
              <div className="mx-4 mb-4 p-3.5 bg-slate-50 border border-slate-150 rounded-xl text-center">
                <span className="block text-slate-800 text-base font-extrabold font-mono leading-none">{records.length}</span>
                <span className="block text-[8.5px] text-slate-400 font-bold uppercase mt-1.5 tracking-widest leading-none">Total Core Cases</span>
              </div>

              {/* User Session Detail */}
              <div className="p-4 border-t border-slate-150 bg-slate-50 flex items-center justify-between">
                <div className="flex items-center gap-2 min-w-0">
                  <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-700 font-black text-[11px] flex items-center justify-center shrink-0 border border-blue-200 uppercase">
                    {currentUser.role === 'admin' ? 'ADM' : currentUser.role.substring(0, 3)}
                  </div>
                  <div className="min-w-0 text-left">
                    <h4 className="text-slate-800 text-xs font-bold leading-tight truncate">{currentUser.fullName}</h4>
                    <span className="text-slate-500 text-[9px] block font-mono uppercase mt-0.5 tracking-tight truncate">
                      {currentUser.role === 'admin' ? 'SYSTEM AUDITOR' : `${currentUser.role} PERSPECTIVE`}
                    </span>
                  </div>
                </div>
                <button
                  onClick={handleLogout}
                  className="text-slate-500 hover:text-rose-600 p-1.5 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer shrink-0"
                  title="Disconnect Session"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </aside>

          {/* MAIN CONTAINER STREAM */}
          <main className="flex-1 flex flex-col overflow-hidden bg-slate-50 relative">
            {!isSidebarVisible && (
              <button 
                onClick={() => setIsSidebarVisible(true)}
                className="absolute top-6 left-4 z-50 p-2.5 bg-blue-950 text-white rounded-xl shadow-lg hover:bg-blue-900 transition-all cursor-pointer flex items-center gap-2 group"
                title="Show Side Panel"
              >
                <LayoutDashboard className="w-4 h-4" />
                <span className="text-[10px] font-black uppercase tracking-widest overflow-hidden max-w-0 group-hover:max-w-xs transition-all duration-300">View Panel</span>
              </button>
            )}
            
            <div className="flex-1 overflow-y-auto p-1 scrollbar-thin">

              {activeTab === 'home' && <AboutView />}

              {/* ═══ TAB 1: DASHBOARD COMMAND CENTER ═══ */}
              {activeTab === 'dashboard' && (
                <div className="space-y-5 text-left">
                  <div className="flex justify-between items-start flex-wrap gap-4">
                    <div className="flex items-center gap-4">
                      <button 
                        onClick={() => setActiveTab('home')}
                        className="p-2 bg-white border border-slate-200 rounded-xl text-slate-600 hover:text-blue-600 hover:bg-blue-50 transition-all shadow-sm flex items-center gap-2"
                        title="Go to Home/About"
                      >
                        <Home className="w-5 h-5" />
                        <span className="text-[10px] font-bold uppercase tracking-wider hidden sm:block">Home</span>
                      </button>
                      <div>
                        <h1 className="text-xl font-black uppercase tracking-tight text-slate-800">
                          ⚖️ Evidentiary Dashboard Command
                        </h1>
                        <p className="text-xs text-slate-500 mt-1 font-medium">
                          Live evidentiary intake, platform verification, and forensic SOP audit tracking.
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 bg-slate-100 border border-slate-200 py-1.5 px-3 rounded-xl text-slate-600 text-[10px] font-bold tracking-wide font-mono">
                      <Clock className="w-3.5 h-3.5 text-blue-600" /> SESSION SYNC ACTIVE
                    </div>
                  </div>

                  {/* Operational Stat Cards Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                    
                    {/* Total Cases Stat Card */}
                    <div className="bg-white border-l-4 border-l-blue-600 border border-slate-200 p-5 rounded-r-2xl shadow-sm flex items-center justify-between">
                      <div>
                        <span className="text-[9.5px] font-black text-slate-400 uppercase tracking-widest block mb-1 font-sans">Total Cases</span>
                        <p className="text-3xl font-black text-blue-600 leading-none font-mono">{countTotal}</p>
                        <span className="text-[10px] text-slate-500 block mt-2 font-medium font-sans">All statewide division records</span>
                      </div>
                      <div className="w-11 h-11 bg-blue-50 text-blue-600 border border-blue-200 rounded-xl flex items-center justify-center font-bold shadow-inner">
                        <Archive className="w-5 h-5 animate-none" />
                      </div>
                    </div>

                    {/* Pending Cases Stat Card */}
                    <div className="bg-white border-l-4 border-l-amber-500 border border-slate-200 p-5 rounded-r-2xl shadow-sm flex items-center justify-between">
                      <div>
                        <span className="text-[9.5px] font-black text-slate-400 uppercase tracking-widest block mb-1 font-sans">Pending Cases</span>
                        <p className="text-3xl font-black text-amber-600 leading-none font-mono">{countPending}</p>
                        <span className="text-[10px] text-slate-500 block mt-2 font-medium font-sans">Awaiting SOP checklist seal</span>
                      </div>
                      <div className="w-11 h-11 bg-amber-50 text-amber-600 border border-amber-205 rounded-xl flex items-center justify-center font-bold shadow-inner">
                        <Clock className="w-5 h-5" />
                      </div>
                    </div>

                    {/* Completed Cases Stat Card */}
                    <div className="bg-white border-l-4 border-l-emerald-500 border border-slate-200 p-5 rounded-r-2xl shadow-sm flex items-center justify-between">
                      <div>
                        <span className="text-[9.5px] font-black text-slate-400 uppercase tracking-widest block mb-1 font-sans">Completed Cases</span>
                        <p className="text-3xl font-black text-emerald-600 leading-none font-mono">{countCompleted}</p>
                        <span className="text-[10px] text-slate-500 block mt-2 font-medium font-sans">Forensically certified compliant</span>
                      </div>
                      <div className="w-11 h-11 bg-emerald-50 text-emerald-605 border border-emerald-200 rounded-xl flex items-center justify-center font-bold shadow-inner">
                        <ShieldCheck className="w-5 h-5" />
                      </div>
                    </div>

                  </div>

                  {/* Filter Search controls */}
                  <div className="bg-white border border-slate-200 p-4 rounded-2xl shadow-sm flex flex-wrap gap-4 items-end">
                    <div className="flex flex-col gap-1.5 flex-1 min-w-[200px]">
                      <label className="text-[9px] font-black text-slate-450 uppercase tracking-widest font-mono">Search cases</label>
                      <div className="relative">
                        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
                        <input
                          type="text"
                          placeholder="Search Case, FIR, Handle, URL..."
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 pl-9 pr-3 text-xs font-semibold focus:outline-none focus:border-blue-500 text-slate-800 placeholder-slate-400 transition-all font-sans"
                        />
                      </div>
                    </div>

                    <div className="flex flex-col gap-1.5 min-w-[140px]">
                      <label className="text-[9px] font-black text-slate-450 uppercase tracking-widest font-mono">Platform Filter</label>
                      <select
                        value={filterPlatform}
                        onChange={(e) => setFilterPlatform(e.target.value)}
                        className="bg-slate-50 border border-slate-200 rounded-xl py-1.5 px-3 text-xs font-semibold text-slate-700 h-9 focus:outline-none focus:border-blue-500 cursor-pointer"
                      >
                        <option value="All Platforms" className="bg-white text-slate-800">All Platforms</option>
                        <option value="Instagram" className="bg-white text-slate-800">Instagram</option>
                        <option value="Facebook" className="bg-white text-slate-800">Facebook</option>
                        <option value="X (Twitter)" className="bg-white text-slate-800">X (Twitter)</option>
                        <option value="Telegram" className="bg-white text-slate-800">Telegram</option>
                        <option value="YouTube" className="bg-white text-slate-800">YouTube</option>
                        <option value="Website" className="bg-white text-slate-800">Website</option>
                      </select>
                    </div>

                    <div className="flex flex-col gap-1.5 min-w-[140px]">
                      <label className="text-[9px] font-black text-slate-450 uppercase tracking-widest font-mono">District Division</label>
                      <select
                        value={filterDistrict}
                        onChange={(e) => setFilterDistrict(e.target.value)}
                        className="bg-slate-50 border border-slate-200 rounded-xl py-1.5 px-3 text-xs font-semibold text-slate-700 h-9 focus:outline-none focus:border-blue-500 cursor-pointer"
                      >
                        <option value="All Districts" className="bg-white text-slate-800">All Districts</option>
                        {TAMILNADU_DISTRICTS.map((d) => (
                           <option key={d} value={d} className="bg-white text-slate-800">{d}</option>
                        ))}
                      </select>
                    </div>

                    <div className="flex items-center gap-2 ml-auto w-full sm:w-auto justify-end">
                      <button
                        onClick={handleDownloadCSV}
                        className="py-2.5 px-4 bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all shadow-sm uppercase tracking-wider"
                      >
                        <Download className="w-3.5 h-3.5" /> Download CSV
                      </button>
                      <button
                        onClick={() => setActiveTab('new-archive')}
                        className="py-2.5 px-4 bg-gradient-to-r from-blue-700 to-indigo-600 hover:from-blue-800 hover:to-indigo-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all shadow-md shadow-blue-500/10 uppercase tracking-wider"
                      >
                        <Plus className="w-3.5 h-3.5" /> New Request
                      </button>
                    </div>
                  </div>

                  {/* Evidence List Card Tables */}
                  <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
                    <div className="px-5 py-4 border-b border-slate-150 flex items-center justify-between bg-slate-50">
                      <div className="flex items-center gap-2">
                        <Archive className="text-blue-600 w-4.5 h-4.5 shrink-0" />
                        <span className="text-xs font-black text-slate-850 uppercase tracking-widest block">Standardized Case Records</span>
                      </div>
                      <span className="text-[10px] bg-slate-100 border border-slate-250 text-slate-700 py-1 px-3 rounded-lg font-bold font-mono">
                        {filteredRecords.length} items found
                      </span>
                    </div>

                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="bg-slate-50 border-b border-slate-150">
                            <th className="p-4 text-[9.5px] font-black text-slate-550 uppercase tracking-widest font-mono">Case ID</th>
                            <th className="p-4 text-[9.5px] font-black text-slate-550 uppercase tracking-widest font-mono">Platform</th>
                            <th className="p-4 text-[9.5px] font-black text-slate-550 uppercase tracking-widest font-mono">Social Handle</th>
                            <th className="p-4 text-[9.5px] font-black text-slate-400 uppercase tracking-widest font-mono">Target URL Link</th>
                            <th className="p-4 text-[9.5px] font-black text-slate-400 uppercase tracking-widest font-mono">District Division</th>
                            <th className="p-4 text-[9.5px] font-black text-slate-400 uppercase tracking-widest font-mono">SOP Audited</th>
                            <th className="p-4 text-[9.5px] font-black text-slate-400 uppercase tracking-widest font-mono text-center">Actions</th>
                           </tr>
                         </thead>
                        <tbody className="divide-y divide-slate-150">
                          {filteredRecords.map((rec) => (
                            <tr key={rec.id} className="hover:bg-slate-50 transition-colors">
                              <td className="p-4 text-xs font-black text-blue-700 font-mono tracking-tight">{rec.id}</td>
                              <td className="p-4">
                                <span className={`text-[9.5px] font-black px-2 py-0.5 rounded-md uppercase border ${
                                  rec.platform === 'Instagram' ? 'bg-pink-50 border-pink-200 text-pink-700' :
                                  rec.platform === 'Telegram' ? 'bg-sky-50 border-sky-200 text-sky-700' :
                                  rec.platform === 'Facebook' ? 'bg-indigo-50 border-indigo-200 text-indigo-700' :
                                  rec.platform === 'YouTube' ? 'bg-red-50 border-red-205 text-red-705' :
                                  'bg-slate-100 border-slate-200 text-slate-700'
                                }`}>
                                  {rec.platform}
                                </span>
                              </td>
                              <td className="p-4 text-xs font-bold text-slate-700 font-sans">{rec.username}</td>
                              <td className="p-4 min-w-[200px] max-w-[300px]">
                                <a 
                                  href={rec.url} 
                                  target="_blank" 
                                  rel="noopener noreferrer" 
                                  className="text-[11px] text-blue-600 font-semibold font-mono hover:underline hover:text-blue-800 block truncate"
                                >
                                  {rec.url}
                                </a>
                              </td>
                              <td className="p-4 text-xs font-bold text-slate-500 font-mono">{rec.district}</td>
                              <td className="p-4">
                                {rec.sopSufficient ? (
                                  <span className="text-[9.5px] font-black bg-emerald-50 text-emerald-700 border border-emerald-200 py-1 px-2.5 rounded">
                                    ✓ COMPLIANT
                                  </span>
                                ) : (
                                  <span className="text-[9.5px] font-black bg-amber-50 text-amber-700 border border-amber-200 py-1 px-2.5 rounded shadow-sm">
                                    ⚠️ SOP AUDIT
                                  </span>
                                )}
                              </td>
                              <td className="p-4">
                                <div className="flex items-center justify-center gap-1.5">
                                  <button
                                    onClick={() => {
                                      setFocusedRecordId(rec.id);
                                      setActiveTab('record-detail');
                                    }}
                                    className="p-1 px-2.5 bg-white hover:bg-blue-50 hover:text-blue-700 rounded border border-slate-200 hover:border-blue-300 text-xs text-slate-750 font-bold cursor-pointer transition-all flex items-center gap-1.5 uppercase tracking-wide select-none shadow-sm"
                                    title="View forensic case sheet detail"
                                  >
                                    <Eye className="w-3 h-3" /> View Detail
                                  </button>
                                  
                                  {currentUser.role === 'admin' ? (
                                    confirmDeleteRecordId === rec.id ? (
                                      <div className="flex items-center gap-1 bg-rose-50 border border-rose-200 p-1 rounded-lg">
                                        <span className="text-[10px] font-bold text-rose-700 font-sans px-1 leading-none">Delete?</span>
                                        <button
                                          onClick={() => {
                                            const revised = records.filter(r => r.id !== rec.id);
                                            syncWithDatabase(revised);
                                            writeAuditLog(currentUser.email, 'EVIDENCE_DELETED', `Deleted evidence record case: ${rec.id}`);
                                            setConfirmDeleteRecordId(null);
                                          }}
                                          className="bg-rose-600 hover:bg-rose-700 text-white rounded text-[10px] px-2 py-1 font-extrabold cursor-pointer transition-all border-0"
                                        >
                                          Yes
                                        </button>
                                        <button
                                          onClick={() => setConfirmDeleteRecordId(null)}
                                          className="bg-slate-200 hover:bg-slate-350 text-slate-700 rounded text-[10px] px-2 py-1 font-extrabold cursor-pointer transition-all border border-slate-300"
                                        >
                                          Cancel
                                        </button>
                                      </div>
                                    ) : (
                                      <button
                                        onClick={() => setConfirmDeleteRecordId(rec.id)}
                                        className="p-1 px-2 bg-white hover:bg-rose-50 hover:text-rose-600 border border-slate-200 hover:border-rose-350 text-slate-450 rounded cursor-pointer transition-all h-6.5 flex items-center justify-center shadow-sm"
                                        aria-label="Delete permanent record"
                                        title="Delete permanent record"
                                      >
                                        <Trash2 className="w-3 h-3" />
                                      </button>
                                    )
                                  ) : (
                                    <span 
                                      className="text-[8.5px] bg-slate-50 text-slate-500 px-2 py-1.5 rounded border border-slate-200 cursor-not-allowed uppercase font-mono tracking-wide font-semibold"
                                      title="Deletion locked: Supervisor privileges required."
                                    >
                                      🔒 locked
                                    </span>
                                  )}
                                </div>
                              </td>
                            </tr>
                          ))}

                          {filteredRecords.length === 0 && (
                            <tr>
                              <td colSpan={7} className="p-10 text-center text-slate-500 text-xs">
                                No archived standard records matched your filter constraints.
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {/* ═══ TAB 2: SUBMIT NEW ARCHIVE CASE REQUEST ═══ */}
              {activeTab === 'new-archive' && (
                <div className="space-y-5 text-left max-w-4xl mx-auto font-sans">
                  <div>
                    <h1 className="text-xl font-extrabold uppercase tracking-tight text-slate-800">Archive New Social Media Evidence</h1>
                    <p className="text-xs text-slate-500 mt-1 font-medium">Preserve links, fill legal FIR attributes, capture secure screenshots, and enforce automatic SOP workflows.</p>
                  </div>

                  {/* Single vs Bulk Toggler */}
                  <div className="flex border border-slate-200 rounded-xl overflow-hidden bg-slate-100 max-w-sm p-1">
                    <button
                      onClick={() => setIsBulkMode(false)}
                      className={`flex-1 py-1.5 px-4 rounded-lg text-xs font-black transition-all cursor-pointer ${
                        !isBulkMode 
                          ? 'bg-blue-600 text-white shadow-sm' 
                          : 'bg-transparent text-slate-500 hover:text-slate-800 hover:bg-slate-200'
                      }`}
                    >
                      Single URL Target
                    </button>
                    <button
                      onClick={() => setIsBulkMode(true)}
                      className={`flex-1 py-1.5 px-4 rounded-lg text-xs font-black transition-all cursor-pointer ${
                        isBulkMode 
                          ? 'bg-blue-600 text-white shadow-sm' 
                          : 'bg-transparent text-slate-500 hover:text-slate-800 hover:bg-slate-200'
                      }`}
                    >
                      Bulk URL upload
                    </button>
                  </div>

                  <form onSubmit={handleSubmitRequest} className="space-y-5 flex flex-col">
                    
                    {/* Case Core details block */}
                    <div className="bg-white border border-slate-200 p-5 rounded-2xl shadow-sm space-y-4 text-left">
                      <div className="flex items-center gap-2 border-b border-slate-150 pb-3">
                        <ShieldCheck className="text-blue-605 w-4.5 h-4.5" />
                        <span className="text-xs font-bold text-slate-800 uppercase tracking-wider block font-sans">Legal &amp; Incident Information</span>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="flex flex-col gap-1.5">
                          <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest font-mono">Internal Case ID *</label>
                          <input
                            type="text"
                            required
                            placeholder="CYB-2026-X"
                            value={newCaseNo}
                            onChange={(e) => setNewCaseNo(e.target.value)}
                            className="bg-[#070a13] border border-[#1e2c47] rounded-xl py-2 px-3.5 text-xs font-bold text-white focus:outline-none focus:border-[#16a085] transition-all font-mono"
                          />
                        </div>

                        <div className="flex flex-col gap-1.5">
                          <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest font-mono">Police FIR Registration Number *</label>
                          <input
                            type="text"
                            required
                            placeholder="e.g. FIR/254/2026"
                            value={newFirNumber}
                            onChange={(e) => setNewFirNumber(e.target.value)}
                            className="bg-[#070a13] border border-[#1e2c47] rounded-xl py-2 px-3.5 text-xs font-bold text-white focus:outline-none focus:border-[#16a085] transition-all font-mono"
                          />
                        </div>

                        <div className="flex flex-col gap-1.5">
                          <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest font-mono">State Division District</label>
                          <select
                            value={newDistrict}
                            onChange={(e) => setNewDistrict(e.target.value)}
                            className="bg-[#070a13] border border-[#1e2c47] rounded-xl py-2 px-3 text-xs font-bold text-white focus:outline-none focus:border-[#16a085] text-left h-9"
                          >
                            {TAMILNADU_DISTRICTS.map((d) => (
                              <option key={d} value={d} className="bg-[#070a13] text-white">{d}</option>
                            ))}
                          </select>
                        </div>
                        <div className="md:col-span-3 flex items-center gap-2">
                           <input
                              type="checkbox"
                              checked={newSopAudited}
                              onChange={(e) => setNewSopAudited(e.target.checked)}
                              className="w-4 h-4 rounded border-[#1e2c47] bg-[#070a13] text-[#16a085] focus:ring-[#16a085]"
                           />
                           <label className="text-xs font-black text-slate-300 uppercase tracking-widest font-mono">SOP Audited Protocol Compliance</label>
                        </div>
                      </div>
                    </div>

                    {/* SINGLE URL INPUT WORKSPACE */}
                    {!isBulkMode ? (
                      <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
                        
                        {/* URL details */}
                        <div className="md:col-span-12 lg:col-span-7 bg-[#101524] border border-[#1e2a4a] p-5 rounded-2xl shadow-xl space-y-4 text-left">
                          <div className="flex items-center gap-2 border-b border-[#1e2a4a]/60 pb-3">
                            <Archive className="text-[#16a085] w-4.5 h-4.5" />
                            <span className="text-xs font-black text-slate-200 uppercase tracking-widest block">Evidence Target Metadata</span>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className="flex flex-col gap-1.5">
                              <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest font-mono">Social Platform *</label>
                              <select
                                value={newPlatform}
                                onChange={(e) => setNewPlatform(e.target.value)}
                                className="bg-[#070a13] border border-[#1e2c47] rounded-xl py-2 px-3 text-xs font-bold text-white focus:outline-none focus:border-[#16a085] h-9"
                              >
                                <option value="Instagram" className="bg-[#070a13]">Instagram</option>
                                <option value="Facebook" className="bg-[#070a13]">Facebook</option>
                                <option value="X (Twitter)" className="bg-[#070a13]">X (Twitter)</option>
                                <option value="Telegram" className="bg-[#070a13]">Telegram</option>
                                <option value="YouTube" className="bg-[#070a13]">YouTube</option>
                                <option value="WhatsApp Channel" className="bg-[#070a13]">WhatsApp Channel</option>
                                <option value="Website" className="bg-[#070a13]">Website Link</option>
                                <option value="Other" className="bg-[#070a13]">Other Platform</option>
                              </select>
                            </div>

                            <div className="flex flex-col gap-1.5">
                              <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest font-mono">Social Handle ID / Username</label>
                              <input
                                type="text"
                                placeholder="e.g. @anonymous"
                                value={newUsername}
                                onChange={(e) => setNewUsername(e.target.value)}
                                className="bg-[#070a13] border border-[#1e2c47] rounded-xl py-2 px-3.5 text-xs font-bold text-white focus:outline-none focus:border-[#16a085]"
                              />
                            </div>
                          </div>

                          <div className="flex flex-col gap-1.5">
                            <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest font-mono">Target Link URL Address *</label>
                            <input
                              type="url"
                              required={!isBulkMode}
                              placeholder="https://www.instagram.com/p/ExampleUnique"
                              value={newTargetUrl}
                              onChange={(e) => setNewTargetUrl(e.target.value)}
                              className="bg-[#070a13] border border-[#1e2c47] rounded-xl py-2.5 px-3.5 text-xs font-bold text-[#16a085] focus:outline-none focus:border-[#16a085] font-mono placeholder-[#16a085]/30"
                            />
                          </div>

                          {/* Post unique identifier and tags fields removed as requested */}

                          <div className="flex flex-col gap-1.5">
                            <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest font-mono">Detailed description of capture focus</label>
                            <textarea
                              rows={3}
                              placeholder="Describe why this URL is flagged for capture..."
                              value={newDescription}
                              onChange={(e) => setNewDescription(e.target.value)}
                              className="bg-[#070a13] border border-[#1e2c47] rounded-xl py-2 px-3.5 text-xs font-semibold text-slate-350 focus:outline-none focus:border-[#16a085]"
                            />
                          </div>
                        </div>

                        {/* SCREENSHOT FILE UPLOAD */}
                        <div className="md:col-span-12 lg:col-span-5 bg-[#101524] border border-[#1e2a4a] p-5 rounded-2xl shadow-xl flex flex-col justify-between text-left">
                          <div className="space-y-4">
                            <div className="flex items-center gap-2 border-b border-[#1e2a4a]/40 pb-3">
                              <Camera className="text-[#16a085] w-4.5 h-4.5" />
                              <span className="text-xs font-black text-slate-200 uppercase tracking-widest block">Screenshot Capturer</span>
                            </div>

                            {/* Dropzone mockup */}
                            <div className="relative group border-2 border-dashed border-[#1e2c47] hover:border-[#16a085] rounded-xl p-5 text-center bg-[#070a13] transition-colors cursor-pointer">
                              <input
                                type="file"
                                accept="image/*"
                                onChange={handleScreenshotUpload}
                                className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                              />
                              
                              {screenshotPreview ? (
                                <div className="space-y-2">
                                  <img 
                                    src={screenshotPreview} 
                                    alt="Upload View" 
                                    className="max-h-[140px] mx-auto rounded-md border border-[#1e2a4a] shadow-md object-cover animate-fade-in"
                                  />
                                  <p className="text-[10px] font-black text-[#16a085] font-sans">✓ Screenshot Registered ({screenshotSize})</p>
                                </div>
                              ) : (
                                <div className="space-y-1.5 py-4">
                                  <Camera className="w-8 h-8 text-slate-600 mx-auto animate-pulse" />
                                  <p className="text-xs font-black text-slate-300">Select Post Screenshot File</p>
                                  <p className="text-[10px] text-slate-500">Drag or click to attach PNG/JPG for verification</p>
                                </div>
                              )}
                            </div>

                            {/* Real-time generated hashes displays */}
                            {uploadedScreenshotHash && (
                              <div className="p-3 bg-[#070a13] rounded-xl border border-[#1e2c47] space-y-1.5 text-left font-mono text-[9px]">
                                <span className="block font-black text-slate-500 uppercase tracking-widest text-[7.5px]">SCREENSHOT SHA-256 SEED</span>
                                <span className="block font-black text-[#16a085] truncate leading-tight select-all">
                                  {uploadedScreenshotHash}
                                </span>
                              </div>
                            )}

                          </div>

                          <div className="text-[10.5px] text-slate-400 leading-relaxed bg-[#16a085]/5 border border-[#116e5c]/30 rounded-xl p-3.5 mt-4">
                            ℹ️ Checksums seal screenshot pixels against tampering or modifications during evidence transfer.
                          </div>
                        </div>

                      </div>
                    ) : (
                      
                      /* BULK WORKSPACE LINK PREPARATION */
                      <div className="bg-[#101524] border border-[#1e2a4a] p-5 rounded-2xl shadow-xl space-y-4 text-left">
                        <div className="flex items-center gap-2 border-b border-[#1e2a4a]/40 pb-3">
                          <Plus className="text-[#16a085] w-4.5 h-4.5" />
                          <span className="text-xs font-black text-slate-200 uppercase tracking-widest block font-sans">Bulk URLs Archival Batch</span>
                        </div>

                        <div className="flex flex-col gap-1.5">
                          <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest font-mono">Paste Links (One URL per line)</label>
                          <textarea
                            rows={6}
                            value={bulkInputText}
                            onChange={(e) => setBulkInputText(e.target.value)}
                            placeholder="https://www.instagram.com/p/ExampleUnique&#10;https://t.me/channel_098/22"
                            className="w-full bg-[#070a13] border border-[#1e2c47] rounded-xl p-3.5 text-xs text-white focus:outline-none focus:border-[#16a085] font-mono leading-relaxed placeholder-slate-600"
                          />
                        </div>

                        {/* Parse statistics indicator */}
                        <div className="flex items-center justify-between p-3 bg-[#070a13] border border-[#1e2c47] rounded-xl font-mono text-xs">
                          <span className="text-slate-400 font-bold">Detected valid web urls:</span>
                          <span className="font-extrabold text-[#16a085] uppercase tracking-wider">{bulkDetectedUrls.length} links lined up</span>
                        </div>

                        {bulkDetectedUrls.length > 0 && (
                          <div className="max-h-[140px] overflow-y-auto border border-[#1e2c47] rounded-xl p-2.5 divide-y divide-[#1e2c47]/50 bg-[#070a13]">
                            {bulkDetectedUrls.map((url, i) => (
                              <div key={i} className="py-2 text-[10px] font-mono text-[#16a085] truncate flex items-center gap-2 text-left">
                                <span className="bg-slate-850 border border-slate-750 text-slate-350 font-bold px-1.5 rounded text-[8.5px] font-mono">{i+1}</span>
                                {url}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}

                    {/* Action Panel */}
                    <div className="flex items-center justify-end gap-3.5 pt-4 border-t border-[#1e2a4a]/40">
                      <button
                        type="button"
                        onClick={() => setActiveTab('dashboard')}
                        className="py-2.5 px-6 bg-[#070a13] hover:bg-[#101524] border border-[#1e2c47] text-slate-300 rounded-xl text-xs font-bold cursor-pointer transition-all uppercase tracking-wider h-10 flex items-center justify-center font-sans"
                      >
                        Cancel
                      </button>

                      <button
                        type="submit"
                        disabled={isCapturingProgress || (!isBulkMode && !newTargetUrl) || (isBulkMode && bulkDetectedUrls.length === 0)}
                        className="py-2.5 px-8 bg-[#16a085] hover:bg-[#0f8a73] disabled:opacity-50 text-white rounded-xl text-xs font-extrabold cursor-pointer transition-all shadow-md shadow-[#16a085]/15 flex items-center gap-2 uppercase tracking-wider h-10 select-none border-0"
                      >
                        {isCapturingProgress ? (
                          <span className="flex items-center gap-2">
                            <span className="animate-spin block rounded-full w-4 h-4 border-2 border-white border-t-transparent" /> Preserving evidence traces...
                          </span>
                        ) : (
                          <span className="flex items-center gap-1.5">
                            {isBulkMode ? `Secure Bulk Batch (${bulkDetectedUrls.length})` : "SOP Capture and Seal"}
                          </span>
                        )}
                      </button>
                    </div>

                  </form>
                </div>
              )}

                  {/* ═══ TAB 3: CASE RECORD BOARD DETAILS SHEET ═══ */}
              {activeTab === 'record-detail' && activeRecord && (
                <div className="space-y-5 text-left max-w-6xl mx-auto">
                  
                  {/* Case sheet header and signature status */}
                  <div className="flex justify-between items-start flex-wrap gap-4 border-b border-slate-205 pb-4">
                    <div className="flex items-center gap-3">
                      <button 
                        onClick={() => setActiveTab('records')}
                        className="py-1.5 px-3 bg-white hover:bg-slate-100 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 hover:text-slate-900 flex items-center gap-1.5 cursor-pointer transition-all uppercase tracking-wider shadow-sm"
                      >
                        ← Back to Ledger
                      </button>
                      <div>
                        <div className="flex items-center gap-2.5">
                          <h1 className="text-xl font-black uppercase tracking-tight text-slate-800">Case Record Detail</h1>
                          <span className="bg-slate-100 border border-slate-250 text-slate-700 font-mono text-[10px] py-1 px-3 rounded-lg font-bold select-all">
                            {activeRecord.id}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 mt-1">FIR ref: {activeRecord.firNumber} • Preserved on {activeRecord.archiveDate}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {activeRecord.sopSufficient ? (
                        <div className="flex items-center gap-1.5 bg-emerald-500/10 text-emerald-400 py-2 px-4 rounded-xl border border-emerald-500/20 text-xs font-black uppercase tracking-wider">
                          <ShieldCheck className="w-4 h-4 text-emerald-400" /> Standard SOP signs validated
                        </div>
                      ) : (
                        <div className="flex items-center gap-1.5 bg-amber-500/10 text-amber-400 py-2 px-4 rounded-xl border border-amber-500/20 text-xs font-black uppercase tracking-wider">
                          <ShieldAlert className="w-4 h-4 text-amber-400 animate-bounce" /> Pending Supervisor signs
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Primary split layout block */}
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
                    
                    {/* Legal metadata */}
                    <div className="md:col-span-12 lg:col-span-4 bg-[#101524] border border-[#1e2a4a] rounded-2xl p-5 space-y-4 text-left shadow-lg">
                      
                      <div className="space-y-1">
                        <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest block font-mono">Incident Case Description</span>
                        <p className="text-xs text-slate-300 leading-relaxed max-h-[120px] overflow-y-auto pr-1">
                          {activeRecord.description}
                        </p>
                      </div>

                      <div className="border-t border-[#1e2a4a]/40 pt-4 space-y-3 text-xs">
                        <div className="flex justify-between items-center">
                          <span className="text-slate-400 font-semibold uppercase font-mono text-[9px] tracking-wide">Division District:</span>
                          <span className="font-bold text-[#16a085]">{activeRecord.district}</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-slate-400 font-semibold uppercase font-mono text-[9px] tracking-wide">GPS Coordinates:</span>
                          <span className="font-mono text-slate-300 font-bold">{activeRecord.geolocation || 'Chennai, TN'}</span>
                        </div>
                      </div>

                      {/* Attachment size and properties */}
                      <div className="border-t border-[#1e2a4a]/40 pt-4 space-y-3 text-xs">
                        <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest block font-mono">Asset Package Properties</span>
                        <div className="flex justify-between font-mono text-[11px] items-center">
                          <span className="text-slate-200 uppercase text-[9px]">screenshot size:</span>
                          <span className="text-slate-200 font-black">{activeRecord.screenshotSize || '1.1 MB'}</span>
                        </div>
                        <div className="flex justify-between font-mono text-[11px] items-center">
                          <span className="text-slate-200 uppercase text-[9px]">raw source size:</span>
                          <span className="text-slate-200 font-black">{activeRecord.rawSourceSize || '4.12 KB'}</span>
                        </div>
                      </div>

                    </div>

                    {/* Screenshot Frame Display */}
                    <div className="md:col-span-12 lg:col-span-8 bg-[#101524] border border-[#1e2a4a] rounded-2xl p-5 space-y-4 text-left shadow-lg">
                      <div className="flex items-center justify-between border-b border-[#1e2a4a]/40 pb-3">
                        <div className="flex items-center gap-1.5">
                          <Camera className="text-[#16a085] w-4.5 h-4.5 shrink-0" />
                          <span className="text-xs font-black text-slate-200 uppercase tracking-widest block font-sans">Evidence Screenshot Capture</span>
                        </div>

                        <a 
                          href={activeRecord.url} 
                          target="_blank" 
                          rel="noopener noreferrer" 
                          className="text-[10px] bg-slate-900 border border-[#1e2c47] px-3 py-1 rounded-lg text-[#16a085] hover:text-[#0f8a73] transition-colors font-mono font-bold uppercase tracking-wider"
                        >
                          🔗 Open source URL
                        </a>
                      </div>

                      <div className="relative rounded-2xl overflow-hidden bg-slate-950 p-1.5 border border-[#1e2a4a]">
                        <EvidenceScreenshotView record={activeRecord} maxHeight="310px" />
                      </div>

                    </div>

                  </div>

                  {/* Cryptographic Hash Integrity verification panel */}
                  <div className="bg-[#101524] border border-[#1e2a4a] rounded-2xl overflow-hidden p-5 space-y-4 shadow-xl text-left">
                    <div className="flex items-center gap-2 border-b border-[#1e2a4a]/40 pb-3">
                      <ShieldCheck className="text-[#16a085] w-4.5 h-4.5" />
                      <span className="text-xs font-black text-slate-200 uppercase tracking-widest block font-sans">
                        Cryptographic Hash fingerprint seal verification
                      </span>
                    </div>

                    <div className="space-y-2 font-mono text-[11px]">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between p-3 bg-[#070a13] hover:bg-slate-900/60 rounded-xl border border-[#1e2c47] gap-4 transition-all text-left">
                        <span className="font-black text-slate-400 min-w-[130px] shrink-0 uppercase tracking-wide text-[9px] font-mono">Screenshot SHA-256</span>
                        <span className="text-[#16a085] font-black truncate select-all flex-1 text-left">{activeRecord.screenshotHash}</span>
                        <span className="text-emerald-450 font-black flex items-center gap-1 shrink-0 text-[10px] tracking-wider uppercase font-sans bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 rounded">
                          ✓ Checked secure
                        </span>
                      </div>

                      <div className="flex flex-col sm:flex-row sm:items-center justify-between p-3 bg-[#070a13] hover:bg-slate-900/60 rounded-xl border border-[#1e2c47] gap-4 transition-all text-left">
                        <span className="font-black text-slate-400 min-w-[130px] shrink-0 uppercase tracking-wide text-[9px] font-mono">HTML Source SHA-256</span>
                        <span className="text-[#16a085] font-black truncate select-all flex-1 text-left">{activeRecord.htmlHash}</span>
                        <span className="text-emerald-450 font-black flex items-center gap-1 shrink-0 text-[10px] tracking-wider uppercase font-sans bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 rounded">
                          ✓ Checked secure
                        </span>
                      </div>

                      <div className="flex flex-col sm:flex-row sm:items-center justify-between p-3 bg-[#070a13] hover:bg-slate-900/60 rounded-xl border border-[#1e2c47] gap-4 transition-all text-left">
                        <span className="font-black text-slate-400 min-w-[130px] shrink-0 uppercase tracking-wide text-[9px] font-mono">JSON Meta SHA-256</span>
                        <span className="text-[#16a085] font-black truncate select-all flex-1 text-left">{activeRecord.metadataHash}</span>
                        <span className="text-emerald-450 font-black flex items-center gap-1 shrink-0 text-[10px] tracking-wider uppercase font-sans bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 rounded">
                          ✓ Checked secure
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Operational SOP Checklist verification section */}
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
                    
                    {/* Active Checklist compliance panel */}
                    <div className="bg-[#101524] border border-[#1e2a4a] rounded-2xl p-5 md:col-span-12 lg:col-span-6 space-y-4 text-left shadow-lg">
                      
                      <div className="flex items-center gap-2 border-b border-[#1e2a4a]/40 pb-3">
                        <ListTodo className="text-[#16a085] w-4.5 h-4.5" />
                        <span className="text-xs font-black text-slate-200 uppercase tracking-widest block font-sans">Active SOP Steps Verification</span>
                      </div>

                      <div className="space-y-3 text-left animate-fade-in">
                        
                        {/* Seeding compliance checklist steps */}
                        {[
                          { id: 'stg-1', label: '1. Incident Registration in IT Act Case Book' },
                          { id: 'stg-2', label: '2. Perform Active DNS Interrogation & IP Lookup Check' },
                          { id: 'stg-3', label: '3. Full-Frame Screenshot Capture with system metadata' },
                          { id: 'stg-4', label: '4. Compute SHA-256 for Screenshot pixels & code source' },
                          { id: 'stg-5', label: '5. Lock Case Directory / Secure Audit Transfer signature' },
                        ].map((step) => {
                          const isDone = activeRecord.sopCompletedStages?.[step.id] || false;
                          return (
                            <button
                              key={step.id}
                              onClick={() => handleToggleSopStage(step.id)}
                              className="w-full flex items-center gap-3 p-3 bg-[#070a13] hover:bg-[#101524] border border-[#1e2c47] rounded-xl text-left transition-all text-xs text-slate-300 focus:outline-none"
                            >
                              <div className={`w-5 h-5 rounded flex items-center justify-center border font-black shrink-0 ${
                                isDone 
                                  ? 'bg-[#16a085] border-[#16a085] text-white' 
                                  : 'border-slate-650 text-transparent bg-[#070a13]'
                              }`}>
                                ✓
                              </div>
                              <span className={`font-semibold tracking-wide ${isDone ? 'text-white' : 'text-slate-450'}`}>{step.label}</span>
                            </button>
                          );
                        })}

                        {!activeRecord.sopSufficient ? (
                          <button
                            onClick={handleCertifySop}
                            className="w-full py-2.5 px-4 bg-[#16a085] hover:bg-[#0f8a73] text-white rounded-xl text-xs font-black uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all cursor-pointer mt-4 border-0 shadow-lg shadow-[#16a085]/10 h-10 select-none"
                          >
                            🔒 Seal SOP Trail &amp; Digital Sign Certification
                          </button>
                        ) : (
                          <div className="p-3 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-xl text-center text-xs font-black uppercase tracking-wider flex items-center justify-center gap-1.5 shadow-inner">
                            ✓ Certified Forensic Trail Complete
                          </div>
                        )}

                      </div>

                    </div>

                    {/* Investigator Remarks Log Panel */}
                    <div className="bg-white border border-slate-200 rounded-2xl p-5 md:col-span-12 lg:col-span-6 flex flex-col justify-between min-h-[380px] text-left shadow-sm">
                      
                      <div className="space-y-4 flex-1 flex flex-col">
                        <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                          <MessageSquare className="text-blue-700 w-4.5 h-4.5" />
                          <span className="text-xs font-black text-slate-800 uppercase tracking-widest block font-sans">Investigator Remarks Journal</span>
                        </div>

                        {/* Logs list render */}
                        <div className="space-y-3 overflow-y-auto max-h-[220px] flex-1 pr-1.5 text-xs text-left">
                          {activeRecord.remarks && activeRecord.remarks.map((rem) => (
                            <div key={rem.id} className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
                              <div className="flex items-center justify-between text-[10px] font-bold">
                                <span className="text-blue-700 font-mono tracking-wider">{rem.user}</span>
                                <span className="text-slate-500 font-mono font-medium">{rem.timestamp}</span>
                              </div>
                              <p className="text-slate-700 leading-relaxed font-sans mt-0.5">{rem.text}</p>
                            </div>
                          ))}

                          {(!activeRecord.remarks || activeRecord.remarks.length === 0) && (
                            <p className="text-slate-500 text-center py-10 font-sans font-medium">No remarks logged in case file.</p>
                          )}
                        </div>

                      </div>

                      {/* Add remarks forms */}
                      <div className="flex items-center gap-2 pt-4 border-t border-[#1e2a4a]/40">
                        <input
                          type="text"
                          placeholder="Log remark metadata, task update or progress..."
                          value={newRemarkText}
                          onChange={(e) => setNewRemarkText(e.target.value)}
                          onKeyDown={(e) => { if(e.key === 'Enter') handleAddRemark(); }}
                          className="flex-1 bg-[#070a13] border border-[#1e2c47] rounded-xl py-2 px-3.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-[#16a085] transition-all"
                        />
                        <button
                          onClick={handleAddRemark}
                          disabled={!newRemarkText}
                          className="p-1 px-3 bg-[#16a085] hover:bg-[#0f8a73] disabled:opacity-40 text-white rounded-xl h-9 flex items-center justify-center cursor-pointer transition-all border-0 shadow-lg shadow-[#16a085]/10 shrink-0"
                          aria-label="Add remark"
                        >
                          <Send className="w-4 h-4" />
                        </button>
                      </div>

                    </div>

                  </div>

                </div>
              )}

              {/* ═══ TAB 4: PHYSICAL FOLDER BROWSER DIRECTORY ═══ */}
              {activeTab === 'view-folders' && (
                <div className="max-w-6xl mx-auto space-y-4">
                  <div className="text-left mb-2">
                    <h1 className="text-xl font-black uppercase tracking-tight text-slate-800">Visual Evidence File Browser</h1>
                  </div>
                  <DirectoryBrowserView 
                    records={records}
                    onSelectRecord={(recId) => {
                      setFocusedRecordId(recId);
                      setActiveTab('record-detail');
                    }}
                  />
                </div>
              )}

              {/* ═══ TAB 5: USER ACCOUNTS ═══ */}
              {activeTab === 'users' && (
                <div className="space-y-5 text-left max-w-4xl mx-auto">
                  <div className="flex justify-between items-center flex-wrap gap-4">
                    <div>
                      <h1 className="text-2xl font-bold tracking-tight text-slate-800 font-sans">User Accounts</h1>
                      <p className="text-xs text-slate-400 mt-1">Statewide investigating officers, forensics specialists, and supervisor profiles.</p>
                    </div>

                    <button
                      onClick={() => setShowAddUserForm(!showAddUserForm)}
                      className="py-2 px-4 bg-[#16a085] hover:bg-[#12806a] text-white rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all"
                    >
                      <UserPlus className="w-4 h-4" /> {showAddUserForm ? "Hide Form" : "Create Account"}
                    </button>
                  </div>

                  {/* INLINE USER ACCOUNT CREATION FORM AREA */}
                  {showAddUserForm && (
                    <form onSubmit={handleCreateNewUser} className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4 animate-fade-in text-left">
                      <h3 className="text-xs font-extrabold text-slate-700 uppercase tracking-wider border-b border-slate-100 pb-2">
                        Create New User Account
                      </h3>

                      {newUserError && (
                        <div className="p-3 bg-rose-50 text-rose-600 border border-rose-100 text-xs rounded-xl font-semibold">
                          {newUserError}
                        </div>
                      )}

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="flex flex-col gap-1.5">
                          <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Full Name *</label>
                          <input
                            type="text"
                            required
                            placeholder="Enter Name"
                            value={newUserName}
                            onChange={(e) => setNewUserName(e.target.value)}
                            className="bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs text-slate-800 focus:outline-none focus:border-[#16a085]"
                          />
                        </div>

                        <div className="flex flex-col gap-1.5">
                          <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Official Email *</label>
                          <input
                            type="email"
                            required
                            placeholder="officer@cybercell.tn.gov"
                            value={newUserEmail}
                            onChange={(e) => setNewUserEmail(e.target.value)}
                            className="bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs text-slate-800 focus:outline-none focus:border-[#16a085] font-mono"
                          />
                        </div>

                        <div className="flex flex-col gap-1.5">
                          <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Tamil Nadu District *</label>
                          <select
                            value={newUserDistrict}
                            onChange={(e) => setNewUserDistrict(e.target.value)}
                            className="bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs font-bold text-slate-800 focus:outline-none focus:border-[#16a085] h-9"
                          >
                            {TAMILNADU_DISTRICTS.map((d) => (
                              <option key={d} value={d}>{d}</option>
                            ))}
                          </select>
                        </div>

                        <div className="flex flex-col gap-1.5">
                          <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Contact Phone *</label>
                          <input
                            type="tel"
                            required
                            placeholder="10-digit smartphone number"
                            value={newUserPhone}
                            onChange={(e) => setNewUserPhone(e.target.value)}
                            className="bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs text-slate-800 focus:outline-none focus:border-[#16a085]"
                          />
                        </div>

                        <div className="flex flex-col gap-1.5 md:col-span-2">
                          <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Jurisdiction Role Type</label>
                          <select
                            value={newUserRole}
                            onChange={(e) => setNewUserRole(e.target.value as any)}
                            className="bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs font-bold text-slate-800 focus:outline-none focus:border-[#16a085] h-9"
                          >
                            <option value="officer">Investigating Officer (Social Media Archival)</option>
                            <option value="admin">Supervisor Administrator (Trail Auditing)</option>
                            <option value="analyst">Forensic Analyst (Data Preservation)</option>
                            <option value="inspector">Inspector of Police (Inquest/FIR Coordination)</option>
                            <option value="advocate">Legal Counsel (Prosecution/Trial Advisor)</option>
                          </select>
                        </div>
                      </div>

                      <div className="flex justify-end gap-2.5 pt-2 border-t border-slate-100">
                        <button
                          type="button"
                          onClick={() => setShowAddUserForm(false)}
                          className="py-2 px-4 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl text-xs font-bold transition-all"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="py-2 px-5 bg-[#16a085] hover:bg-[#12806a] text-white rounded-xl text-xs font-bold transition-all"
                        >
                          Establish Operator Roll
                        </button>
                      </div>
                    </form>
                  )}

                  <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs text-left">
                    <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
                      <span className="text-xs font-extrabold text-slate-700 uppercase tracking-widest block font-sans">Active User Accounts</span>
                      <span className="text-[11px] bg-slate-100 text-slate-600 font-bold px-3 py-1 rounded-lg font-mono">
                        {registeredUsers.length} users
                      </span>
                    </div>

                    <div className="divide-y divide-slate-100">
                      {registeredUsers.map((user) => {
                        // Find archived tasks owned by this specific user account
                        const usersCases = records.filter(r => r.officerName.toLowerCase() === user.fullName.toLowerCase() || r.officerId === user.id);

                        return (
                          <div key={user.id} className="p-5 hover:bg-slate-50/40 transition-colors flex flex-col gap-4 text-left">
                            <div className="flex items-center justify-between flex-wrap gap-4">
                              <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-[#16a085]/10 text-[#16a085] rounded-xl flex items-center justify-center font-bold text-sm tracking-widest shrink-0">
                                  {user.fullName.substring(0, 2).toUpperCase().replace(/[^A-Z]/g, 'O')}
                                </div>
                                <div className="text-left">
                                  <h4 className="text-sm font-bold text-slate-800">{user.fullName}</h4>
                                  <p className="text-[11px] text-slate-400 mt-0.5 font-medium font-mono">
                                    Badge: {user.badgeNumber} • Email: {user.email} • Phone: +91 {user.phoneNumber}
                                  </p>
                                </div>
                              </div>

                              <div className="flex items-center gap-2">
                                <span className={`text-[9.5px] font-bold uppercase tracking-wider py-1 px-2.5 rounded-lg border ${
                                  user.role === 'admin' ? 'bg-indigo-50 text-indigo-700 border-indigo-100' :
                                  user.role === 'analyst' ? 'bg-rose-50 text-rose-700 border-rose-100' :
                                  user.role === 'inspector' ? 'bg-amber-50 text-amber-700 border-amber-200' :
                                  user.role === 'advocate' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' :
                                  'bg-sky-50 text-[#16a085] border-[#16a085]/20'
                                }`}>
                                  {user.role === 'admin' ? 'Supervisor Admin' : 
                                   user.role === 'analyst' ? 'Forensic Analyst' :
                                   user.role === 'inspector' ? 'Inspector of Police' :
                                   user.role === 'advocate' ? 'Legal Counsel' :
                                   'Investigating Officer'}
                                </span>
                                
                                <span className="text-xs font-semibold text-slate-500 bg-slate-50 border border-slate-250 py-1 px-2.5 rounded-lg flex items-center gap-1 shrink-0">
                                  📍 {user.district}
                                </span>
                                <div className="flex items-center gap-2 bg-slate-100 border border-slate-200 py-1 px-3 rounded-lg shrink-0">
                                </div>

                                {currentUser?.role === 'admin' && (
                                  confirmDeleteUserId === user.id ? (
                                    <div className="flex items-center gap-1 bg-rose-100 border border-rose-200 p-1.5 rounded-lg">
                                      <span className="text-[10px] font-bold text-rose-800 font-sans px-1 leading-none">Delete user?</span>
                                      <button
                                        onClick={() => handleDeleteUser(user.id)}
                                        className="bg-rose-600 hover:bg-rose-700 text-white rounded text-[10px] px-2 py-1 font-extrabold cursor-pointer transition-all border-0 shadow-sm"
                                      >
                                        Yes
                                      </button>
                                      <button
                                        onClick={() => setConfirmDeleteUserId(null)}
                                        className="bg-white hover:bg-slate-100 text-rose-700 rounded text-[10px] px-2 py-1 font-extrabold cursor-pointer transition-all border border-rose-200"
                                      >
                                        Cancel
                                      </button>
                                    </div>
                                  ) : (
                                    <button
                                      onClick={() => setConfirmDeleteUserId(user.id)}
                                      className="p-1 px-2.5 bg-rose-100 hover:bg-rose-200 text-rose-700 rounded-lg text-[10px] font-extrabold uppercase tracking-wide cursor-pointer transition-all flex items-center gap-1.5"
                                      title="Permanently remove user"
                                    >
                                      <Trash2 className="w-3 h-3 text-rose-600" /> Remove
                                    </button>
                                  )
                                )}
                              </div>
                            </div>

                            {/* ASSIGNED ARCHIVED RECORDS PREVIEW */}
                            <div className="bg-slate-50/60 border border-slate-150 rounded-xl p-3.5 mt-1 text-left space-y-2">
                              <div className="flex items-center justify-between text-[11px] font-sans border-b border-slate-200/60 pb-1.5">
                                <span className="font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
                                  <Archive className="w-3.5 h-3.5 text-[#16a085]" /> Assigned Case Load
                                </span>
                                <span className="font-extrabold text-[#16a085] font-mono bg-[#16a085]/10 py-0.5 px-2 rounded-full">
                                  {usersCases.length} case files
                                </span>
                              </div>

                              {usersCases.length > 0 ? (
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[160px] overflow-y-auto pr-1">
                                  {usersCases.map((rec) => (
                                    <div 
                                      key={rec.id} 
                                      className="bg-white border border-slate-200 rounded-lg p-2 flex items-center justify-between hover:border-[#16a085] transition-all cursor-pointer"
                                      onClick={() => {
                                        setFocusedRecordId(rec.id);
                                        setActiveTab('record-detail');
                                      }}
                                    >
                                      <div className="min-w-0 text-left">
                                        <div className="flex items-center gap-1.5">
                                          <span className="text-[10.5px] font-extrabold text-slate-800 font-mono">{rec.id}</span>
                                          <span className="text-[9.5px] bg-slate-100 text-slate-600 px-1 rounded-sm uppercase font-mono">{rec.platform}</span>
                                        </div>
                                        <div className="text-[10px] text-slate-400 truncate mt-0.5">{rec.url}</div>
                                      </div>
                                      <Eye className="w-3.5 h-3.5 text-slate-400 hover:text-[#16a085] shrink-0" />
                                    </div>
                                  ))}
                                </div>
                              ) : (
                                <p className="text-[11px] text-slate-400 italic text-center py-2 font-sans">
                                  No active evidence archives created by this officer account.
                                </p>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* ═══ TAB 6: FORENSIC REPORTS & LEGAL CERTIFICATIONS ═══ */}
              {activeTab === 'reports' && (
                <div className="space-y-6 text-left max-w-5xl mx-auto">
                  <div className="flex justify-between items-start flex-wrap gap-4">
                    <div>
                      <h1 className="text-2xl font-bold tracking-tight text-slate-800 font-sans">Forensic Analytics &amp; Legal Certificates</h1>
                      <p className="text-xs text-slate-400 mt-1">
                        Generate official trial certificates under Section 63 of BSA, 2023 / Section 65B of Indian Evidence Act, and export case metrics.
                      </p>
                    </div>
                    
                    <button
                      onClick={handleDownloadCSV}
                      className="py-2 px-4 bg-[#16a085] hover:bg-[#0f8a73] text-white rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
                    >
                      <Download className="w-3.5 h-3.5" /> Download Full CSV Ledger
                    </button>
                  </div>

                  {/* Section 1: Statewide Stats Review */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                    {/* Platform Count barchart */}
                    <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3.5 md:col-span-2">
                      <h3 className="text-xs font-bold text-slate-705 uppercase tracking-wider">Social Platform Distribution Breakdown</h3>
                      <div className="space-y-3">
                        {['Instagram', 'Telegram', 'Facebook', 'YouTube', 'X (Twitter)', 'Website'].map((plat) => {
                          const platCount = records.filter(r => r.platform === plat).length;
                          const pct = records.length > 0 ? (platCount / records.length) * 100 : 0;
                          return (
                            <div key={plat} className="space-y-1">
                              <div className="flex justify-between text-xs font-semibold text-slate-700">
                                <span className="font-sans">{plat}</span>
                                <span className="font-mono text-[11px] text-slate-400">{platCount} cases ({pct.toFixed(0)}%)</span>
                              </div>
                              <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden flex">
                                <div 
                                  className={`h-full rounded-full transition-all ${
                                    plat === 'Instagram' ? 'bg-pink-500' :
                                    plat === 'Telegram' ? 'bg-sky-400' :
                                    plat === 'Facebook' ? 'bg-blue-600' :
                                    plat === 'YouTube' ? 'bg-red-650' :
                                    plat === 'X (Twitter)' ? 'bg-slate-900' :
                                    'bg-indigo-500'
                                  }`}
                                  style={{ width: `${Math.max(pct, 2)}%` }}
                                />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* District-level case volume cards */}
                    <div className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col justify-between">
                      <div>
                        <h3 className="text-xs font-bold text-slate-705 uppercase tracking-wider mb-2.5">State Division Incident Volume</h3>
                        <div className="space-y-2 max-h-[160px] overflow-y-auto pr-1">
                          {['Chennai', 'Coimbatore', 'Madurai', 'Trichy', 'Salem', 'Tirunelveli', 'Vellore', 'Erode', 'Thanjavur'].map((dist) => {
                            const count = records.filter(r => r.district === dist).length;
                            return (
                              <div key={dist} className="flex justify-between items-center text-xs border-b border-slate-100 pb-1.5 last:border-0 last:pb-0">
                                <span className="text-slate-600 font-sans font-medium">📍 {dist} Cyber Cell</span>
                                <span className="font-mono font-bold bg-[#16a085]/10 text-[#16a085] px-2 py-0.5 rounded-full text-[10px]">{count} cases</span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Section 2: Integrity Certification Document Creator */}
                  <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-3.5 flex-wrap gap-2">
                      <div className="text-left">
                        <h3 className="text-sm font-extrabold text-slate-800 font-sans">Legal Certification Node (Section 63 BSA / 65B Evidence Act)</h3>
                        <p className="text-[11px] text-slate-400 mt-0.5">Select a case file below to render a formal electronic integrity certificate for prosecution presentation.</p>
                      </div>

                      {/* Dropdown Selector */}
                      <select
                        value={selectedReportRecordId}
                        onChange={(e) => setSelectedReportRecordId(e.target.value)}
                        className="py-1.5 px-3 bg-slate-50 border border-slate-250 hover:bg-slate-100 hover:border-slate-300 rounded-xl text-xs font-bold text-slate-700 transition-all cursor-pointer focus:outline-hidden"
                      >
                        <option value="">-- Choose Case File --</option>
                        {records.map((rec) => (
                          <option key={rec.id} value={rec.id}>
                            {rec.id} ({rec.platform} - {rec.username})
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Main certificate frame preview */}
                    {(() => {
                      const selRec = records.find(r => r.id === selectedReportRecordId) || records[0];
                      if (!selRec) {
                        return (
                          <div className="py-10 text-center text-slate-400 italic text-xs">
                            No cases in evidentiary ledger database to certify. Add a case in New Archive first.
                          </div>
                        );
                      }

                      const isSigned = coSignedCases.includes(selRec.id);

                      return (
                        <div className="space-y-4">
                          {/* Certificate Document Visual Panel */}
                          <div className="p-8 border-4 border-double border-slate-305 bg-amber-50/15 rounded-xl font-serif text-slate-800 space-y-5 shadow-xs relative overflow-hidden text-left max-w-3xl mx-auto border-amber-200/80">
                            
                            {/* Watermark Stamps */}
                            {isSigned ? (
                              <div className="absolute top-[40%] right-[10%] rotate-12 border-4 border-emerald-500/30 text-emerald-500/30 font-mono text-center font-black p-4 rounded-xl text-xs leading-none select-none tracking-widest pointer-events-none uppercase">
                                🔒 DIGITAL CO-SIGN APPROVED<br />
                                <span className="text-[9px] block mt-1">TAMIL NADU POLICE NODE • {selRec.id}</span>
                              </div>
                            ) : (
                              <div className="absolute top-[40%] right-[10%] rotate-12 border-4 border-amber-500/20 text-amber-500/20 font-mono text-center font-black p-4 rounded-xl text-xs leading-none select-none tracking-widest pointer-events-none uppercase">
                                ⚠️ PENDING SIGN OFF<br />
                                <span className="text-[9px] block mt-1">BSA / EVIDENCE CERTIFICATE</span>
                              </div>
                            )}

                            {/* Seal Header */}
                            <div className="text-center space-y-1">
                              <span className="text-[13px] font-bold uppercase tracking-widest block font-sans text-slate-500">TAMIL NADU STATE CYBER CELL</span>
                              <h2 className="text-xl font-bold font-serif leading-tight text-slate-800">CERTIFICATE OF ELECTRONIC EVIDENCE INTEGRITY</h2>
                              <span className="text-[10px] font-sans font-bold text-slate-400 block tracking-wide uppercase">
                                Under Section 63 of Bharatiya Sakshya Adhiniyam, 2023 / Section 65B Indian Evidence Act, 1872
                              </span>
                            </div>

                            <div className="border-t border-slate-300 my-2" />

                            {/* Legal Statement Text */}
                            <div className="text-xs leading-relaxed font-serif space-y-3 font-medium text-slate-705">
                              <p>
                                This certificate is issued in compliance with the prosecution protocols of the Republic of India, verifying that the electronic social media evidence archived under forensic handle <strong className="font-sans font-extrabold bg-slate-100 px-1 rounded text-slate-800">{selRec.id}</strong> has been extracted, compiled, and cryptographically locked in a sterile environment.
                              </p>

                              <p>
                                I hereby affirm that during the harvest cycle of target resource <span className="underline font-sans text-[#16a085] font-semibold break-all">{selRec.url}</span>, the underlying electronic recording devices and archival database system operated continuously, without any processing error, interception, or mechanical disruption.
                              </p>
                            </div>

                            {/* Cryptographic Footprints table */}
                            <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-[10px] font-mono space-y-1.5">
                              <div className="font-sans font-bold text-[9px] uppercase tracking-wider text-slate-400 mb-1">Evidentiary Cryptographic Hash Digest</div>
                              <div className="flex justify-between flex-wrap gap-1">
                                <span className="text-slate-500 font-bold uppercase">FIR REFERENCE:</span>
                                <span className="text-slate-800 font-bold select-all font-sans">{selRec.firNumber || 'NOT FILED'}</span>
                              </div>
                              <div className="flex justify-between flex-wrap gap-1 border-t border-slate-100 pt-1.5 mt-1">
                                <span className="text-slate-500 font-bold uppercase">TARGET SOCIAL INSTANCE:</span>
                                <span className="text-[#16a085] font-black">{selRec.platform} | {selRec.username}</span>
                              </div>
                              <div className="flex justify-between flex-wrap gap-1 border-t border-slate-100 pt-1.5 mt-1">
                                <span className="text-slate-500 font-bold uppercase">SCREENSHOT SHA-256:</span>
                                <span className="text-slate-700 truncate max-w-[320px] select-all font-bold">{selRec.screenshotHash}</span>
                              </div>
                              <div className="flex justify-between flex-wrap gap-1 border-t border-slate-100 pt-1.5 mt-1">
                                <span className="text-slate-500 font-bold uppercase">RAW DATA SHA-256:</span>
                                <span className="text-slate-700 truncate max-w-[320px] select-all font-bold">{selRec.htmlHash || selRec.checksum}</span>
                              </div>
                            </div>

                            {/* Sign-off info and date stamp */}
                            <div className="grid grid-cols-2 gap-4 text-xs pt-4 font-sans font-semibold">
                              <div className="space-y-1">
                                <span className="block text-slate-400 uppercase text-[9px] font-bold">DATE OF EXTRACTION</span>
                                <span className="text-slate-700 font-bold font-mono">{selRec.archiveDate} IST</span>
                                <span className="block text-slate-400 uppercase text-[9px] font-bold pt-2">DISTRICT JURISDICTION</span>
                                <span className="text-slate-700 font-bold font-mono">📍 {selRec.district} Cyber Unit</span>
                              </div>

                              <div className="text-right flex flex-col justify-end items-end space-y-1">
                                <span className="block text-slate-400 uppercase text-[9px] font-bold text-right text-slate-400">INVESTIGATING OFFICER</span>
                                <span className="text-slate-800 font-extrabold font-serif underline decoration-double decoration-slate-300 font-sans">
                                  {isSigned ? `${currentUser?.fullName || 'Investigating Officer'}` : 'AUTHORIZATION REQUIRED'}
                                </span>
                                <span className="text-[10px] text-slate-500 font-mono italic block pt-1">
                                  {isSigned ? `Badge: ${currentUser?.badgeNumber || 'TNP-8472'}` : 'Status: NOT SEALED'}
                                </span>
                              </div>
                            </div>

                          </div>

                          {/* Action Button Controls */}
                          <div className="flex gap-3 justify-center">
                            {!isSigned ? (
                              <button
                                onClick={() => {
                                  setCoSignedCases([...coSignedCases, selRec.id]);
                                  writeAuditLog(currentUser?.email || 'officer', 'CERTIFICATE_SIGNED', `Electronically co-signed / generated BSA certificate for case ${selRec.id}`);
                                }}
                                className="py-2 px-5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-md shadow-emerald-600/15 transition-all text-sm shrink-0 font-sans"
                              >
                                ✍️ Co-Sign &amp; Certify Record
                              </button>
                            ) : (
                              <button
                                onClick={() => {
                                  window.print();
                                }}
                                className="py-2 px-5 bg-[#16a085] hover:bg-[#0f8a73] text-white rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-md shadow-[#16a085]/15 transition-all text-sm shrink-0 font-sans"
                              >
                                🖨️ Print Form 63 Certificate
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })()}
                  </div>
                </div>
              )}

            </div>
          </main>

        </div>
      )}

    </div>
  );
}
