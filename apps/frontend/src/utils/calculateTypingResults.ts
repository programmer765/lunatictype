export function calculateTypingResults(
  correctCharacters: number,
  totalCharacters: number,
  elapsedSeconds: number,
) {
  const minutes = elapsedSeconds / 60
  const charactersPerWord = 5

  return {
    wpm: Math.round(correctCharacters / charactersPerWord / minutes) || 0,
    rawWpm: Math.round(totalCharacters / charactersPerWord / minutes) || 0,
    accuracy: Math.round((correctCharacters / totalCharacters) * 100) || 0,
  }
}
