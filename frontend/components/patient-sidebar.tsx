"use client"
import { useState } from "react"
import { Brain, X, Search, Filter } from "lucide-react"

export function PatientSidebar({ patients, activeId, onSelect, onClose }: any) {
  const [searchTerm, setSearchBar] = useState("");
  const [filterGroup, setFilterGroup] = useState("ALL");

  // 1. Logic to categorize MMSE scores (Clinical Standard)
  const getMMSEStatus = (score: number) => {
    if (score >= 27) return { label: "Normal", color: "text-emerald-400" };
    if (score >= 21) return { label: "Mild", color: "text-amber-400" };
    if (score >= 11) return { label: "Moderate", color: "text-orange-500" };
    return { label: "Severe", color: "text-rose-500" };
  };

  // 2. Filter logic
  const filteredPatients = patients.filter((p: any) => {
    const matchesSearch = p.participant_id.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesGroup = filterGroup === "ALL" || p.Group === filterGroup;
    return matchesSearch && matchesGroup;
  });

  return (
    <aside className="w-80 border-r border-white/10 bg-[#080808] flex flex-col h-full shadow-[30px_0_60px_rgba(0,0,0,0.9)]">
      {/* HEADER */}
      <div className="p-6 border-b border-white/5 bg-white/[0.01]">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-teal-500/10 rounded-lg"><Brain className="text-teal-500 w-5 h-5" /></div>
            <h2 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-200">Subject Registry</h2>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-white/5 rounded-full text-slate-500"><X size={20} /></button>
        </div>

        {/* SEARCH BAR */}
        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={14} />
          <input 
            type="text"
            placeholder="Search Subject ID..."
            className="w-full bg-white/5 border border-white/10 rounded-xl py-2 pl-10 pr-4 text-xs focus:outline-none focus:border-teal-500/50 transition-all"
            onChange={(e) => setSearchBar(e.target.value)}
          />
        </div>

        {/* QUICK FILTERS */}
        <div className="flex gap-2">
          {['ALL', 'A', 'C'].map((g) => (
            <button
              key={g}
              onClick={() => setFilterGroup(g)}
              className={`flex-1 py-1 rounded-md text-[9px] font-black uppercase border transition-all ${
                filterGroup === g ? 'bg-teal-500/20 border-teal-500/50 text-teal-400' : 'bg-transparent border-white/5 text-slate-500'
              }`}
            >
              {g === 'ALL' ? 'Show All' : g === 'A' ? 'Alzheimers' : 'Healthy'}
            </button>
          ))}
        </div>
      </div>
      
      {/* PATIENT LIST */}
      <div className="flex-1 overflow-auto p-2">
        {filteredPatients.map((p: any) => {
          const status = getMMSEStatus(p.MMSE);
          return (
            <div 
              key={p.participant_id}
              onClick={() => onSelect(p)}
              className={`p-4 mb-1 rounded-xl cursor-pointer transition-all border ${
                activeId === p.participant_id 
                ? 'bg-teal-500/10 border-teal-500/30' 
                : 'border-transparent hover:bg-white/[0.03]'
              }`}
            >
              <div className="flex justify-between items-start">
                 <p className={`text-sm font-black uppercase ${activeId === p.participant_id ? 'text-teal-400' : 'text-slate-200'}`}>
                   {p.participant_id}
                 </p>
                 <span className={`text-[8px] px-1.5 py-0.5 rounded font-black uppercase ${status.color.replace('text', 'bg')}/10 ${status.color}`}>
                    {status.label}
                 </span>
              </div>
              
              <div className="flex items-center justify-between mt-2">
                 <p className="text-[10px] text-slate-500 font-medium">{p.Gender === 'F' ? 'Female' : 'Male'} • Age {p.Age}</p>
                 <p className="text-[10px] font-mono text-slate-400">MMSE: <span className="font-bold">{p.MMSE}</span></p>
              </div>
            </div>
          )
        })}
      </div>

      <div className="p-4 bg-black/40 border-t border-white/5 flex justify-between items-center">
         <p className="text-[8px] text-slate-700 uppercase font-black tracking-widest">Registry Count: {filteredPatients.length}</p>
         <Filter size={12} className="text-slate-700" />
      </div>
    </aside>
  )
}