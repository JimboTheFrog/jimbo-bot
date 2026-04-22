import Markov from 'markov-strings'
import { CORPUS } from './corpus'

const markov = new Markov({ stateSize: 2 })
markov.addData(CORPUS)

export function generateReply(): string {
  try {
    const result = markov.generate({
      maxTries: 200,
      filter: (result) =>
        result.score >= 5 && result.string.split(' ').length >= 5,
    })
    return `${result.string} 🐸`
  } catch {
    // Corpus too small to satisfy filter — return a random seed sentence
    return `${CORPUS[Math.floor(Math.random() * CORPUS.length)]} 🐸`
  }
}
