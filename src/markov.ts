import { CORPUS } from './corpus'

// Bigram (stateSize=2) Markov chain — no external dependencies
const STARTS: string[] = []
const CHAIN: Map<string, string[]> = new Map()

function train(sentences: string[]): void {
  for (const sentence of sentences) {
    const words = sentence.split(/\s+/)
    if (words.length < 3) continue
    STARTS.push(`${words[0]} ${words[1]}`)
    for (let i = 0; i < words.length - 2; i++) {
      const key = `${words[i]} ${words[i + 1]}`
      if (!CHAIN.has(key)) CHAIN.set(key, [])
      CHAIN.get(key)!.push(words[i + 2])
    }
  }
}

train(CORPUS)

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]
}

export function generateReply(): string {
  let key = pick(STARTS)
  const words = key.split(' ')

  for (let i = 0; i < 40; i++) {
    const next = CHAIN.get(key)
    if (!next) break
    const word = pick(next)
    words.push(word)
    key = `${words[words.length - 2]} ${words[words.length - 1]}`
  }

  if (words.length < 5) {
    return `${pick(CORPUS)} 🐸`
  }

  return `${words.join(' ')} 🐸`
}
