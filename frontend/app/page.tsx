"use client"
import { useState, useEffect, useCallback } from "react"
import dynamic from "next/dynamic"

// Layout & Layout UI
import { PatientSidebar } from "@/components/patient-sidebar"
import { EEGUploadZone } from "@/components/eeg-upload-zone"
import { DiagnosticResult } from "@/components/diagnostic-result"
import { BrainwaveCharts } from "@/components/brainwave-charts"
import { SpiderChart } from "@/components/SpiderChart"
import { FeatureImportance } from "@/components/FeatureImportance"

// UI Elements
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { 
  Users, Activity, XCircle, UserCircle, 
  Brain, ShieldCheck, Search, Zap, Info 
} from "lucide-react"

// 1. DYNAMIC IMPORT: Load BrainMap safely
const BrainMap = dynamic(() => import("@/components/BrainMap"), { 
    ssr: false,
    loading: () => <div className="h-full flex items-center justify-center opacity-30 text-xs font-black uppercase tracking-widest animate-pulse">Initializing Neural Map...</div>
});

export default function AlzheimersDashboard() {
  // --- UI & NAVIGATION STATES ---
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // --- DATA STATES ---
  const [patients, setPatients] = useState<any[]>([]);
  const [activePatient, setActivePatient] = useState<any>(null);
  const [analysis, setAnalysis] = useState<any>(null);
  const [analysisId, setAnalysisId] = useState(0);

  // 2. FETCH REGISTRY FROM TSV (On Load)
  useEffect(() => {
    const fetchRegistry = async () => {
      try {
        const res = await fetch("http://127.0.0.1:8000/patients");
        const data = await res.json();
        if (data.length > 0) {
          setPatients(data);
          setActivePatient(data[0]); // Default to first patient
        }
      } catch (err) {
        console.error("Connection to Registry failed.");
      }
    };
    fetchRegistry();
  }, []);

  // 3. UPLOAD & ANALYSIS HANDLER
  const handleUpload = useCallback(async (file: File) => {
    setLoading(true); setAnalysis(null); setError(null);
    const form = new FormData(); form.append("file", file);
    try {
      const res = await fetch("http://127.0.0.1:8000/analyze", { method: "POST", body: form });
      const data = await res.json();
      if (data.success) {
        setAnalysis(data);
        setAnalysisId(Date.now()); // Forces Map Remount
      } else {
        setError(data.error);
      }
    } catch {
      setError("AI Backend offline. Ensure main.py is running on port 8000.");
    } finally {
      setLoading(false);
    }
  }, []);

  // 4. COGNITIVE CATEGORY LOGIC (Medical Logic)
  const getCognitiveLabel = (mmse: number) => {
    if (!mmse && mmse !== 0) return { label: "N/A", color: "text-slate-500" };
    if (mmse >= 27) return { label: "Normal / Healthy", color: "text-emerald-400" };
    if (mmse >= 21) return { label: "Mild Impairment", color: "text-amber-400" };
    if (mmse >= 11) return { label: "Moderate Impairment", color: "text-orange-500" };
    return { label: "Severe Impairment", color: "text-rose-500" };
  };

  const cognitive = getCognitiveLabel(activePatient?.MMSE);

  return (
    <div className="flex h-screen bg-[#050505] text-slate-200 overflow-hidden font-sans relative">
      
      {/* SIDEBAR DRAWER OVERLAY */}
      <div className={`fixed inset-y-0 left-0 z-50 transform transition-transform duration-500 ease-in-out ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <PatientSidebar 
          patients={patients} 
          activeId={activePatient?.participant_id} 
          onSelect={(p: any) => { setActivePatient(p); setIsSidebarOpen(false); }} 
          onClose={() => setIsSidebarOpen(false)}
        />
      </div>

      {/* SIDEBAR BACKDROP */}
      {isSidebarOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 animate-in fade-in" onClick={() => setIsSidebarOpen(false)} />
      )}

      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* --- MAIN APP HEADER --- */}
        <header className="h-16 border-b border-white/5 bg-black/40 backdrop-blur-xl flex items-center justify-between px-8 shrink-0">
          <div className="flex items-center gap-6">
            <Button 
              onClick={() => setIsSidebarOpen(true)}
              variant="outline" 
              className="border-teal-500/30 text-teal-500 hover:bg-teal-500/10 h-9 px-5 flex gap-2 rounded-full transition-all active:scale-95"
            >
              <Users size={14} />
              <span className="text-[10px] font-black uppercase tracking-[0.1em]">Patient Registry</span>
            </Button>
            <div className="h-6 w-[1px] bg-white/10" />
            <div className="flex items-center gap-3">
               <Activity className="text-teal-500 h-4 w-4" />
               <h1 className="text-xs font-black uppercase tracking-[0.4em] text-white">NeuroScreen AI</h1>
            </div>
          </div>
          {analysis && <Badge className="bg-teal-500/10 text-teal-500 border-teal-500/20 px-3 py-1 font-bold text-[9px] uppercase">ST-GCN Pipeline Active</Badge>}
        </header>
        
        {/* --- CONTENT AREA --- */}
        <div className="flex-1 overflow-auto p-8 space-y-8">
          
          {/* DYNAMIC CLINICAL HEADER */}
          <header className="flex justify-between items-end border-b border-white/5 pb-8">
             <div>
                <div className="flex items-center gap-2 mb-2 opacity-50">
                   <UserCircle size={14} className="text-teal-500" />
                   <p className="text-[10px] font-black uppercase tracking-widest text-teal-500">Subject Profile</p>
                </div>
                <h1 className="text-6xl font-black text-white tracking-tighter italic uppercase">
                  {activePatient ? activePatient.participant_id : "LOADING..."}
                </h1>
             </div>
             
             <div className="flex gap-12 text-right">
                <div>
                  <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">MMSE Score</p>
                  <p className={`text-2xl font-black ${activePatient?.MMSE < 20 ? 'text-rose-500' : 'text-teal-500'}`}>
                      {activePatient?.MMSE || "--"}/30
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Cognitive Category</p>
                  <p className={`text-2xl font-black uppercase tracking-tight ${cognitive.color}`}>
                      {cognitive.label}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Group</p>
                  <p className="text-2xl font-black text-white uppercase">{activePatient?.GroupLabel || "--"}</p>
                </div>
             </div>
          </header>

          {error && (
            <div className="bg-rose-500/10 border border-rose-500/20 p-5 rounded-2xl flex items-center gap-4 text-rose-400 animate-in slide-in-from-top-4 duration-500">
               <XCircle size={20} />
               <p className="text-xs font-bold uppercase tracking-tight">{error}</p>
            </div>
          )}

          {/* MAIN GRID: UPLOAD, RESULT, MAP */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <EEGUploadZone onUpload={handleUpload} isProcessing={loading} />
            <DiagnosticResult hasResult={!!analysis} status={analysis?.status} probability={analysis?.probability * 100} metrics={analysis?.metrics} />
            
            <div className="bg-[#0c0c0c] border border-white/5 rounded-[2.5rem] min-h-[450px] relative overflow-hidden shadow-2xl">
              <div className="p-6 border-b border-white/5 bg-white/[0.01] flex justify-between items-center z-10 relative">
                  <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 italic">Anatomical Connectome</h3>
              </div>
              <div className="flex-1 relative">
                {analysis ? (
                  <BrainMap key={analysisId} links={analysis.connectivity_links} status={analysis.status} problem_nodes={analysis.problem_nodes} />
                ) : (
                  <div className="absolute inset-0 flex flex-col items-center justify-center opacity-10 uppercase text-[10px] font-black tracking-[0.5em] italic">
                    <Activity className="mb-4 animate-pulse" />
                    Awaiting Signal
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* BI REPORTS SECTION */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <SpiderChart data={analysis?.radar_data} />
            <FeatureImportance data={analysis?.top_features} />
          </div>

          {/* BI SUMMARY CARDS */}
          {analysis && (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 animate-in fade-in slide-in-from-bottom-4 duration-700">
              <SummaryCard title="Primary Marker" value={analysis.summary.marker} desc="Highest synaptic dissociation" icon={<Brain className="text-rose-500 w-3 h-3"/>} />
              <SummaryCard title="Deviation Index" value={analysis.summary.dev} desc="Variance from healthy control" icon={<Activity className="text-teal-500 w-3 h-3"/>} />
              <SummaryCard title="AI Reliability" value={analysis.summary.rel} desc="ST-GCN model confidence" icon={<ShieldCheck className="text-blue-500 w-3 h-3"/>} />
              <SummaryCard title="Clinical Focus" value={analysis.summary.focus} desc="Recommended lobe for review" icon={<Search className="text-amber-500 w-3 h-3"/>} />
            </div>
          )}

          {/* REAL SIGNAL TRACE */}
          <BrainwaveCharts hasData={!!analysis} signals={analysis?.signals} />
          
        </div>
      </main>
    </div>
  )
}

function SummaryCard({ title, value, desc, icon }: any) {
  return (
    <div className="bg-[#0c0c0c] border border-white/5 rounded-2xl p-5 group hover:border-white/20 transition-all cursor-default">
      <div className="flex items-center gap-2 mb-2 opacity-50">{icon}<p className="text-[9px] font-black uppercase text-slate-500 tracking-widest">{title}</p></div>
      <p className="text-2xl font-bold text-slate-200 tracking-tighter">{value}</p>
      <p className="text-[10px] text-slate-600 mt-1 font-medium leading-tight">{desc}</p>
    </div>
  )
}