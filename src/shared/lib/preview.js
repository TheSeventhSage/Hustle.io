export const IS_PREVIEW = import.meta.env.DEV && import.meta.env.VITE_PREVIEW !== 'false'

const SCENARIO_KEY = 'hustle_sample_scenario'

// Set with ?sample=empty, removed or full.
export function getSampleScenario() {
  if (!IS_PREVIEW) return 'full'

  const requested = new URLSearchParams(window.location.search).get('sample')
  if (requested) sessionStorage.setItem(SCENARIO_KEY, requested)
  return requested || sessionStorage.getItem(SCENARIO_KEY) || 'full'
}

export function assertPreview() {
  if (!IS_PREVIEW) throw new Error("This isn't available yet.")
}

export const sampleDelay = (ms = 500) => new Promise((resolve) => { setTimeout(resolve, ms) })
