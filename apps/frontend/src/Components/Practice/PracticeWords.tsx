import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useGetRandomWordFromServer } from '../../server/router/getDataFromServer'
import Loading from '../Loading'
import { motion } from 'framer-motion'
import { ErrorAlert } from '@repo/ui'
import { ErrorCodes, ErrorState } from '@repo/types'


interface CharState {
  char: string
  isAdded: boolean
  isTyped: boolean
  isCorrect: boolean
  typed: string
}

interface PracticeWordsProps {
  charactersTyped: React.MutableRefObject<number>
  totalCharactersTyped: React.MutableRefObject<number>
  errorsMade: React.MutableRefObject<number>
  setIsStarted: (started: boolean) => void
  isStarted: boolean
}


const PracticeWords : React.FC<PracticeWordsProps> = ({ charactersTyped, totalCharactersTyped, errorsMade, setIsStarted, isStarted }) => {

  const getRandomWordsFromServer = useGetRandomWordFromServer()

  const [loading, setLoading] = useState<boolean>(true)
  const [error, setError] = useState<ErrorState>({ showAlert: false, message: "", code: ErrorCodes.UNKNOWN_ERROR, home: false, refresh: false })
  const [cursorPosition, setCursorPosition] = useState<{x: number, y: number}>({x: 0, y: 0})
  const [chars, setChars] = useState<CharState[]>([])
  const [index, setIndex] = useState<number>(0)
  const [currentLine, setCurrentLine] = useState<number>(0)
  const [lineHeight, setLineHeight] = useState<number>(0)
  const [skipFirstLine, setSkipFirstLine] = useState<boolean>(true)
  const [lineStarts, setLineStarts] = useState<{index: number, top: number}[]>([])

  const containerRef = useRef<HTMLDivElement>(null)
  const textRef = useRef<HTMLDivElement>(null)
  const characterRef = useRef<(HTMLSpanElement | null)[]>(Array(chars.length).fill(null))

  const updateLineStarts = useCallback(() => {
    requestAnimationFrame(() => {
      const textEl = textRef.current
      if(!textEl) return
      const rect = textEl.getBoundingClientRect()
      const newLineStarts: {index: number, top: number}[] = []
      let lastTop : number | null = null

      for(let i = 0; i < characterRef.current.length; i++) {
        const char = characterRef.current[i]
        if(!char) continue
        const top = Math.round(char.getBoundingClientRect().top - rect.top)
        if(lastTop === null || Math.abs(top - lastTop) > 5) {
          newLineStarts.push({index: i, top: top})
          lastTop = top
        }
      }
      setLineStarts(newLineStarts)
    })
  }, [])

  const updateCursorPosition = useCallback((index : number) => {
    if(characterRef.current[index] === null || textRef.current === null) return
    const char = characterRef.current[index]
    const textContainer = textRef.current
    if(char) {
      const charRect = char.getBoundingClientRect()
      const containerRect = textContainer.getBoundingClientRect()

      const left = charRect.left - containerRect.left
      const top = charRect.top - containerRect.top + charRect.height / 6

      setCursorPosition({ x: left, y: top })

    } else if(index === 0) {
      setCursorPosition({x: 0, y: 0})
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [characterRef])

  const increaseCurrentLine = useCallback((index: number) => {
    requestAnimationFrame(() => {
      const char = characterRef.current[index + 1]
      const prevChar = characterRef.current[index]
      if(char && prevChar) {
        const prevTop = Math.round(prevChar.getBoundingClientRect().top)
        const currentTop = Math.round(char.getBoundingClientRect().top)
        if(currentTop > prevTop) {
          if(skipFirstLine) {
            setSkipFirstLine(false)
            return
          }
          setCurrentLine((currentLine) => Math.min(currentLine + 1, Math.max(0, lineStarts.length - 1)))
          updateLineStarts()
        }
      }
    })
  }, [characterRef, lineStarts, skipFirstLine])
  
  const decreaseCurrentLine = useCallback((index: number) => {
    requestAnimationFrame(() => {
        const char = characterRef.current[index - 1]
        const nextChar = characterRef.current[index]
        if(char && nextChar) {
          const nextTop = nextChar.getBoundingClientRect().top
          const currentTop = char.getBoundingClientRect().top
          if(currentTop < nextTop) {
            // console.log(currentLine)
            if(currentLine === 0) {
              setSkipFirstLine(true)
            }
            setCurrentLine((currentLine) => Math.max(currentLine - 1, 0))
            updateLineStarts()
          }
        }
    })
  }, [characterRef, currentLine])

  useEffect(() => {
    if(getRandomWordsFromServer.isLoading === true) {
      setLoading(true)
      return
    }
    if(getRandomWordsFromServer.isError === true) {
      setLoading(false)
      // alert("Server Error: Unable to fetch words. Please try again later.")
      // ErrorAlert({message: "Server Error: Unable to fetch words. Please try again later."})
      setError({
        showAlert: true,
        message: "Server Error: Unable to fetch words. Please try again later.",
        code: ErrorCodes.SERVER_ERROR,
        home: true,
        refresh: false
      })
      return
    }
    const words: string[] = getRandomWordsFromServer.data ? getRandomWordsFromServer.data : [""]
    
    const sentence : string = words.join(' ')

    setChars(sentence.split('').map((char) => ({
      char: char,
      isAdded: false,
      isTyped: false,
      isCorrect: false,
      typed: ''
    })))
    
    setIndex(0)
    
    // Don't set loading to false here - let useLayoutEffect handle it after layout is ready
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [getRandomWordsFromServer.isLoading])

  useLayoutEffect(() => {
    if (chars.length === 0) return
    
    
    // Only remove loading after layout is calculated
    requestAnimationFrame(() => {
      const first = characterRef.current[0]
      if(first) {
        const rect = first.getBoundingClientRect()
        setLineHeight(rect.height)
      }
      updateLineStarts()
      setLoading(false)
    })
  }, [chars])

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {

      const { ctrlKey, metaKey, shiftKey } = e
      if(ctrlKey || metaKey || shiftKey) return
      if(e.key.length === 1) {

        if(isStarted === false) {
          setIsStarted(true)
        }
        
        chars[index].isTyped = true
        chars[index].typed = e.key

        // Update total characters typed count
        totalCharactersTyped.current += 1
        
        if(chars[index].char === e.key) {
          chars[index].isCorrect = true
        }
        else if (chars[index].char === ' ') {
          const char : CharState = {
            char: e.key,
            isAdded: true,
            isTyped: true,
            isCorrect: false,
            typed: e.key
          }
          chars.splice(index, 0, char)
        }
        setIndex(index + 1)

        // Update correct characters typed count
        if (chars[index].isCorrect === true) {
          charactersTyped.current += 1
        }
        
        // Check if we need to scroll to the next line
        increaseCurrentLine(index)

        // if error made increment error count
        if(chars[index].isCorrect === false) {
          errorsMade.current += 1
        }
      }
      else if(e.key === 'Backspace') {
        if(index === 0) return

        if(chars[index - 1].isAdded) {
          chars.splice(index - 1, 1)
        }
        else {
          chars[index - 1].isTyped = false
          chars[index - 1].typed = ''
          chars[index - 1].isCorrect = false
        }
        setIndex(index - 1)

        // Update total characters typed count
        totalCharactersTyped.current += 1

        // Check if we need to scroll to the previous line
        decreaseCurrentLine(index)
      }
    }


    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chars, index])

  useEffect(() => {
    requestAnimationFrame(() => updateCursorPosition(index))
    updateLineStarts()
  }, [index])

  useEffect(() => {
    // updateCursorPosition(index)

    const handleResize = () => {
      if(characterRef.current[0]) {
        const rect = characterRef.current[0].getBoundingClientRect()
        setLineHeight(rect.height)
      }
      updateLineStarts()
      requestAnimationFrame(() => updateCursorPosition(index))
    }

    window.addEventListener('resize', handleResize)
    return () => {
      window.removeEventListener('resize', handleResize)
    }
  }, [index])


  const getCharColor = (char: CharState) => {
    if(char.isTyped) {
      if(char.isCorrect) {
        return 'text-white'
      }
      else {
        return 'text-red-500'
      }
    }
    return 'text-gray-500'
  }

  const computeTranslateY = () => {
    if(!lineStarts || lineStarts.length === 0) return 0
    const top = lineStarts[0].top
    const target = lineStarts[Math.min(currentLine, lineStarts.length - 1)]?.top || top
    return target - top
  }

  const translateY = computeTranslateY()



  if (loading) {
    return <Loading />
  }


  return (
    <motion.div
      initial='hidden'
      animate='visible'
      variants={{
        hidden: { opacity: 0 },
        visible: { opacity: 1 }
      }}
      transition={{ duration: 1 }}
      className='relative'
    >
      { error.showAlert && <ErrorAlert message={error.message} setError={setError} home={error.home} refresh={error.refresh} /> }
      <div className='h-[30vh] flex items-center'>
        <div 
          ref={containerRef} 
          className={`relative flex flex-wrap text-justify overflow-hidden transition-opacity duration-200 ${loading ? 'opacity-0' : 'opacity-100'}`}
          style={{ height: lineHeight * 3.5 || '26vh' }}
        >
          <div 
            ref={textRef} 
            className='mx-2 text-[2.75rem] tracking-widest transition-transform duration-300 ease-in-out'
            style={{ transform: `translateY(-${translateY}px)`}}
          >
          <div 
            className='absolute inline-block w-[2px] h-12 bg-[#FFBF00] transition-transform duration-300 ease-in-out animate-blink align-middle'
            style={{ transform: `translate(${cursorPosition.x}px, ${cursorPosition.y}px)`}}
          />
          {
            chars.map((char, index) => (
              <span 
                ref={(el) => characterRef.current[index] = el} 
                key={index} 
                className={`${getCharColor(char)} transition-all duration-500 ease-in-out`}
              >
                {char.char}
              </span>
            ))
          }
          </div>
        </div>
      </div>
    </motion.div>
  )
}

export default PracticeWords