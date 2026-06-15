import React from 'react';

export default function AboutView() {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-10 shadow-sm text-left max-w-4xl mx-auto">
      <h2 className="text-2xl font-black uppercase tracking-tight text-slate-800 mb-8">Forensic Archival Command Center</h2>
      <div className="space-y-6 text-[15px] leading-relaxed text-slate-600 font-sans">
        <p>
          The <strong>Social Media Evidence Archival Tool (SMEAT)</strong> is a mission-critical, forensic-grade ecosystem engineered for the Tamil Nadu Cyber Forensics Department. It serves as a unified command center for authorized investigating officers to identify, isolate, and preserve digital evidence from fragmented social media environments while maintaining strict adherence to Information Technology Act protocols.
        </p>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 py-4">
          <div className="p-5 bg-slate-50 border border-slate-200 rounded-2xl">
            <h3 className="text-blue-700 font-black text-xs uppercase tracking-widest mb-3">Cryptographic Sealing</h3>
            <p className="text-xs leading-normal">Every evidentiary capture is automatically hashed using <strong>SHA-256 algorithms</strong>. This creates a digital fingerprint that guarantees the biological integrity of the data from the moment of capture to court presentation.</p>
          </div>
          <div className="p-5 bg-slate-50 border border-slate-200 rounded-2xl">
            <h3 className="text-blue-700 font-black text-xs uppercase tracking-widest mb-3">Chain of Custody</h3>
            <p className="text-xs leading-normal">Immutable audit trails log every operator interaction, IP address, and timestamp. This provides a transparent, defensible record of <strong>Custodial Progression</strong> required for judicial admissibility.</p>
          </div>
        </div>

        <p>
          The platform integrates advanced automation for bulk data ingestion, allowing officers to monitor thousands of URLs simultaneously. By utilizing a "Virtual Vault" architecture, the system separates sensitive case data from general networks, mitigating the risk of cross-contamination or unauthorized exfiltration.
        </p>
        
        <p>
          Administrative supervisors utilize the <strong>SOP Compliance Engine</strong> to audit officer performance, verify that all checkboxes for legal evidentiary intake are satisfied before a case is certified "Compliant." This rigorous validation process minimizes human error and significantly bolsters the success rate of digital prosecutions in state and high courts.
        </p>
        
        <div className="pt-8 border-t border-slate-100">
          <div className="flex items-center gap-4 mb-4">
             <div className="w-1.5 h-10 bg-blue-600 rounded-full"></div>
             <div>
               <h3 className="text-lg font-bold text-slate-800 leading-tight">Cyber Cell Infrastructure Support</h3>
               <p className="text-sm text-slate-500 font-medium">Tamil Nadu Police IT Division</p>
             </div>
          </div>
          <p className="text-sm">For mission-critical technical support, terminal access provisioning, or high-priority case auditing queries, please contact the IT Division.</p>
          <div className="mt-4 p-4 bg-slate-100 border border-slate-200 rounded-xl inline-block">
            <p className="font-mono text-xs text-slate-600">
              Station Email: support@cybercell.tn.gov<br/>
              Internal Ops Portal: hq.cybercare.tn.police.gov
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
