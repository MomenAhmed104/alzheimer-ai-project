"use client"
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, ResponsiveContainer } from 'recharts';

export function SpiderChart({ data }: any) {
  if (!data) return <div className="h-[350px] bg-[#0c0c0c] border border-dashed border-white/5 rounded-3xl flex items-center justify-center opacity-10 italic text-xs">Waiting for Benchmark Data...</div>;
  return (
    <div className="bg-[#0c0c0c] border border-white/5 rounded-3xl p-6 h-[350px]">
      <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-4">Biometric Benchmarking</h3>
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart cx="50%" cy="50%" outerRadius="80%" data={data}>
          <PolarGrid stroke="#333" />
          <PolarAngleAxis dataKey="metric" tick={{ fill: '#666', fontSize: 10 }} />
          <Radar name="Healthy" dataKey="standard" stroke="#14b8a6" fill="#14b8a6" fillOpacity={0.1} />
          <Radar name="Patient" dataKey="patient" stroke="#f43f5e" fill="#f43f5e" fillOpacity={0.5} />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}