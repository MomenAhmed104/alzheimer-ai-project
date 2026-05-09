"use client"
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Cell } from 'recharts';

export function FeatureImportance({ data }: any) {
  if (!data) return <div className="h-[300px] bg-[#0c0c0c] border border-dashed border-white/5 rounded-3xl flex items-center justify-center opacity-10 italic text-xs">Waiting for XAI Data...</div>;
  return (
    <div className="bg-[#0c0c0c] border border-white/5 rounded-3xl p-6 h-[300px]">
      <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-6">Feature Importance (XAI)</h3>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ left: -10 }}>
          <XAxis type="number" hide />
          <YAxis dataKey="name" type="category" tick={{ fill: '#666', fontSize: 12 }} axisLine={false} />
          <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={20}>
            {data.map((_: any, i: number) => (<Cell key={`c-${i}`} fill={i === 0 ? '#f43f5e' : '#e11d4840'} />))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}