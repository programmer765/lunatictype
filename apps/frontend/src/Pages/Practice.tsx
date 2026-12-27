// eslint-disable-next-line @typescript-eslint/no-unused-vars
import React, { useRef, useState } from 'react'
import PracticeWords from '../Components/Practice/PracticeWords'
import PracticeType from '../Components/Practice/PracticeType'
import RefreshWords from '../Components/RefreshWords'
import TypingResults from '../Components/TypingResults'

const Practice : React.FC = () => {

  const [componentKey, setComponentKey] = useState<number>(0)
  const [isCompleted, setIsCompleted] = useState<boolean>(false)
  const [isStarted, setIsStarted] = useState<boolean>(false)
  const charactersTyped = useRef<number>(0)
  const totalCharactersTyped = useRef<number>(0)
  const errorsMade = useRef<number>(0)
  // per second record of characters typed and total characters typed and errors made
  const wpmPerSecond = useRef<number[]>([])
  const rawWpmPerSecond = useRef<number[]>([])
  const errorsMadePerSecond = useRef<number[]>([])
  const timeTaken = useRef<number>(0) // in seconds


  const handleReload = () => {
    charactersTyped.current = 0
    totalCharactersTyped.current = 0
    timeTaken.current = 0
    errorsMadePerSecond.current = []
    setComponentKey(prevKey => 1 - prevKey)
    setIsCompleted(false)
    setIsStarted(false)
  }

  if(isStarted) {
    setTimeout(() => {
      wpmPerSecond.current.push(charactersTyped.current)
      rawWpmPerSecond.current.push(totalCharactersTyped.current)
    }, 1000)


  }

  return (
    <div className='px-10'>
      <div className='my-10'>
        <PracticeType key={componentKey} setIsCompleted={setIsCompleted} timeTaken={timeTaken} isStarted={isStarted} setIsStarted={setIsStarted} />
      </div>
      <div className='py-10'>
        { 
          isCompleted ? 
          <TypingResults wpmPerSecond={wpmPerSecond} rawWpmPerSecond={rawWpmPerSecond} errorsMadePerSecond={errorsMadePerSecond} timeTaken={timeTaken} errorsMade={errorsMade} />
          :
          <PracticeWords key={componentKey} charactersTyped={charactersTyped} totalCharactersTyped={totalCharactersTyped} errorsMade={errorsMade} setIsStarted={setIsStarted} isStarted={isStarted} />
        }
      </div>
      <div className='py-10'>
        <RefreshWords onReloadClick={handleReload} isStarted={isStarted} />
      </div>
    </div>
  )
}

export default Practice