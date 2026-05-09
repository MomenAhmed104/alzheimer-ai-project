"use client"

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { cn } from "@/lib/utils"
import { useMemo } from "react"
import {
  ELECTRODE_NAMES,
  PREDEFINED_CONNECTIONS,
  formatConnectivityData,
  getColorForAbnormality,
  getColorForCoherence
} from "@/utils/eeg-connectivity-calculator"

interface BrainConnectivityProps {
  eegData: number[] | null
}

// Node positions for 10-20 EEG electrode placement (normalized 0-100)
const ELECTRODE_POSITIONS: Record<string, { x: number; y: number }> = {
  Fp1: { x: 35, y: 12 },
  Fp2: { x: 65, y: 12 },
  F7: { x: 15, y: 30 },
  F3: { x: 35, y: 28 },
  Fz: { x: 50, y: 25 },
  F4: { x: 65, y: 28 },
  F8: { x: 85, y: 30 },
  T3: { x: 8, y: 50 },
  C3: { x: 30, y: 50 },
  Cz: { x: 50, y: 50 },
  C4: { x: 70, y: 50 },
  T4: { x: 92, y: 50 },
  T5: { x: 15, y: 70 },
  P3: { x: 35, y: 72 },
  Pz: { x: 50, y: 75 },
  P4: { x: 65, y: 72 },
  T6: { x: 85, y: 70 },
  O1: { x: 38, y: 90 },
  O2: { x: 62, y: 90 },
}

const DISPLAY_ELECTRODES = ["Fp1", "Fp2", "F7", "F3", "Fz", "F4", "F8", "T3", "C3", "Cz", "C4", "T4", "T5", "P3", "Pz", "P4", "O1", "O2"]

export function BrainConnectivity({ eegData }: BrainConnectivityProps) {
  const connectivityData = useMemo(() => {
    if (!eegData || eegData.length !== 16) return null
    try {
      return formatConnectivityData(eegData)
    } catch {
      return null
    }
  }, [eegData])

  return (
    <Card className="border-border bg-card">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-card-foreground">
          <svg className="h-5 w-5 text-primary" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10" />
            <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
            <path d="M2 12h20" />
          </svg>
          Brain Connectivity Map
        </CardTitle>
        <CardDescription>
          Inter-electrode coherence visualization
        </CardDescription>
      </CardHeader>
      <CardContent className="p-4">
        {!connectivityData ? (
          <div className="h-[280px] flex items-center justify-center bg-muted/30 rounded-lg border border-dashed border-border">
            <div className="text-center">
              <svg className="h-12 w-12 text-muted-foreground mx-auto mb-3 opacity-50" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <circle cx="12" cy="12" r="10" />
                <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
                <path d="M2 12h20" />
              </svg>
              <p className="text-muted-foreground">Connectivity data unavailable</p>
            </div>
          </div>
        ) : (
          <div className="relative">
            {/* Brain outline SVG */}
            <svg viewBox="0 0 100 100" className="w-full h-[280px]">
              {/* Head outline */}
              <ellipse
                cx="50" cy="50" rx="45" ry="48"
                fill="none"
                stroke="currentColor"
                strokeWidth="0.5"
                className="text-border"
              />
              {/* Nose indicator */}
              <path
                d="M 50 2 L 47 8 L 53 8 Z"
                fill="none"
                stroke="currentColor"
                strokeWidth="0.5"
                className="text-border"
              />
              {/* Ears */}
              <ellipse cx="5" cy="50" rx="3" ry="8" fill="none" stroke="currentColor" strokeWidth="0.5" className="text-border" />
              <ellipse cx="95" cy="50" rx="3" ry="8" fill="none" stroke="currentColor" strokeWidth="0.5" className="text-border" />

              {/* Connections */}
              {PREDEFINED_CONNECTIONS.map((conn, i) => {
                const from = ELECTRODE_POSITIONS[conn.from]
                const to = ELECTRODE_POSITIONS[conn.to]
                if (!from || !to) return null

                const key = `${conn.from}-${conn.to}`
                const coherence = connectivityData.edgeCoherences[key] || 0
                const color = getColorForCoherence(coherence)
                const opacity = Math.max(0.3, coherence)
                const strokeWidth = Math.max(0.5, coherence * 2)

                return (
                  <line
                    key={i}
                    x1={from.x}
                    y1={from.y}
                    x2={to.x}
                    y2={to.y}
                    stroke={color}
                    strokeWidth={strokeWidth}
                    opacity={opacity}
                    className="transition-all duration-500"
                  />
                )
              })}

              {/* Electrodes */}
              {DISPLAY_ELECTRODES.map((electrode) => {
                const pos = ELECTRODE_POSITIONS[electrode]
                if (!pos) return null

                const abnormality = connectivityData.nodeAbnormalities[electrode] || 0
                const nodeColor = getColorForAbnormality(abnormality)

                return (
                  <g key={electrode}>
                    <circle
                      cx={pos.x}
                      cy={pos.y}
                      r={3}
                      fill={nodeColor}
                      className="transition-all duration-500"
                    />
                    <text
                      x={pos.x}
                      y={pos.y - 5}
                      textAnchor="middle"
                      className="text-[3px] font-mono transition-colors duration-500 fill-muted-foreground"
                    >
                      {electrode}
                    </text>
                  </g>
                )
              })}
            </svg>

            {/* Legend */}
            <div className="flex items-center justify-center gap-6 mt-4 text-xs flex-wrap">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-emerald-500" />
                <span className="text-muted-foreground">Strong Connectivity</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-teal-500" />
                <span className="text-muted-foreground">Normal Coherence</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-gray-400" />
                <span className="text-muted-foreground">Weak Connection</span>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
