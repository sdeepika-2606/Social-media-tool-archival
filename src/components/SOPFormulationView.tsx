import React, { useState } from 'react';
import { SOPProtocol, SOPStage, UserAccount } from '../types';
import { ShieldCheck, Plus, Trash2, ListChecks, ArrowUpRight, CheckSquare, Edit3, Save, Copy } from 'lucide-react';
import { writeAuditLog } from '../utils/store';

interface SOPFormulationViewProps {
  sops: SOPProtocol[];
  currentUser: UserAccount;
  onUpdateSops: (updatedSops: SOPProtocol[]) => void;
}

export default function SOPFormulationView({ sops, currentUser, onUpdateSops }: SOPFormulationViewProps) {
  const [selectedSopId, setSelectedSopId] = useState<string>(sops[0]?.id || '');
  const [isEditing, setIsEditing] = useState<boolean>(false);

  // New SOP Form States
  const [isCreatingNew, setIsCreatingNew] = useState<boolean>(false);
  const [newName, setNewName] = useState<string>('');
  const [newCategory, setNewCategory] = useState<'Cybercrime General' | 'Defamation' | 'IP Theft' | 'Hate Speech' | 'Financial Fraud'>('Cybercrime General');
  
  // Active SOP editing variables
  const activeSop = sops.find(s => s.id === selectedSopId);
  const [editName, setEditName] = useState<string>('');
  const [editCategory, setEditCategory] = useState<'Cybercrime General' | 'Defamation' | 'IP Theft' | 'Hate Speech' | 'Financial Fraud'>('Cybercrime General');
  const [editStages, setEditStages] = useState<SOPStage[]>([]);
  
  // Stage creation state
  const [newStageTitle, setNewStageTitle] = useState<string>('');
  const [newStageDesc, setNewStageDesc] = useState<string>('');

  React.useEffect(() => {
    if (activeSop) {
      setEditName(activeSop.name);
      setEditCategory(activeSop.category);
      setEditStages([...activeSop.stages]);
    }
  }, [activeSop, selectedSopId]);

  const handleStartEdit = () => {
    if (activeSop) {
      setEditName(activeSop.name);
      setEditCategory(activeSop.category);
      setEditStages([...activeSop.stages]);
      setIsEditing(true);
    }
  };

  const handleAddStage = () => {
    if (!newStageTitle || !newStageDesc) return;
    
    const newStage: SOPStage = {
      id: 'stg-' + Date.now(),
      title: newStageTitle,
      description: newStageDesc,
      isRequired: true
    };

    setEditStages([...editStages, newStage]);
    setNewStageTitle('');
    setNewStageDesc('');
  };

  const handleRemoveStage = (id: string) => {
    setEditStages(editStages.filter(st => st.id !== id));
  };

  const handleSaveSop = () => {
    if (!editName) return;

    const revisedSops = sops.map(s => {
      if (s.id === selectedSopId) {
        return {
          ...s,
          name: editName,
          category: editCategory,
          stages: editStages,
          lastUpdated: new Date().toISOString().split('T')[0],
          formulatedBy: currentUser.fullName
        };
      }
      return s;
    });

    onUpdateSops(revisedSops);
    setIsEditing(false);
    writeAuditLog(currentUser.email, 'SOP_REVISED', `Revised parameters for SOP: ${editName}`);
  };

  const handleCreateNewSop = () => {
    if (!newName) return;

    const newSop: SOPProtocol = {
      id: 'sop-' + Date.now(),
      name: newName,
      category: newCategory,
      version: 'v1.0',
      formulatedBy: currentUser.fullName,
      stages: [
        { id: 'item-1', title: 'Case Authorization Check', description: 'Confirm legal standing and request order documents under criminal acts.', isRequired: true },
        { id: 'item-2', title: 'Cryptographic Preservation', description: 'Take high-res visual dumps and compute immediate verification checksum hash.', isRequired: true }
      ],
      isActive: true,
      lastUpdated: new Date().toISOString().split('T')[0]
    };

    const revisedSops = [newSop, ...sops];
    onUpdateSops(revisedSops);
    setSelectedSopId(newSop.id);
    setIsCreatingNew(false);
    setNewName('');
    writeAuditLog(currentUser.email, 'SOP_CREATED', `Formulated new Standard Operating Procedure: ${newName}`);
  };

  return (
    <div className="space-y-6">
      
      {/* Top Selector Panel */}
      <div className="bg-white border border-slate-200 p-5 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
        <div className="space-y-1">
          <h2 className="text-base font-bold text-slate-800 flex items-center gap-2">
            <ListChecks className="text-[#16a085] w-5 h-5 shrink-0" /> SOP Guidelines Formulator & Rules
          </h2>
          <p className="text-xs text-slate-400">
            Formulate digital forensic standards to fulfill Indian Evidence Act requirements for court admissibility.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={selectedSopId}
            onChange={(e) => { setSelectedSopId(e.target.value); setIsEditing(false); }}
            className="bg-slate-50 border border-slate-200 text-slate-700 text-xs rounded-xl py-2 px-3 font-semibold focus:outline-none focus:border-[#16a085]"
          >
            {sops.map(s => (
              <option key={s.id} value={s.id}>{s.name} ({s.category})</option>
            ))}
          </select>

          {currentUser.role === 'admin' ? (
            <button
              onClick={() => setIsCreatingNew(true)}
              className="py-2 px-3.5 bg-[#16a085] hover:bg-[#0f8a73] text-white rounded-xl text-xs font-semibold flex items-center gap-1 cursor-pointer transition-colors"
            >
              <Plus className="w-4 h-4" /> Formulate SOP
            </button>
          ) : (
            <span className="text-[10px] bg-amber-50 border border-amber-100 text-amber-600 rounded-lg py-1.5 px-3 font-mono">
              Admin formulation mode
            </span>
          )}
        </div>
      </div>

      {/* NEW SOP MODAL OVERLAY */}
      {isCreatingNew && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 w-full max-w-lg space-y-4 shadow-2xl">
            <div>
              <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wide">Formulate New Standard Operating Procedure</h3>
              <p className="text-xs text-slate-400 mt-0.5">Define category and general case-scope for the forensic capturing workflow.</p>
            </div>

            <div className="space-y-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Protocol Name *</label>
                <input
                  type="text"
                  placeholder="e.g. WhatsApp Defamation & Misinformation capture standard"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3.5 text-xs font-medium focus:outline-none focus:border-[#16a085] text-slate-850"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Evidence Category</label>
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value as any)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs font-semibold text-slate-850 focus:outline-none"
                >
                  <option value="Cybercrime General">Cybercrime General</option>
                  <option value="Defamation">Defamation & Character Spoof</option>
                  <option value="IP Theft">IP Theft / Trade Secret leakage</option>
                  <option value="Hate Speech">Hate Speech & Sectarian incitement</option>
                  <option value="Financial Fraud">Financial Cash Scams & Phishing</option>
                </select>
              </div>
            </div>

            <div className="flex gap-2.5 justify-end pt-2 border-t border-slate-100">
              <button
                onClick={() => setIsCreatingNew(false)}
                className="py-2 px-4 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl text-xs font-semibold cursor-pointer transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleCreateNewSop}
                disabled={!newName}
                className="py-2 px-4 bg-[#16a085] hover:bg-[#0f8a73] text-white rounded-xl text-xs font-semibold cursor-pointer transition-colors disabled:opacity-50"
              >
                Deploy Protocol Base
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Formulating Screen */}
      {activeSop && (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
          
          {/* Active Info Frame */}
          <div className="md:col-span-4 space-y-4">
            <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
              <div>
                <span className="text-[10px] font-bold tracking-widest bg-[#16a085]/10 text-[#16a085] uppercase py-1 px-2.5 rounded-lg border border-[#16a085]/15">
                  📁 {activeSop.category}
                </span>
                <h3 className="text-base font-bold text-slate-800 mt-3">{activeSop.name}</h3>
                <p className="text-slate-400 text-xs mt-1">Version {activeSop.version} • Status: Active Cell directive</p>
              </div>

              <div className="border-t border-slate-100 pt-4 space-y-3 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-400">Formulated By:</span>
                  <span className="font-semibold text-slate-700">{activeSop.formulatedBy}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Total Steps:</span>
                  <span className="font-semibold text-slate-700">{activeSop.stages.length} checklist items</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Standard sync:</span>
                  <span className="font-bold text-center text-emerald-600 bg-emerald-50 rounded px-1 text-[11px]">IT Act Section 65B</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Last Revised:</span>
                  <span className="font-semibold font-mono text-slate-700">{activeSop.lastUpdated}</span>
                </div>
              </div>

              {currentUser.role === 'admin' && !isEditing && (
                <button
                  onClick={handleStartEdit}
                  className="w-full py-2.5 px-4 bg-slate-50 hover:bg-slate-100 border border-slate-200 hover:border-slate-300 text-slate-700 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5 text-[#16a085]" /> Edit Protocol Checklist
                </button>
              )}
            </div>

            <div className="bg-slate-900 border border-slate-800 text-slate-300 rounded-2xl p-5 space-y-3 font-mono text-[11px]">
              <div className="flex items-center gap-2 text-white font-bold pb-2 border-b border-slate-800">
                <ShieldCheck className="text-[#16a085] w-4 h-4 shrink-0" />
                <span>Standardized Compliance Check</span>
              </div>
              <p className="text-slate-400 leading-relaxed">
                Evidence collected without complying with formulated SOPs could face integrity challenges in Court under technical standard audits. Checklists enforce sequence verification.
              </p>
            </div>
          </div>

          {/* SOP Stages List & Formulation Sandbox */}
          <div className="md:col-span-8 bg-white border border-slate-200 rounded-2xl p-6 space-y-6">
            
            {/* Editing Header */}
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <span className="text-xs font-bold text-slate-800 uppercase tracking-widest block">
                {isEditing ? "⚙️ SOP Stages Formulator Sandbox" : "📋 Standard Operating Checklist Steps"}
              </span>
              
              {isEditing && (
                <button
                  onClick={handleSaveSop}
                  className="py-1.5 px-4 bg-[#16a085] hover:bg-[#0f8a73] text-white rounded-xl text-xs font-semibold flex items-center gap-1 transiton-colors cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" /> Save Formula
                </button>
              )}
            </div>

            {/* Editable list block */}
            <div className="space-y-4">
              
              {isEditing ? (
                /* EDIT MODAL SEQUENCE FORMULATING */
                <div className="space-y-4">
                  <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
                    {editStages.map((stg, index) => (
                      <div key={stg.id} className="flex gap-3 bg-slate-50 border border-slate-200 hover:border-slate-300 p-3.5 rounded-xl transition-all relative">
                        <div className="w-6 h-6 bg-[#16a085] text-white rounded-full flex items-center justify-center font-bold font-mono text-[11.5px] mt-0.5 shrink-0">
                          {index + 1}
                        </div>
                        <div className="flex-1 space-y-1 text-left">
                          <h4 className="text-xs font-extrabold text-slate-800">{stg.title}</h4>
                          <p className="text-[11px] text-slate-400">{stg.description}</p>
                        </div>
                        <button
                          onClick={() => handleRemoveStage(stg.id)}
                          className="text-slate-300 hover:text-red-500 hover:bg-red-50 p-2 rounded-lg shrink-0 h-9 transition-colors cursor-pointer"
                          aria-label="Remove Step"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>

                  {/* Add Stage builder form */}
                  <div className="p-4 bg-slate-50 border border-slate-200 border-dashed rounded-xl space-y-3 mt-4">
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">⊕ Formulate Next Checkbox Step</span>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="flex flex-col gap-1">
                        <label className="text-[9px] font-bold text-slate-400 uppercase">Step Heading *</label>
                        <input
                          type="text"
                          placeholder="e.g. Capture raw post source elements"
                          value={newStageTitle}
                          onChange={(e) => setNewStageTitle(e.target.value)}
                          className="bg-white border border-slate-200 rounded-lg py-2 px-3 text-xs font-semibold focus:outline-none focus:border-[#16a085] text-slate-800"
                        />
                      </div>
                      
                      <div className="flex flex-col gap-1">
                        <label className="text-[9px] font-bold text-slate-400 uppercase">Step Guidelines *</label>
                        <input
                          type="text"
                          placeholder="e.g. Extract HTML DOM structure and write string code with correct NTP seals."
                          value={newStageDesc}
                          onChange={(e) => setNewStageDesc(e.target.value)}
                          className="bg-white border border-slate-200 rounded-lg py-2 px-3 text-xs font-medium focus:outline-none focus:border-[#16a085] text-slate-800"
                        />
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={handleAddStage}
                      disabled={!newStageTitle || !newStageDesc}
                      className="py-1 px-3 bg-slate-800 hover:bg-slate-700 text-white rounded-lg text-[10px] font-semibold flex items-center gap-1 transition-colors disabled:opacity-40"
                    >
                      <Plus className="w-3.5 h-3.5" /> Append Step to Sequence
                    </button>
                  </div>

                </div>
              ) : (
                /* READ ONLY DISPLAY STAGES CHECKLIST */
                <div className="space-y-4">
                  {activeSop.stages.map((stg, idx) => (
                    <div key={stg.id} className="flex gap-4 p-4 rounded-xl border border-slate-100 hover:border-slate-200 transition-all hover:shadow-xs">
                      <div className="w-7 h-7 bg-slate-50 border border-slate-200 text-slate-500 rounded-xl font-bold font-mono text-xs flex items-center justify-center shrink-0 mt-0.5">
                        {idx + 1}
                      </div>
                      <div className="space-y-1 text-left flex-1">
                        <div className="flex items-center gap-2">
                          <h4 className="text-xs font-bold text-slate-800 font-sans tracking-wide">{stg.title}</h4>
                          <span className="text-[9.5px] font-bold text-emerald-600 bg-emerald-50 rounded px-1.5 py-0.5 border border-emerald-100 font-mono scale-90">
                            Required
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-400 leading-relaxed">{stg.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}

            </div>

          </div>
        </div>
      )}

    </div>
  );
}
