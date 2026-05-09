"use client"
import { LineChart, Line, ResponsiveContainer, YAxis } from "recharts"

export function BrainwaveCharts({ hasData, signals }: any) {
  const CHANNELS = ["Fp1", "Fp2", "F7", "F3", "Fz", "F4", "F8", "T3", "C3", "Cz", "C4", "T4", "T5", "P3", "Pz", "P4"]
  if (!hasData || !signals) return <div className="h-48 border border-dashed border-white/5 rounded-3xl flex items-center justify-center opacity-10 text-[10px] font-bold uppercase tracking-widest">Trace Offline</div>

  return (
    <div className="bg-[#0c0c0c] border border-white/5 rounded-3xl p-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {CHANNELS.map(ch => (
          <div key={ch} className="bg-white/[0.02] p-3 rounded-2xl border border-white/5">
            <span className="text-[10px] font-black text-slate-500 uppercase">{ch}</span>
            <div className="h-16 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={signals[ch]?.map((v: any, i: number) => ({ i, v }))}>
                  <YAxis hide domain={['auto', 'auto']} />
                  <Line type="monotone" dataKey="v" stroke="#14b8a6" dot={false} strokeWidth={1} isAnimationActive={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}