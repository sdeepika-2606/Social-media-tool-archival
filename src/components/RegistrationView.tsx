import React, { useState } from 'react';
import { UserAccount } from '../types';
import { getArchivalDatabase, writeAuditLog } from '../utils/store';
import { Mail, UserCheck, ShieldCheck, AlertCircle, Activity, Fingerprint, Server, User, UserPlus } from 'lucide-react';

interface RegistrationViewProps {
  onLoginSuccess: (user: UserAccount) => void;
}

export const TAMILNADU_DISTRICTS = [
  'Ariyalur', 'Chengalpattu', 'Chennai', 'Coimbatore', 'Cuddalore',
  'Dharmapuri', 'Dindigul', 'Erode', 'Kallakurichi', 'Kanchipuram',
  'Kanyakumari', 'Karur', 'Krishnagiri', 'Madurai', 'Mayiladuthurai',
  'Nagapattinam', 'Namakkal', 'Nilgiris', 'Perambalur', 'Pudukkottai',
  'Ramanathapuram', 'Ranipet', 'Salem', 'Sivaganga', 'Tenkasi',
  'Thanjavur', 'Theni', 'Thoothukudi', 'Tiruchirappalli', 'Tirunelveli',
  'Tirupathur', 'Tiruppur', 'Tiruvallur', 'Tiruvannamalai', 'Tiruvarur',
  'Vellore', 'Viluppuram', 'Virudhunagar'
];

export default function RegistrationView({ onLoginSuccess }: RegistrationViewProps) {

  const [portalScreen, setPortalScreen] = useState<'login' | 'home' | 'about' | 'contact'>('login');
  const [isRegisterMode, setIsRegisterMode] = useState<boolean>(false);
  const [selectedRole, setSelectedRole] = useState<'officer' | 'admin' | 'analyst' | 'legal'>('officer');
  
  // Login states
  const [loginEmail, setLoginEmail] = useState<string>('');
  const [loginError, setLoginError] = useState<string>('');

  // Register states
  const [regFullName, setRegFullName] = useState<string>('');
  const [regEmail, setRegEmail] = useState<string>('');
  const [regRole, setRegRole] = useState<'officer' | 'admin' | 'analyst' | 'legal'>('officer');
  const [regDistrict, setRegDistrict] = useState<string>('Chennai');
  const [regPhone, setRegPhone] = useState<string>('');
  const [regError, setRegError] = useState<string>('');
  const [regSuccess, setRegSuccess] = useState<boolean>(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');

    if (!loginEmail) {
      setLoginError('Kindly provide your authorized login credential email.');
      return;
    }

    const db = getArchivalDatabase();
    const matchedUser = db.users.find(
      (u: any) => u.email.toLowerCase().trim() === loginEmail.toLowerCase().trim()
    );

    if (matchedUser) {
      const isAdminTerminalSelected = selectedRole === 'admin';
      const isMatchedUserAdmin = matchedUser.role === 'admin';
      
      if (isAdminTerminalSelected !== isMatchedUserAdmin) {
        setLoginError(
          `Access Denied: Role mismatch! This terminal expects a ${isAdminTerminalSelected ? 'Supervisor Admin' : 'Staff Operator/Analyst/Agent'}.`
        );
        return;
      }

      writeAuditLog(matchedUser.email, 'USER_LOGIN', `Authenticated terminal session as ${matchedUser.role} for district ${matchedUser.district}.`);
      onLoginSuccess(matchedUser);
    } else {
      setLoginError('The entered email address is not registered.');
    }
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setRegError('');
    setRegSuccess(false);

    if (!regFullName || !regEmail || !regPhone) {
      setRegError('Complete all registry elements to formulate the security shell.');
      return;
    }

    const db = getArchivalDatabase();
    const emailExists = db.users.some(
      (u: any) => u.email.toLowerCase().trim() === regEmail.toLowerCase().trim()
    );

    if (emailExists) {
      setRegError('This email is already associated with an active operator account.');
      return;
    }

    const getBadgePrefix = (role: string) => {
       if (role === 'admin') return 'ADM';
       if (role === 'analyst') return 'ANL';
       if (role === 'legal') return 'LEG';
       return 'IO';
    };

    const generatedBadge = `TN-${getBadgePrefix(regRole)}-${Math.floor(Math.random() * 9000 + 1000)}`;

    const newUser: UserAccount = {
      id: 'usr-' + Math.floor(Math.random() * 100000 + 100000),
      email: regEmail.trim(),
      fullName: regFullName.trim(),
      role: regRole,
      district: regDistrict,
      country: 'India',
      countryCode: '+1',
      phoneNumber: regPhone.trim(),
      badgeNumber: generatedBadge,
      registeredAt: new Date().toISOString(),
      isEnabled: true 
    };

    db.users.push(newUser);
    writeAuditLog(newUser.email, 'OFFICER_REGISTRATION', `Formulated new ${newUser.role} credentials. District Focus: ${newUser.district}`);
    
    setRegSuccess(true);
    setTimeout(() => {
      onLoginSuccess(newUser);
    }, 1200);
  };

  return (
    <div className="w-full max-w-4xl bg-white border border-slate-200 shadow-xl rounded-3xl overflow-hidden flex flex-col md:flex-row min-h-[580px] font-sans antialiased text-slate-800 relative">
      {/* Visual left panel */}
      <div className="md:w-5/12 bg-[#0c1426] p-8 flex flex-col justify-between relative overflow-hidden border-r border-slate-100 text-white">
        {/* Background Image */}
        <div className="absolute inset-0 opacity-20 pointer-events-none">
          <img 
            src="/src/assets/images/cyber_typing_security_1781507313246.jpg" 
            alt="Cyber Security Background" 
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
        </div>
        
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-10">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-indigo-700 rounded-xl flex items-center justify-center font-black text-lg tracking-widest text-white shadow-xl">
              SM
            </div>
            <div className="text-left">
              <span className="font-extrabold block text-xs uppercase tracking-wider text-white">Forensic Intake</span>
              <span className="text-sky-400 text-[10.5px] font-mono tracking-widest uppercase block leading-none">Archival Portal</span>
            </div>
          </div>

          <div className="mt-16 space-y-6 text-left">
            <h1 className="text-[60px] font-black tracking-tight text-white leading-[1.1] font-sans">
              Social Media Evidence Archival Tool
            </h1>
          </div>
        </div>

        <div className="space-y-3.5 mt-8 text-left">
        </div>
      </div>

      {/* Main Form right panel - white theme */}
      <div className="flex-1 p-8 md:p-10 flex flex-col justify-center bg-white text-left relative">
        <nav className="flex gap-4 text-xs font-bold uppercase text-slate-500 tracking-wider justify-center mb-8">
            <button onClick={() => setPortalScreen('home')} className="hover:text-blue-600 cursor-pointer">Home</button>
            <button onClick={() => setPortalScreen('about')} className="hover:text-blue-600 cursor-pointer">About</button>
            <button onClick={() => setPortalScreen('contact')} className="hover:text-blue-600 cursor-pointer">Contact Us</button>
        </nav>
        
        {portalScreen === 'home' && (
          <div className="text-left space-y-4 text-xs max-h-[400px] overflow-y-auto pr-2 scrollbar-thin">
             <h2 className="text-base font-black text-slate-800 uppercase tracking-tight">Social Media Evidence Archival Tool (SMEAT)</h2>
             <p className="text-slate-600 leading-relaxed">
               The Social Media Evidence Archival Tool is a secure, forensic-grade application designed for the Tamil Nadu Cyber Forensics Department. This terminal allows authorized law enforcement personnel to perform systematic and forensically sound capture of digital evidence across all major social media ecosystems. 
             </p>
             <p className="text-slate-600 leading-relaxed">
               Every capture is automatically sealed with <strong>SHA-256 cryptographic signatures</strong>, creating an immutable link between the digital source and state prosecution records. Our platform maintains a rigorous, defensible chain of custody, ensuring that evidence gathered remains tamper-proof and fully admissible in a court of law according to the Information Technology Act.
             </p>
             <p className="text-slate-600 leading-relaxed font-bold border-l-2 border-blue-600 pl-3 py-1 bg-blue-50">
               Operational readiness spans all 38 district divisions, providing unified command oversight for investigative officers, forensic analysts, and legal consultants.
             </p>
             <button onClick={() => setPortalScreen('login')} className="px-6 py-2 bg-blue-600 text-white rounded-lg font-bold uppercase tracking-widest text-[10px] mt-4 shadow-md hover:bg-blue-700 transition-all cursor-pointer">Back to Terminal</button>
          </div>
        )}
        {portalScreen === 'about' && (
          <div className="text-left space-y-4 text-xs">
             <h2 className="text-base font-black text-slate-800">About the Forensic Archival Tool</h2>
             <p className="text-slate-600">This platform provides law enforcement with a forensically sound, cryptographically validated environment for capturing and storing social media evidence.</p>
             <h3 className="font-bold text-slate-800">Core Features</h3>
             <ul className="list-disc pl-4 space-y-2 text-slate-600">
                <li><strong>Cryptographic Integrity</strong>: SHA-256 hash generation for every captured evidence file, ensuring non-repudiation.</li>
                <li><strong>SOP Compliance</strong>: Automated tracking of standard operating procedures for evidentiary intake.</li>
                <li><strong>Bulk Data Ingestion</strong>: Efficient processing of multiple investigation targets simultaneously.</li>
                <li><strong>Audit Trails</strong>: Detailed, immutable logging of all officer and administrative activities.</li>
             </ul>
             <button onClick={() => setPortalScreen('login')} className="text-blue-600 font-bold underline mt-4">Back to Login</button>
          </div>
        )}
        {portalScreen === 'contact' && (
          <div className="text-left space-y-4 text-xs">
             <h2 className="text-base font-black text-slate-800">Contact Us</h2>
             <p className="text-slate-600">For support, questions, or technical training queries, please contact the dedicated Cyber Cell IT Division support team.</p>
             <p className="font-bold">Email: support@cybercell.tn.gov</p>
             <button onClick={() => setPortalScreen('login')} className="text-blue-600 font-bold underline mt-4">Back to Login</button>
          </div>
        )}

        {portalScreen === 'login' && (
          <>
            {/* Toggle headers (login vs register) */}
            <div className="flex border-b border-slate-100 mb-8 font-sans justify-center gap-6">
              <button
                onClick={() => { setIsRegisterMode(false); setLoginError(''); setRegError(''); }}
                className={`pb-3 text-xs font-black uppercase tracking-wider transition-all relative ${
                  !isRegisterMode ? 'text-blue-600 border-b-2 border-blue-600' : 'text-slate-400 hover:text-slate-600'
                }`}
              >
                Sign In Portal
              </button>
              
              <button
                onClick={() => { setIsRegisterMode(true); setLoginError(''); setRegError(''); }}
                className={`pb-3 text-xs font-black uppercase tracking-wider transition-all relative ${
                  isRegisterMode ? 'text-blue-600 border-b-2 border-blue-600' : 'text-slate-400 hover:text-slate-600'
                }`}
              >
                Create Account
              </button>
            </div>

            {/* LOG IN OR REGISTER FORM */}
            {isRegisterMode ? (
              /* REGISTRATION FORM */
              <form onSubmit={handleRegister} className="space-y-4">
                {regError && (
                  <div className="p-3.5 bg-rose-50 text-rose-600 border border-rose-200 text-xs rounded-xl font-bold flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
                    <span>{regError}</span>
                  </div>
                )}

                {regSuccess && (
                  <div className="p-3.5 bg-emerald-50 text-emerald-600 border border-emerald-200 text-xs rounded-xl font-bold">
                    🎉 Operator credentials co-signed! Synching station...
                  </div>
                )}

                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Full Legal Name</label>
                  <div className="relative">
                    <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                        type="text"
                        required
                        placeholder="e.g. Officer Krishnan"
                        value={regFullName}
                        onChange={(e) => setRegFullName(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 pl-10 pr-3.5 text-xs font-semibold focus:outline-none focus:border-blue-500 text-slate-800"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Secure Email Address</label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                        type="email"
                        required
                        placeholder="name@cybercell.tn.gov"
                        value={regEmail}
                        onChange={(e) => setRegEmail(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 pl-10 pr-3.5 text-xs font-semibold focus:outline-none focus:border-blue-500 text-slate-800 font-mono"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Access Role</label>
                  <select
                      value={regRole}
                      onChange={(e) => setRegRole(e.target.value as any)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-3.5 text-xs font-semibold focus:outline-none focus:border-blue-500 text-slate-800"
                  >
                      <option value="officer">Investigating Officer</option>
                      <option value="analyst">Forensic Analyst</option>
                      <option value="legal">Legal Advisor</option>
                      <option value="admin">Supervisor Admin</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">District Division</label>
                  <select
                    value={regDistrict}
                    onChange={(e) => setRegDistrict(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-3.5 text-xs font-semibold focus:outline-none focus:border-blue-500 text-slate-800"
                  >
                      {TAMILNADU_DISTRICTS.map((d) => (
                        <option key={d} value={d}>{d}</option>
                      ))}
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Phone Number</label>
                  <input
                      type="text"
                      required
                      placeholder="e.g. 9840123456"
                      value={regPhone}
                      onChange={(e) => setRegPhone(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-3.5 text-xs font-semibold focus:outline-none focus:border-blue-500 text-slate-800"
                  />
                </div>

                <button
                  type="submit"
                  disabled={regSuccess}
                  className="w-full py-3.5 px-5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-extrabold tracking-wider uppercase cursor-pointer transition-colors shadow-sm flex items-center justify-center gap-2 mt-3 disabled:opacity-50"
                >
                  Register Account
                </button>
              </form>
            ) : (
              <form onSubmit={handleLogin} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Select Access role port</label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => { setSelectedRole('officer'); setLoginError(''); }}
                      className={`py-3 px-4 rounded-xl border flex flex-col items-center justify-center gap-1.5 transition-all text-center cursor-pointer ${
                        selectedRole === 'officer'
                          ? 'bg-blue-50 border-blue-500 text-blue-600'
                          : 'bg-slate-50 border-slate-200 text-slate-500 hover:bg-slate-100'
                      }`}
                    >
                      <UserCheck className={`w-4 h-4 ${selectedRole === 'officer' ? 'text-blue-600' : 'text-slate-400'}`} />
                      <div>
                        <span className="block text-[11px] font-bold leading-tight">Officer</span>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => { setSelectedRole('analyst'); setLoginError(''); }}
                      className={`py-3 px-4 rounded-xl border flex flex-col items-center justify-center gap-1.5 transition-all text-center cursor-pointer ${
                        selectedRole === 'analyst'
                          ? 'bg-emerald-50 border-emerald-500 text-emerald-600'
                          : 'bg-slate-50 border-slate-200 text-slate-500 hover:bg-slate-100'
                      }`}
                    >
                      <Activity className={`w-4 h-4 ${selectedRole === 'analyst' ? 'text-emerald-600' : 'text-slate-400'}`} />
                      <div>
                        <span className="block text-[11px] font-bold leading-tight">Analyst</span>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => { setSelectedRole('legal'); setLoginError(''); }}
                      className={`py-3 px-4 rounded-xl border flex flex-col items-center justify-center gap-1.5 transition-all text-center cursor-pointer ${
                        selectedRole === 'legal'
                          ? 'bg-amber-50 border-amber-500 text-amber-600'
                          : 'bg-slate-50 border-slate-200 text-slate-500 hover:bg-slate-100'
                      }`}
                    >
                      <ShieldCheck className={`w-4 h-4 ${selectedRole === 'legal' ? 'text-amber-600' : 'text-slate-400'}`} />
                      <div>
                        <span className="block text-[11px] font-bold leading-tight">Legal</span>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => { setSelectedRole('admin'); setLoginError(''); }}
                      className={`py-3 px-4 rounded-xl border flex flex-col items-center justify-center gap-1.5 transition-all text-center cursor-pointer ${
                        selectedRole === 'admin'
                          ? 'bg-purple-50 border-purple-500 text-purple-600'
                          : 'bg-slate-50 border-slate-200 text-slate-500 hover:bg-slate-100'
                      }`}
                    >
                      <UserPlus className={`w-4 h-4 ${selectedRole === 'admin' ? 'text-purple-600' : 'text-slate-400'}`} />
                      <div>
                        <span className="block text-[11px] font-bold leading-tight">Admin</span>
                      </div>
                    </button>
                  </div>
                </div>

                {loginError && (
                  <div className="p-3.5 bg-rose-50 text-rose-600 border border-rose-200 text-xs rounded-xl font-semibold flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                    <span>{loginError}</span>
                  </div>
                )}

                <div className="space-y-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Operator Access Email Address</label>
                    <div className="relative">
                      <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                      <input
                        type="email"
                        required
                        placeholder={selectedRole === 'admin' ? 'admin@evidencearchive.org' : 'officer1@evidencearchive.org'}
                        value={loginEmail}
                        onChange={(e) => setLoginEmail(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 pl-10 pr-4 text-xs font-semibold focus:outline-none focus:border-blue-500 text-slate-800 placeholder-slate-400 font-mono transition-all"
                      />
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  className={`w-full py-3.5 px-5 text-white rounded-xl text-xs font-black tracking-wider uppercase cursor-pointer transition-all flex items-center justify-center gap-2 mt-2 shadow-sm ${
                    selectedRole === 'admin' 
                      ? 'bg-purple-600 hover:bg-purple-500' 
                      : 'bg-blue-600 hover:bg-blue-500'
                  }`}
                >
                  Sign In
                </button>
              </form>
            )}
          </>
        )}
      </div>
    </div>
  );
}