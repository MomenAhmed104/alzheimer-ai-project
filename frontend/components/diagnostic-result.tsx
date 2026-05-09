"use client"
import { Card, CardContent } from "@/components/ui/card"; import { Badge } from "@/components/ui/badge"
import { AlertTriangle, CheckCircle2 } from "lucide-react"

export function DiagnosticResult({ hasResult, status, probability, metrics }: any) {
  const isAD = status === "alzheimers"
  if (!hasResult) return <div className="h-[280px] bg-[#0c0c0c] border border-dashed border-white/5 rounded-3xl flex items-center justify-center opacity-10 font-bold uppercase tracking-widest text-[10px]">Awaiting Signal</div>;

  return (
    <Card className="border-white/5 bg-[#0c0c0c] shadow-2xl">
      <CardContent className="pt-8 space-y-8">
        <div className={`rounded-3xl p-8 text-center border ${isAD ? 'bg-rose-500/5 border-rose-500/20' : 'bg-emerald-500/5 border-emerald-500/20'}`}>
          <div className="h-16 w-16 rounded-full mx-auto mb-6 flex items-center justify-center bg-white/5">
            {isAD ? <AlertTriangle className="h-8 w-8 text-rose-400" /> : <CheckCircle2 className="h-8 w-8 text-emerald-400" />}
          </div>
          <Badge className={`text-xs px-4 py-1 uppercase tracking-widest mb-4 ${isAD ? 'bg-rose-500/20 text-rose-400' : 'bg-emerald-500/20 text-emerald-400'}`}>
            {isAD ? "Alzheimer's Detected" : "Healthy Control"}
          </Badge>
          <div className={`text-5xl font-black italic tracking-tighter ${isAD ? 'text-rose-400' : 'text-emerald-400'}`}>{Math.round(probability)}%</div>
        </div>
        <div className="grid grid-cols-3 gap-2">
          <MetricBox l="Alpha" v={metrics?.alpha} /> <MetricBox l="Ratio" v={metrics?.theta} /> <MetricBox l="Cohere" v={metrics?.coherence} />
        </div>
      </CardContent>
    </Card>
  )
}
function MetricBox({ l, v }: any) {
  return (<div className="bg-white/5 rounded-2xl p-4 text-center border border-white/5"><p className="text-[9px] font-black text-slate-600 uppercase mb-2">{l}</p><p className="text-sm font-bold text-slate-200">{v}</p></div>)
}