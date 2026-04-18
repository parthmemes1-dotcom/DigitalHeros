/**
 * Draw Engine
 * Handles both random and algorithm-weighted draw generation.
 * Score range: 1–45 (Stableford format)
 * Draw picks 5 unique numbers from user score pool.
 */

/**
 * Random draw — standard lottery style
 * Picks 5 unique numbers from 1–45
 */
export function randomDraw() {
  const pool = Array.from({ length: 45 }, (_, i) => i + 1)
  const result = []
  while (result.length < 5) {
    const idx = Math.floor(Math.random() * pool.length)
    result.push(pool.splice(idx, 1)[0])
  }
  return result.sort((a, b) => a - b)
}

/**
 * Algorithmic draw — weighted by score frequency across all users
 * @param {number[][]} allUserScores - array of each user's 5 scores
 * @param {'frequent'|'rare'} mode - favour frequent or rare scores
 */
export function algorithmicDraw(allUserScores, mode = 'frequent') {
  const freq = {}
  for (let n = 1; n <= 45; n++) freq[n] = 0
  for (const scores of allUserScores) {
    for (const s of scores) {
      if (s >= 1 && s <= 45) freq[s]++
    }
  }

  // Build weighted pool
  const pool = []
  const maxFreq = Math.max(...Object.values(freq)) || 1
  for (let n = 1; n <= 45; n++) {
    const weight = mode === 'frequent'
      ? Math.round((freq[n] / maxFreq) * 10) + 1
      : Math.round(((maxFreq - freq[n]) / maxFreq) * 10) + 1
    for (let w = 0; w < weight; w++) pool.push(n)
  }

  const result = []
  const used = new Set()
  let attempts = 0
  while (result.length < 5 && attempts < 1000) {
    const pick = pool[Math.floor(Math.random() * pool.length)]
    if (!used.has(pick)) { result.push(pick); used.add(pick) }
    attempts++
  }
  // Fallback to random if pool exhausted
  if (result.length < 5) return randomDraw()
  return result.sort((a, b) => a - b)
}

/**
 * Match user scores against drawn numbers
 * @param {number[]} userScores - user's 5 scores
 * @param {number[]} drawnNumbers - 5 drawn numbers
 * @returns {{ tier: '5'|'4'|'3'|null, matches: number[] }}
 */
export function matchScores(userScores, drawnNumbers) {
  const drawn = new Set(drawnNumbers)
  const matches = userScores.filter(s => drawn.has(s))
  const count = matches.length
  if (count >= 5) return { tier: '5', matches }
  if (count === 4) return { tier: '4', matches }
  if (count === 3) return { tier: '3', matches }
  return { tier: null, matches }
}

/**
 * Calculate prize distribution for a draw
 * @param {number} totalPool - total prize pool £
 * @param {number} jackpotRollover - carried over jackpot £
 * @param {{ tier5: number, tier4: number, tier3: number }} winnerCounts
 * @returns {{ tier5: number, tier4: number, tier3: number, newRollover: number }}
 */
export function calculatePrizes(totalPool, jackpotRollover = 0, winnerCounts) {
  const effective5Pool = totalPool * 0.40 + jackpotRollover
  const pool4 = totalPool * 0.35
  const pool3 = totalPool * 0.25

  const newRollover = winnerCounts.tier5 === 0 ? effective5Pool : 0
  const prize5 = winnerCounts.tier5 > 0 ? effective5Pool / winnerCounts.tier5 : 0
  const prize4 = winnerCounts.tier4 > 0 ? pool4 / winnerCounts.tier4 : 0
  const prize3 = winnerCounts.tier3 > 0 ? pool3 / winnerCounts.tier3 : 0

  return {
    tier5: Math.round(prize5 * 100) / 100,
    tier4: Math.round(prize4 * 100) / 100,
    tier3: Math.round(prize3 * 100) / 100,
    newRollover: Math.round(newRollover * 100) / 100,
  }
}

/**
 * Calculate per-subscriber prize pool contribution
 * @param {number} subscriptionAmount - monthly or yearly amount £
 * @param {boolean} isYearly
 * @param {number} charityPct - charity percentage (0–100)
 */
export function calculateContributions(subscriptionAmount, isYearly, charityPct = 10) {
  const monthly = isYearly ? subscriptionAmount / 12 : subscriptionAmount
  const charityAmount = monthly * (charityPct / 100)
  const prizePoolAmount = monthly - charityAmount
  return {
    monthly: Math.round(monthly * 100) / 100,
    charityAmount: Math.round(charityAmount * 100) / 100,
    prizePoolAmount: Math.round(prizePoolAmount * 100) / 100,
  }
}
