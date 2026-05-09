"use client";
import React, { useMemo } from 'react';
import ForceGraph2D from 'react-force-graph-2d';

export default function BrainMap({ links, status, problem_nodes = [] }) {
  const isAD = status === "alzheimers";
  const nodes = useMemo(() => [
    { id: "Fp1", x: -25, y: -85 }, { id: "Fp2", x: 25,  y: -85 },
    { id: "F7",  x: -75, y: -50 }, { id: "F3",  x: -35, y: -50 }, { id: "Fz",  x: 0,   y: -50 }, { id: "F4",  x: 35,  y: -50 }, { id: "F8",  x: 70,  y: -50 },
    { id: "T3",  x: -95, y: 0   }, { id: "C3",  x: -45, y: 0   }, { id: "Cz",  x: 0,   y: 0   }, { id: "C4",  x: 45,  y: 0   }, { id: "T4",  x: 95,  y: 0   },
    { id: "T5",  x: -75, y: 50  }, { id: "P3",  x: -45, y: 50  }, { id: "Pz",  x: 0,   y: 50  }, { id: "P4",  x: 45,  y: 50  }, { id: "T6",  x: 75,  y: 50  },
    { id: "O1",  x: -30, y: 85  }, { id: "O2",  x: 30,  y: 85  }
  ], []);

  return (
    <div className="w-full h-full bg-[#0c0c0c] relative flex items-center justify-center">
      <ForceGraph2D
        graphData={{ nodes, links: links || [] }} width={400} height={400} backgroundColor="#0c0c0c"
        d3AlphaDecay={1} cooldownTicks={0}
        renderCustomCanvasObject={(ctx) => {
          ctx.strokeStyle = '#222'; ctx.lineWidth = 1.5;
          ctx.beginPath(); ctx.arc(0, 0, 115, 0, 2 * Math.PI); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(-10, -115); ctx.lineTo(0, -130); ctx.lineTo(10, -115); ctx.stroke();
        }}
        nodeCanvasObject={(node, ctx) => {
          const isP = problem_nodes.includes(node.id); const color = isP ? '#ff2d55' : '#14b8a6';
          ctx.beginPath(); ctx.arc(node.x, node.y, 6, 0, 2 * Math.PI); ctx.fillStyle = color; ctx.fill();
          ctx.shadowBlur = isP ? 20 : 5; ctx.shadowColor = color;
          ctx.font = '8px Inter'; ctx.textAlign = 'center'; ctx.fillStyle = 'white'; ctx.fillText(node.id, node.x, node.y + 12); ctx.shadowBlur = 0;
        }}
        linkColor={(l) => l.status === 'problem' ? 'rgba(239, 68, 68, 0.7)' : 'rgba(20, 184, 166, 0.2)'}
        linkWidth={(l) => (l.status === 'problem' ? 3 : 1)}
        linkDirectionalParticles={2}
      />
      <div className="absolute bottom-6 flex gap-6">
        <div className="flex items-center gap-2"><div className={`w-3 h-3 rounded-full ${isAD ? 'bg-rose-500' : 'bg-teal-500'}`} /><span className="text-[9px] font-bold text-slate-500 uppercase">{isAD ? 'Weak Nodes' : 'Optimal Nodes'}</span></div>
        <div className="flex items-center gap-2"><div className={`h-[2px] w-6 ${isAD ? 'bg-orange-500' : 'bg-teal-500'}`} /><span className="text-[9px] font-bold text-slate-500 uppercase">Coherence</span></div>
      </div>
    </div>
  );
}