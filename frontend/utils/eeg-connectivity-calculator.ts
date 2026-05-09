// EEG electrode names in order (16 channels)
export const ELECTRODE_NAMES = [
  "Fp1", "Fp2", "F7", "F3", "Fz", "F4", "F8", "T3",
  "C3", "Cz", "C4", "T4", "T5", "P3", "Pz", "P4"
] as const

export const PREDEFINED_CONNECTIONS = [
  { from: "Fp1", to: "Fp2" },
  { from: "F3", to: "F4" },
  { from: "C3", to: "C4" },
  { from: "P3", to: "P4" },
  { from: "F3", to: "C3" },
  { from: "F4", to: "C4" },
  { from: "C3", to: "P3" },
  { from: "C4", to: "P4" },
  { from: "Fz", to: "Cz" },
  { from: "Cz", to: "Pz" },
  { from: "Fp1", to: "F3" },
  { from: "Fp2", to: "F4" },
  { from: "T3", to: "C3" },
  { from: "T4", to: "C4" },
  { from: "P3", to: "P4" },
  { from: "P4", to: "P4" }
]

export interface ConnectivityData {
  nodeAbnormalities: Record<string, number>
  edgeCoherences: Record<string, number>
}

export function calculateNodeAbnormality(electrodeValue: number): number {
  // Normalize electrode value to abnormality score (0-1)
  // Input: normalized EEG value (-1 to 1 range after backend normalization)
  // Output: abnormality score where 0 = normal, 1 = highly abnormal

  // Use absolute value as abnormality indicator
  // Values closer to 0 are normal, values closer to ±1 are abnormal
  const abnormality = Math.abs(electrodeValue)

  // Clamp to 0-1 range
  return Math.min(1, Math.max(0, abnormality))
}

export function calculateCoherence(
  electrode1Value: number,
  electrode2Value: number
): number {
  // Calculate coherence between two electrodes (0-1 scale)
  // Higher values indicate stronger synchronization/connection

  // Use normalized Euclidean distance: coherence = 1 - distance
  // Electrodes with similar values have high coherence
  const distance = Math.abs(electrode1Value - electrode2Value)

  // Normalize distance to 0-1 range (max distance is 2 for normalized values in [-1, 1])
  const normalizedDistance = Math.min(1, distance / 2)

  // Coherence is inverse of distance
  const coherence = 1 - normalizedDistance

  return Math.min(1, Math.max(0, coherence))
}

export function getColorForAbnormality(abnormality: number): string {
  // Map abnormality score (0-1) to color
  // Green (0) -> Yellow (0.5) -> Red (1)

  const clamped = Math.min(1, Math.max(0, abnormality))

  if (clamped < 0.33) {
    // Green zone: normal
    return "#10b981" // emerald-500
  } else if (clamped < 0.67) {
    // Yellow zone: borderline
    return "#eab308" // yellow-500
  } else {
    // Red zone: abnormal
    return "#ef4444" // red-500
  }
}

export function getColorForCoherence(coherence: number): string {
  // Map coherence strength (0-1) to color
  // Gray (0, weak) -> Teal (0.4-0.7, moderate) -> Emerald (1, strong)

  const clamped = Math.min(1, Math.max(0, coherence))

  if (clamped < 0.4) {
    // Gray: weak connection
    return "#9ca3af" // gray-400
  } else if (clamped < 0.7) {
    // Teal: moderate connection
    return "#14b8a6" // teal-500
  } else {
    // Emerald: strong connection
    return "#10b981" // emerald-500
  }
}

export function formatConnectivityData(eegChannels: number[]): ConnectivityData {
  // Main function to calculate all connectivity metrics from raw EEG data
  // Input: array of 16 electrode values
  // Output: node abnormalities and edge coherences

  if (!eegChannels || eegChannels.length !== 16) {
    throw new Error("Expected exactly 16 electrode values")
  }

  const nodeAbnormalities: Record<string, number> = {}
  const edgeCoherences: Record<string, number> = {}

  // Calculate node abnormalities
  ELECTRODE_NAMES.forEach((name, index) => {
    nodeAbnormalities[name] = calculateNodeAbnormality(eegChannels[index])
  })

  // Calculate edge coherences
  PREDEFINED_CONNECTIONS.forEach((conn) => {
    const fromIndex = ELECTRODE_NAMES.indexOf(conn.from)
    const toIndex = ELECTRODE_NAMES.indexOf(conn.to)

    if (fromIndex !== -1 && toIndex !== -1) {
      const coherence = calculateCoherence(
        eegChannels[fromIndex],
        eegChannels[toIndex]
      )
      const key = `${conn.from}-${conn.to}`
      edgeCoherences[key] = coherence
    }
  })

  return {
    nodeAbnormalities,
    edgeCoherences
  }
}
