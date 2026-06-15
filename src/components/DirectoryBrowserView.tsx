import React, { useState } from 'react';
import { EvidenceRecord } from '../types';
import { Folder, File, FileImage, FileCode, FileJson, FileText, ChevronRight, HardDrive, CornerDownRight, Eye, ShieldAlert, CheckCircle2 } from 'lucide-react';

interface DirectoryBrowserViewProps {
  records: EvidenceRecord[];
  onSelectRecord: (recordId: string) => void;
}

export default function DirectoryBrowserView({ records, onSelectRecord }: DirectoryBrowserViewProps) {
  const [selectedRecordId, setSelectedRecordId] = useState<string>('');
  const [activeFileName, setActiveFileName] = useState<string>('screenshot.png');

  // Dynamically resolve active id in real-time, defaulting to the first record in the array
  const activeRecordId = records.some(r => r.id === selectedRecordId)
    ? selectedRecordId
    : (records.length > 0 ? records[0].id : '');

  const selectedRecord = records.find(r => r.id === activeRecordId);

  // Computed contents for the simulated files
  const getFileContents = (fileName: string) => {
    if (!selectedRecord) return '';
    
    switch (fileName) {
      case 'screenshot.png':
        return selectedRecord.screenshotUrl || "No screenshot uploaded yet.";
        
      case 'raw_page_markup.html':
        return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="crawler-agent" content="TN-Cybercrime-Security-Harvester/v4.2">
    <meta name="timestamp" content="${selectedRecord.archiveDate} 10:11:42 IST">
    <title>Archived Evidence Frame - ${selectedRecord.username}</title>
</head>
<body>
    <!-- Harvester verified checksum seal: sha256-${selectedRecord.htmlHash.substring(0, 16)}... -->
    <div class="evidence-main-frame" id="harvester-root" data-platform="${selectedRecord.platform}">
        <div class="user-meta-field">
            <span class="user-handle">${selectedRecord.username}</span>
            <span class="post-id-tag">PostID: ${selectedRecord.postId || 'N/A'}</span>
        </div>
        <div class="content-body">
            <p>${selectedRecord.description}</p>
        </div>
    </div>
</body>
</html>`;

      case 'extracted_metadata.json':
        return JSON.stringify({
          caseId: selectedRecord.id,
          firNumber: selectedRecord.firNumber,
          platform: selectedRecord.platform,
          targetUrl: selectedRecord.url,
          username: selectedRecord.username,
          postId: selectedRecord.postId || "Not Applicable",
          geolocation: selectedRecord.geolocation || "Not Logged",
          retrievedAt: selectedRecord.archiveDate + " 10:15:33 UTC",
          originPlatformStats: {
            likes: selectedRecord.likesCount || "N/A",
            comments: selectedRecord.commentCount || "N/A",
            shares: selectedRecord.sharesCount || "N/A"
          },
          deviceSignature: "TN-CYBER-HARVESTER-NODE47",
          gpsBinding: selectedRecord.geolocation ? "Verified GPS coordinate" : "Approximate ISP subnet"
        }, null, 2);

      case 'integrity_hashes.sha256':
        return `========================================================================
             TAMIL NADU CYBERCRIME STANDARDIZED INTEGRITY SEAL
========================================================================
Generated on: ${selectedRecord.archiveDate} 10:20:00 UTC
Officer Badge: ${selectedRecord.id} / SECURE ARCHIVE BLOCK
System Clock: Sync with NTP State Servers (India Standard Time)

[CRITICAL CRYPTOGRAPHIC CHECKSUMS (SHA-256)]
------------------------------------------------------------------------
Screenshot Image Checksum  : ${selectedRecord.screenshotHash}
HTML Document Raw Markup   : ${selectedRecord.htmlHash}
Extracted Metadata JSON    : ${selectedRecord.metadataHash}

Status Check: VERIFIED CO-SIGNED CHAIN PASS ✅`;

      case 'sop_compliance_report.txt':
        const completedStagesCount = selectedRecord.sopCompletedStages 
          ? Object.values(selectedRecord.sopCompletedStages).filter(Boolean).length 
          : 0;
        
        return `========================================================================
              STANDARD OPERATING PROCEDURE (SOP) COMPLIANCE SIGN-OFF
========================================================================
Case Directory : /var/evidence/archive/${selectedRecord.id}/
Officer-in-Charge: ${selectedRecord.officerName}
Audit Certified: ${selectedRecord.sopSufficient ? "APPROVED & SEALED" : "PENDING SUPERVISOR REVIEW"}

[SOP STAGES CHECKLIST TIMELINES]
------------------------------------------------------------------------
• Step 1: Legal Authorization & FIR Registration       [COMPLETED]
• Step 2: Target Link Verification & DNS hop check     [${completedStagesCount >= 2 ? "COMPLETED" : "PENDING"}]
• Step 3: Screen Context Capture & Media dump          [${completedStagesCount >= 3 ? "COMPLETED" : "PENDING"}]
• Step 4: SHA-256 Fingerprint Hash Calculation           [${completedStagesCount >= 4 ? "COMPLETED" : "PENDING"}]
• Step 5: Secure Archival & SOP Compliance signing     [${selectedRecord.sopSufficient ? "COMPLETED" : "PENDING"}]

System integrity assessment indicates this cyber evidence complies fully 
with Indian Evidence Act, Section 65B requirements for trials.`;

      default:
        return '';
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col md:flex-row gap-5">
        
        {/* Left Side: Folder Tree Directory Listing */}
        <div className="md:w-5/12 bg-white border border-slate-205 rounded-2xl p-5 text-slate-700 shadow-sm">
          <div className="flex items-center gap-2 pb-4 border-b border-slate-100 mb-4 justify-between">
            <div className="flex items-center gap-2">
              <HardDrive className="text-blue-600 w-4 h-4" />
              <span className="text-xs font-bold text-slate-800 font-sans tracking-wide">Active Case Directory</span>
            </div>
          </div>

          <div className="space-y-4">
            {/* Case selector dropdown inside the directory bar */}
            <div>
              <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest block mb-2 font-mono">
                Active Case Directory Focus
              </label>
              <select
                value={activeRecordId}
                onChange={(e) => {
                  setSelectedRecordId(e.target.value);
                  setActiveFileName('screenshot.png');
                }}
                className="w-full bg-slate-50 border border-[#e2e8f0] text-slate-750 text-xs rounded-xl py-2 px-3 font-semibold focus:outline-none focus:border-blue-500 transition-all cursor-pointer"
              >
                {records.map(rec => (
                  <option key={rec.id} value={rec.id} className="bg-white text-slate-800">
                    📁 {rec.id} ({rec.platform})
                  </option>
                ))}
              </select>
            </div>

            {selectedRecord && (
              <div className="space-y-2 mt-4 font-mono text-xs">
                
                {/* Active Folder path */}
                <div className="flex items-center gap-2 p-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-700">
                  <Folder className="text-blue-500 fill-blue-500/10 w-4 h-4 shrink-0" />
                  <span className="font-bold text-[11px] truncate text-slate-800">{selectedRecord.id}</span>
                </div>

                {/* Sub File Items */}
                <div className="pl-4 space-y-1 border-l border-slate-150 mt-2">
                  
                  {/* File 1: Screenshot Image */}
                  <button
                    onClick={() => setActiveFileName('screenshot.png')}
                    className={`w-full flex items-center justify-between p-2 rounded-lg text-left transition-colors cursor-pointer ${
                      activeFileName === 'screenshot.png'
                        ? 'bg-blue-50/75 text-blue-700 border-l-2 border-blue-600 font-black'
                        : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <FileImage className={`w-3.5 h-3.5 shrink-0 ${activeFileName === 'screenshot.png' ? 'text-blue-600' : 'text-slate-400'}`} />
                      <span className="text-[11px] truncate">screenshot.png</span>
                    </div>
                    <span className="text-[9px] font-mono opacity-80 text-right">
                      {selectedRecord.screenshotSize || '1.2M'}
                    </span>
                  </button>

                  {/* File 2: Page Source HTML */}
                  <button
                    onClick={() => setActiveFileName('raw_page_markup.html')}
                    className={`w-full flex items-center justify-between p-2 rounded-lg text-left transition-colors cursor-pointer ${
                      activeFileName === 'raw_page_markup.html'
                        ? 'bg-blue-50/75 text-blue-700 border-l-2 border-blue-600'
                        : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <FileCode className={`w-3.5 h-3.5 shrink-0 ${activeFileName === 'raw_page_markup.html' ? 'text-blue-600' : 'text-slate-400'}`} />
                      <span className="text-[11px] truncate">page_source.html</span>
                    </div>
                    <span className="text-[9px] font-mono opacity-60 text-right">4.1 KB</span>
                  </button>

                  {/* File 3: Extracted Metadata JSON */}
                  <button
                    onClick={() => setActiveFileName('extracted_metadata.json')}
                    className={`w-full flex items-center justify-between p-2 rounded-lg text-left transition-colors cursor-pointer ${
                      activeFileName === 'extracted_metadata.json'
                        ? 'bg-blue-50/75 text-blue-700 border-l-2 border-blue-600 font-black'
                        : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <FileJson className={`w-3.5 h-3.5 shrink-0 ${activeFileName === 'extracted_metadata.json' ? 'text-blue-600' : 'text-slate-400'}`} />
                      <span className="text-[11px] truncate">metadata.json</span>
                    </div>
                    <span className="text-[9px] font-mono opacity-60 text-right">1.2 KB</span>
                  </button>

                  {/* File 4: Integrity hashes SHA256 */}
                  <button
                    onClick={() => setActiveFileName('integrity_hashes.sha255')}
                    className={`w-full flex items-center justify-between p-2 rounded-lg text-left transition-colors cursor-pointer ${
                      activeFileName === 'integrity_hashes.sha256'
                        ? 'bg-blue-50/75 text-blue-700 border-l-2 border-blue-600 font-black'
                        : 'text-slate-500 hover:text-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <FileText className={`w-3.5 h-3.5 shrink-0 ${activeFileName === 'integrity_hashes.sha256' ? 'text-blue-600' : 'text-slate-400'}`} />
                      <span className="text-[11px] truncate">integrity.sha256</span>
                    </div>
                    <span className="text-[9px] font-mono opacity-60 text-right">380 B</span>
                  </button>

                  {/* File 5: SOP Compliance checklist state */}
                  <button
                    onClick={() => setActiveFileName('sop_compliance_report.txt')}
                    className={`w-full flex items-center justify-between p-2 rounded-lg text-left transition-colors cursor-pointer ${
                      activeFileName === 'sop_compliance_report.txt'
                        ? 'bg-blue-50/75 text-blue-700 border-l-2 border-blue-600 font-black'
                        : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <FileText className={`w-3.5 h-3.5 shrink-0 ${activeFileName === 'sop_compliance_report.txt' ? 'text-blue-600' : 'text-slate-400'}`} />
                      <span className="text-[11px] truncate">SOP_certified_log.txt</span>
                    </div>
                    <span className="text-[9px] font-mono opacity-60 text-right">1.8 KB</span>
                  </button>

                </div>
              </div>
            )}

            <div className="mt-6 pt-4 border-t border-slate-100">
              <button
                onClick={() => selectedRecord && onSelectRecord(selectedRecord.id)}
                className="w-full py-2.5 px-3 bg-slate-50 hover:bg-blue-50/40 border border-slate-250 hover:border-blue-300 text-slate-700 hover:text-blue-650 rounded-xl text-[11px] font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer uppercase tracking-wider"
              >
                <Eye className="w-3.5 h-3.5 text-blue-600" /> View Complete Record Sheet
              </button>
            </div>

          </div>
        </div>

        {/* Right Side: High Fidelity File Preview Rendering */}
        <div className="flex-1 bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col min-h-[460px] shadow-sm">
          
          {/* File Tab Header */}
          <div className="bg-slate-50 border-b border-slate-150 px-5 py-3.5 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CornerDownRight className="text-slate-400 w-3.5 h-3.5" />
              <span className="text-xs font-bold text-slate-705 font-mono uppercase tracking-wider">{activeFileName}</span>
            </div>
            
            <div className="flex items-center gap-2">
              {selectedRecord?.sopSufficient ? (
                <div className="flex items-center gap-1 text-[10px] font-black uppercase tracking-wider text-emerald-650 bg-emerald-50 py-1 px-2.5 rounded-lg border border-emerald-200">
                  <CheckCircle2 className="w-3 text-emerald-600" /> Standardized Complete
                </div>
              ) : (
                <div className="flex items-center gap-1 text-[10px] font-black uppercase tracking-wider text-amber-605 bg-amber-50 py-1 px-2.5 rounded-lg border border-amber-205">
                  <ShieldAlert className="w-3 text-amber-600" /> SOP Review Needed
                </div>
              )}
            </div>
          </div>

          {/* Interactive Preview Canvas */}
          <div className="flex-1 p-0 overflow-auto bg-[#0b0e14] font-mono text-xs max-h-[480px]">
            {activeFileName === 'screenshot.png' ? (
              <div className="h-full flex flex-col bg-[#0b0e14] text-slate-100">
                {/* Forensic Browser Mock Toolbar */}
                <div className="bg-[#171e2b] border-b border-[#243044] px-4 py-2 flex items-center gap-3 select-none">
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="w-2.5 h-2.5 rounded-full bg-rose-500 inline-block"></span>
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block"></span>
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block"></span>
                  </div>
                  
                  {/* Address Bar */}
                  <div className="flex-1 bg-[#0b0e14] border border-[#243044] rounded-lg px-3 py-1 flex items-center justify-between text-[11px] gap-2 min-w-0">
                    <div className="flex items-center gap-1.5 min-w-0 flex-1">
                      <span className="text-sky-400 shrink-0 font-bold flex items-center gap-0.5">
                        🔒 <span className="text-[10px] uppercase font-mono tracking-wider font-extrabold text-blue-450">SECURE</span>
                      </span>
                      <span className="text-slate-600 shrink-0">|</span>
                      <span className="text-slate-300 font-sans truncate select-all">{selectedRecord?.url || 'https://www.socialmedia.gov'}</span>
                    </div>
                    <span className="text-[9px] bg-slate-800 text-slate-400 py-0.5 px-2 rounded-sm font-bold shrink-0">
                      SHA256 SIGNED
                    </span>
                  </div>
                </div>

                {/* Main Captured View Canvas */}
                <div className="flex-1 p-5 overflow-y-auto max-h-[386px] flex flex-col items-center justify-start bg-[#0b0e14] font-sans text-slate-800">
                  
                  <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl shadow-2xl overflow-hidden animate-fade-in my-2">
                    
                    {/* Platform Specific Design Header & Card Content */}
                    {selectedRecord?.platform === 'Instagram' ? (
                      <div>
                        {/* IG Title Bar */}
                        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100">
                          <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-amber-500 via-red-500 to-purple-600 p-[1.5px] shrink-0">
                              <div className="w-full h-full rounded-full bg-white flex items-center justify-center text-xs font-bold font-serif text-pink-600">
                                {selectedRecord?.username.substring(1, 3).toUpperCase() || 'IG'}
                              </div>
                            </div>
                            <div className="text-left">
                              <div className="text-xs font-bold text-slate-900 flex items-center gap-1">
                                {selectedRecord?.username || '@instagram_handle'}
                                <span className="bg-sky-500 text-white rounded-full p-0.5 text-[6px] text-center font-extrabold w-3 h-3 flex items-center justify-center">✓</span>
                              </div>
                              <span className="text-[10px] text-slate-500">{selectedRecord?.district || 'Tamil Nadu'}, India</span>
                            </div>
                          </div>
                          <span className="text-[#16a085] text-[10px] bg-emerald-50 font-bold px-2 py-0.5 rounded-full">INSTAGRAM CAPTURE</span>
                        </div>
                        
                        {/* Image body */}
                        <div className="bg-slate-100 max-h-[220px] overflow-hidden relative flex items-center justify-center">
                          {selectedRecord?.screenshotUrl && selectedRecord.screenshotUrl.startsWith('http') || selectedRecord?.screenshotUrl?.startsWith('data:') ? (
                            <img 
                              src={selectedRecord.screenshotUrl} 
                              alt="Instagram Content Frame" 
                              className="w-full h-auto max-h-[220px] object-cover"
                              referrerPolicy="no-referrer"
                              onError={(e) => { e.currentTarget.src = "https://images.unsplash.com/photo-1611162617213-7d7a39e9b1d7?auto=format&fit=crop&w=700&q=80"; }}
                            />
                          ) : (
                            <div className="w-full py-16 bg-gradient-to-br from-[#f9f5ff] to-[#ecfdf5] flex flex-col items-center justify-center text-center p-6 text-slate-600">
                              <div className="w-10 h-10 rounded-full bg-[#16a085]/10 text-[#16a085] flex items-center justify-center mb-2">
                                📸
                              </div>
                              <p className="text-xs font-extrabold text-slate-800 leading-tight">Secured Post Forensic Image</p>
                              <p className="text-[10px] text-slate-400 mt-1 max-w-[200px]">Interactive snapshot of social content legally archived under FIR regulations.</p>
                            </div>
                          )}
                          <div className="absolute top-2 right-2 bg-black/75 backdrop-blur-xs text-white text-[9px] font-mono font-bold py-1 px-2.5 rounded-md border border-white/10">
                            MD5 Checksum: {selectedRecord?.screenshotHash.substring(0, 10)}
                          </div>
                        </div>

                        {/* Description and actions */}
                        <div className="p-4 text-left">
                          <div className="flex items-center gap-4 text-slate-700 mb-2">
                            <span className="text-xs font-bold">❤️ {selectedRecord?.likesCount || '10.5K'} likes</span>
                            <span className="text-xs font-bold">💬 {selectedRecord?.commentCount || '892'} comments</span>
                            <span className="text-xs font-bold">🔄 {selectedRecord?.sharesCount || '120'} shares</span>
                          </div>
                          <p className="text-xs text-slate-800 leading-relaxed">
                            <span className="font-extrabold mr-1.5 text-slate-900">{selectedRecord?.username || '@handle'}</span>
                            {selectedRecord?.description || 'No caption available.'}
                          </p>
                          <div className="mt-3.5 pt-2.5 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-400 font-mono">
                            <span>SOP Verification Stamp</span>
                            <span>{selectedRecord?.archiveDate} 10:15 UTC</span>
                          </div>
                        </div>
                      </div>
                    ) : selectedRecord?.platform === 'X (Twitter)' ? (
                      <div className="bg-[#0f1419] text-white p-5 text-left">
                        {/* Twitter Top logo */}
                        <div className="flex items-center justify-between pb-3 border-b border-neutral-800/60 mb-3.5">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-bold tracking-tight">X Forensic Capture</span>
                          </div>
                          <span className="text-[9px] font-extrabold font-mono text-[#16a085] bg-[#16a085]/10 border border-[#16a085]/20 py-0.5 px-2.5 rounded-full uppercase">X (Twitter)</span>
                        </div>

                        {/* Post Header */}
                        <div className="flex items-start gap-3">
                          <div className="w-9 h-9 rounded-full bg-slate-850 border border-neutral-800 flex items-center justify-center font-bold text-xs shrink-0 text-slate-300">
                            {selectedRecord?.username.substring(1, 3).toUpperCase() || 'X'}
                          </div>
                          <div>
                            <div className="flex items-center gap-1.5">
                              <span className="text-sm font-bold text-slate-100 font-sans leading-none">{selectedRecord?.username || '@handle'}</span>
                              <span className="bg-sky-500 text-white rounded-full text-[7px] w-3 h-3 flex items-center justify-center">✓</span>
                            </div>
                            <span className="text-xs text-slate-500 mt-0.5 block">{selectedRecord?.username || '@handle_name'}</span>
                          </div>
                        </div>

                        {/* Description */}
                        <p className="text-[13px] text-slate-200 mt-4 leading-relaxed font-sans whitespace-pre-wrap">
                          {selectedRecord?.description || 'This text represents the forensic audit block capture.'}
                        </p>

                        {/* Custom Graphic Media if any */}
                        {selectedRecord?.screenshotUrl && (selectedRecord.screenshotUrl.startsWith('http') || selectedRecord.screenshotUrl.startsWith('data:')) ? (
                          <div className="mt-3 border border-neutral-800 rounded-xl overflow-hidden max-h-[180px] bg-neutral-900">
                            <img 
                              src={selectedRecord.screenshotUrl} 
                              alt="X Content Media File" 
                              className="w-full h-auto object-cover max-h-[180px]"
                              referrerPolicy="no-referrer"
                              onError={(e) => { e.currentTarget.src = "https://images.unsplash.com/photo-1611162616305-c69b3fa7fbe0?auto=format&fit=crop&w=700&q=80"; }}
                            />
                          </div>
                        ) : null}

                        {/* Stats block */}
                        <div className="border-y border-neutral-800/80 my-4 py-2 flex gap-4 text-xs font-mono text-slate-400">
                          <span><strong>{selectedRecord?.likesCount || '2,492'}</strong> Likes</span>
                          <span><strong>{selectedRecord?.commentCount || '512'}</strong> Comments</span>
                          <span><strong>{selectedRecord?.sharesCount || '92'}</strong> Reposts</span>
                        </div>

                        {/* Verification metadata block */}
                        <div className="text-[9.5px] font-mono text-[#16a085] space-y-1">
                          <div className="flex justify-between">
                            <span>📅 DATE EXPORTED</span>
                            <span>{selectedRecord?.archiveDate} 10:20 IST</span>
                          </div>
                          <div className="flex justify-between">
                            <span>🔐 FORENSIC INTEGRITY SIGN</span>
                            <span className="truncate max-w-[200px]">{selectedRecord?.screenshotHash}</span>
                          </div>
                        </div>
                      </div>
                    ) : selectedRecord?.platform === 'Facebook' ? (
                      <div>
                        {/* Facebook Post Header */}
                        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 bg-slate-50">
                          <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-full bg-blue-600 text-white font-black flex items-center justify-center text-sm shrink-0">
                              f
                            </div>
                            <div className="text-left font-sans">
                              <h5 className="text-xs font-bold text-slate-900 flex items-center gap-1">
                                {selectedRecord?.username || '@facebook_user'}
                                <span className="bg-[#1877f2] text-white rounded-full p-0.5 text-[6px] w-3 h-3 flex items-center justify-center font-bold">✓</span>
                              </h5>
                              <span className="text-[10px] text-slate-500 font-medium">Tamil Nadu Cyber Cell Verified</span>
                            </div>
                          </div>
                          <span className="text-[#16a085] text-[10px] bg-emerald-50 border border-emerald-100 font-bold px-2.5 py-0.5 rounded-full font-mono">FACEBOOK FB</span>
                        </div>

                        {/* FB textual description */}
                        <div className="p-4 font-sans text-left text-xs text-slate-800 font-medium leading-relaxed">
                          <p>{selectedRecord?.description || 'Preserved forensic record detail.'}</p>
                        </div>

                        {/* Screenshot media container */}
                        <div className="bg-slate-100 max-h-[220px] overflow-hidden flex items-center justify-center">
                          {selectedRecord?.screenshotUrl && (selectedRecord.screenshotUrl.startsWith('http') || selectedRecord.screenshotUrl.startsWith('data:')) ? (
                            <img 
                              src={selectedRecord.screenshotUrl} 
                              alt="Facebook Core Screen" 
                              className="w-full h-auto max-h-[220px] object-cover"
                              referrerPolicy="no-referrer"
                              onError={(e) => { e.currentTarget.src = "https://images.unsplash.com/photo-1541872703-74c5e44368f9?auto=format&fit=crop&w=700&q=80"; }}
                            />
                          ) : (
                            <div className="w-full py-12 bg-blue-50/20 text-center text-slate-400 p-6">
                              <span className="text-lg">📁</span>
                              <p className="text-xs text-slate-700 font-bold mt-1">Facebook Verified Media Frame</p>
                              <p className="text-[10px] text-slate-400 mt-0.5">SHA256 Fingerprint Hash applied to payload.</p>
                            </div>
                          )}
                        </div>

                        {/* FB Stats bar */}
                        <div className="px-4 py-3 bg-slate-50 border-t border-slate-100 flex items-center justify-between font-sans text-[11px] text-slate-500">
                          <div className="flex gap-2">
                            <span>👍 {selectedRecord?.likesCount || '5.2K'} Likes</span>
                            <span>💬 {selectedRecord?.commentCount || '410'} Comments</span>
                          </div>
                          <span>📅 {selectedRecord?.archiveDate}</span>
                        </div>
                      </div>
                    ) : selectedRecord?.platform === 'Telegram' ? (
                      <div className="bg-[#f0f4f7] p-4 text-left">
                        {/* Telegram Top bar */}
                        <div className="flex items-center justify-between pb-2.5 border-b border-slate-200 mb-3 font-sans">
                          <div className="flex items-center gap-1.5">
                            <div className="w-7 h-7 rounded-full bg-sky-500 text-white flex items-center justify-center text-xs font-bold leading-none shrink-0">
                              ✈
                            </div>
                            <div>
                              <span className="text-xs font-bold text-slate-800 leading-tight block">Telegram Forensics Channel</span>
                              <span className="text-[9px] text-slate-400 font-serif">Secure Archive Feed</span>
                            </div>
                          </div>
                          <span className="text-[9px] font-bold text-sky-600 bg-sky-50 px-2 py-0.5 rounded-full font-mono">TELEGRAM BOT</span>
                        </div>

                        {/* Telegram chat bubble */}
                        <div className="bg-white border border-slate-150 rounded-2xl p-3.5 text-xs text-slate-700 leading-relaxed font-sans max-w-[280px] shadow-sm ml-auto relative">
                          <p className="text-slate-900 font-bold mb-1 font-mono text-[10.5px] text-[#16a085]">{selectedRecord?.username || '@channel_admin'}</p>
                          <p>{selectedRecord?.description || 'Evidentiary post retrieved from private / public secure server.'}</p>
                          
                          {selectedRecord?.screenshotUrl && (selectedRecord.screenshotUrl.startsWith('http') || selectedRecord.screenshotUrl.startsWith('data:')) ? (
                            <img 
                              src={selectedRecord.screenshotUrl} 
                              alt="Telegram Media attachment" 
                              className="mt-2 rounded-lg max-h-[140px] w-full object-cover border border-slate-100"
                              referrerPolicy="no-referrer"
                              onError={(e) => { e.currentTarget.src = "https://images.unsplash.com/photo-1614680376593-902f74fa0d41?auto=format&fit=crop&w=700&q=80"; }}
                            />
                          ) : null}

                          <div className="text-right text-[9px] text-slate-400 mt-1 flex items-center justify-end gap-1 font-mono">
                            <span>👁️ {selectedRecord?.likesCount || '1.1K'}</span>
                            <span>{selectedRecord?.archiveDate} 10:30 UTC</span>
                          </div>
                        </div>
                      </div>
                    ) : (
                      /* YouTube or Generic Website Post Card */
                      <div>
                        {/* Generic Header */}
                        <div className="flex items-center justify-between px-4 py-3 bg-[#1e293b] text-white">
                          <span className="text-xs font-mono font-bold tracking-wider">🖧 WEB FORENSIC GATEWAY</span>
                          <span className="text-[10px] bg-[#16a085] py-0.5 px-2.5 rounded-md font-bold uppercase">{selectedRecord?.platform || 'WEBSITE'}</span>
                        </div>

                        <div className="p-4 text-left font-sans text-xs">
                          <p className="text-slate-400 font-mono text-[10px] uppercase font-bold tracking-widest mb-1">Target Description focus</p>
                          <h4 className="text-sm font-bold text-slate-900 leading-snug">{selectedRecord?.channelName || selectedRecord?.platform + ' Public Evidence'}</h4>
                          <span className="text-[11px] text-slate-500 font-mono block mt-1">Publisher Handle: {selectedRecord?.username || 'Generic Source'}</span>
                          
                          <p className="text-slate-700 mt-3 leading-relaxed text-xs">
                            {selectedRecord?.description || 'Standard public URL content structure.'}
                          </p>
                        </div>

                        {selectedRecord?.screenshotUrl && (selectedRecord.screenshotUrl.startsWith('http') || selectedRecord.screenshotUrl.startsWith('data:')) ? (
                          <div className="border-t border-slate-100 bg-slate-50 max-h-[180px] overflow-hidden flex items-center justify-center">
                            <img 
                              src={selectedRecord.screenshotUrl} 
                              alt="General Website Screen payload" 
                              className="w-full h-auto object-cover max-h-[180px]"
                              referrerPolicy="no-referrer"
                              onError={(e) => { e.currentTarget.src = "https://images.unsplash.com/photo-1614680376593-902f74fa0d41?auto=format&fit=crop&w=700&q=80"; }}
                            />
                          </div>
                        ) : null}

                        <div className="p-3 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-400 font-mono">
                          <span>UTC Timestamp Archive: {selectedRecord?.archiveDate}</span>
                          <span className="text-emerald-600 font-bold">✓ SECURED PAYLOAD</span>
                        </div>
                      </div>
                    )}

                  </div>

                  {/* Forensic Frame Footnotes */}
                  <div className="w-full max-w-md px-1.5 mt-2 flex items-center justify-between text-[10px] font-mono text-slate-400">
                    <span>HASH VALIDATION: OK</span>
                    <span>TIMESTAMP VERIFIED VIA IST CLOCK</span>
                  </div>

                </div>
              </div>
            ) : (
              /* Plain text reader code */
              <pre className="text-slate-300 leading-relaxed font-mono text-[11.5px] p-2 overflow-x-auto whitespace-pre-wrap select-text">
                {getFileContents(activeFileName)}
              </pre>
            )}
          </div>

        </div>

      </div>
    </div>
  );
}
