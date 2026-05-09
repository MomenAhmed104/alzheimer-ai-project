"use client"
import { useState } from "react"
import dynamic from "next/dynamic"
import { EEGUploadZone } from "@/components/eeg-upload-zone"
import { BrainwaveCharts } from "@/components/brainwave-charts"
import { DiagnosticResult } from "@/components/diagnostic-result"
import { PatientSidebar } from "@/components/patient-sidebar"
import { Activity, XCircle } from "lucide-react"

const BrainMap = dynamic(() => import("@/components/BrainMap"), { ssr: false });

export default function AlzheimersDashboard() {
  const [isProcessing, setIsProcessing] = useState(false)
  const [analysis, setAnalysis] = useState<any>(null)
  const [error, setError] = useState<string | null>(null)

  const handleUpload = async (file: File) => {
    setIsProcessing(true); setError(null); setAnalysis(null);
    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("http://127.0.0.1:8000/analyze", { method: "POST", body: formData });
      const data = await res.json();

      if (data.success) {
        setAnalysis(data);
      } else {
        setError(data.error);
      }
    } catch (err) {
      setError("Cannot connect to Python server.");
    } finally {
      setIsProcessing(false);
    }
  }

  return (
    <div className="flex h-screen bg-[#050505] text-slate-200 overflow-hidden font-sans">
      <PatientSidebar />
      
      <main className="flex-1 overflow-auto p-8 space-y-8">
        <header className="flex justify-between items-center mb-4">
          <h1 className="text-xl font-black tracking-[0.3em] text-teal-500 uppercase">NeuroScreen AI</h1>
        </header>

        {error && (
          <div className="bg-red-500/10 border border-red-500/20 p-4 rounded-xl flex items-center gap-3 text-red-400">
            <XCircle size={18} /> <span className="text-sm font-bold">{error}</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <EEGUploadZone onUpload={handleUpload} isProcessing={isProcessing} />
          
          <DiagnosticResult 
            hasResult={!!analysis} 
            status={analysis?.status} 
            probability={analysis?.probability ? analysis.probability * 100 : 0} 
            metrics={analysis?.metrics}
          />

          <div className="bg-[#0c0c0c] border border-white/5 rounded-[2.5rem] flex flex-col overflow-hidden min-h-[420px] relative">
            <div className="p-5 border-b border-white/5 text-[10px] font-black uppercase tracking-widest text-slate-500">Neural Connectivity Map</div>
            <div className="flex-1 relative">
              {analysis?.connectivity_links ? (
                <BrainMap key={analysis.connectivity_links.length} links={analysis.connectivity_links} />
              ) : (
                <div className="absolute inset-0 flex flex-col items-center justify-center opacity-20 text-[10px] font-bold uppercase tracking-widest">
                  {isProcessing ? "Processing Brainwaves..." : "Map Offline"}
                </div>
              )}
            </div>
          </div>
        </div>

        <BrainwaveCharts hasData={!!analysis} signals={analysis?.signals} />
      </main>
    </div>
  )
}