import React, { useRef, useState } from 'react'
import PracticeWords from '../Components/Practice/PracticeWords'
import PracticeType from '../Components/Practice/PracticeType'
import RefreshWords from '../Components/RefreshWords'
import { calculateTypingResults } from '../utils/calculateTypingResults'
import TypingResults from '../Components/TypingResults'

const Practice : React.FC = () => {

  const [componentKey, setComponentKey] = useState<number>(0)
  const [isCompleted, setIsCompleted] = useState<boolean>(false)
  const [isStarted, setIsStarted] = useState<boolean>(false)
  const charactersTyped = useRef<number>(0)
  const totalCharactersTyped = useRef<number>(0)
  const errorsMade = useRef<number>(0)
  // Each sample stores cumulative character counts.
  const correctSamples = useRef<number[]>([])
  const totalSamples = useRef<number[]>([])
  const timeTaken = useRef<number>(0) // in seconds

  const handleReload = () => {
    charactersTyped.current = 0
    totalCharactersTyped.current = 0
    timeTaken.current = 0
    setComponentKey(prevKey => 1 - prevKey)
    setIsCompleted(false)
    setIsStarted(false)
  }

  if(isStarted) {
    setTimeout(() => {
      correctSamples.current.push(charactersTyped.current)
      totalSamples.current.push(totalCharactersTyped.current)
    }, 1000)
  }

  return (
    <div className='px-10'>
      <div className='my-10'>
        <PracticeType key={componentKey} setIsCompleted={setIsCompleted} timeTaken={timeTaken} isStarted={isStarted} setIsStarted={setIsStarted} />
      </div>
      <div className='py-10'>
        {isCompleted ? (
          <TypingResults
            results={calculateTypingResults(
              correctSamples.current[correctSamples.current.length - 1],
              totalSamples.current[totalSamples.current.length - 1],
              timeTaken.current,
            )}
          />
        ) : (
          <PracticeWords
            key={componentKey}
            charactersTyped={charactersTyped}
            totalCharactersTyped={totalCharactersTyped}
            errorsMade={errorsMade}
            setIsStarted={setIsStarted}
            isStarted={isStarted}
          />
        )}
      </div>
      <div className='py-10'>
        <RefreshWords onReloadClick={handleReload} isStarted={isStarted} />
      </div>
    </div>
  )
}

export default Practice