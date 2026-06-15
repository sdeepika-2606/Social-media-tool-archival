import React, { useState } from 'react';
import { EvidenceRecord } from '../types';
import { Camera, ShieldAlert, Heart, MessageCircle, Share2, Globe, CheckCircle2 } from 'lucide-react';

interface Props {
  record: EvidenceRecord;
  className?: string;
  maxHeight?: string;
}

export default function EvidenceScreenshotView({ record, className = "", maxHeight = "300px" }: Props) {
  const [hasError, setHasError] = useState(false);

  return (
    <div className="relative group border border-slate-200 rounded-xl p-2 bg-slate-50 flex flex-col justify-center text-center overflow-hidden">
      <img 
        src={hasError || !record.screenshotUrl ? 'https://images.unsplash.com/photo-1614680376593-902f74fa0d41?auto=format&fit=crop&w=700&q=80' : record.screenshotUrl} 
        alt="Archived evidence screenshot" 
        className={`rounded border border-slate-200 shadow-sm object-contain w-full ${className}`}
        style={{ maxHeight }}
        onError={() => setHasError(true)}
        referrerPolicy="no-referrer"
      />
      {record.screenshotHash && !hasError && (
        <div className="absolute bottom-2 right-2 bg-slate-900/90 text-white border border-slate-700/50 px-2 py-0.5 rounded text-[8.5px] font-mono select-all tracking-wider">
          Forensic Digest: {record.screenshotHash.substring(0, 16) + '...'}
        </div>
      )}
    </div>
  );
}
