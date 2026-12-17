import type { SteamGame } from '../types/steam'

export type GpuTier = 'low' | 'mid' | 'high' | 'ultra'

export interface PcSpecs {
  ramGb: number
  gpuTier: GpuTier
}

export interface CompatResult {
  status: 'good' | 'ok' | 'low'
  minRamGb: number | null
  recRamGb: number | null
}

function parseRamGb(reqText?: string): number | null {
  if (!reqText) return null
  const match = reqText.match(/Memory:\s*(\d+)\s*GB/i) || reqText.match(/(\d+)\s*GB\s*RAM/i)
  return match ? Number(match[1]) : null
}

const GPU_RANK: Record<GpuTier, number> = {
  low: 1,
  mid: 2,
  high: 3,
  ultra: 4,
}

export function checkGameCompatibility(game: SteamGame, specs: PcSpecs): CompatResult {
  const minRamGb = parseRamGb(game.pc_requirements?.minimum)
  const recRamGb = parseRamGb(game.pc_requirements?.recommended) ?? (minRamGb ? minRamGb + 4 : null)

  if (minRamGb !== null && specs.ramGb < minRamGb) {
    return { status: 'low', minRamGb, recRamGb }
  }

  const targetGpu =
    minRamGb !== null && minRamGb >= 16 ? 3 : minRamGb !== null && minRamGb >= 8 ? 2 : 1
  const userGpu = GPU_RANK[specs.gpuTier] ?? 2

  if (recRamGb !== null && specs.ramGb >= recRamGb && userGpu >= targetGpu) {
    return { status: 'good', minRamGb, recRamGb }
  }
  if (minRamGb === null && userGpu >= 2) {
    return { status: 'good', minRamGb, recRamGb }
  }
  return { status: 'ok', minRamGb, recRamGb }
}
