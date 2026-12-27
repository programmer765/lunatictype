import React from 'react'
import { motion } from 'framer-motion'
import { AreaChart } from "recharts"


interface TypingResultsProps {
  wpmPerSecond: React.MutableRefObject<number[]>
  rawWpmPerSecond: React.MutableRefObject<number[]>
  errorsMadePerSecond: React.MutableRefObject<number[]>
  timeTaken: React.MutableRefObject<number>
  errorsMade: React.MutableRefObject<number>
}


const TypingResults : React.FC<TypingResultsProps> = ({ wpmPerSecond, rawWpmPerSecond, errorsMadePerSecond, timeTaken, errorsMade }) => {

  const timetakenInMinutes = timeTaken.current / 60
  const rawwpm = Math.round((rawWpmPerSecond.current[rawWpmPerSecond.current.length - 1] / 5) / timetakenInMinutes) || 0
  const wpm = Math.round((wpmPerSecond.current[wpmPerSecond.current.length - 1] / 5) / timetakenInMinutes) || 0
  const accuracy = Math.round((wpmPerSecond.current[wpmPerSecond.current.length - 1] / rawWpmPerSecond.current[rawWpmPerSecond.current.length - 1]) * 100) || 0
  console.log(wpmPerSecond, rawWpmPerSecond, errorsMade)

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
      <AreaChart
        className='w-full max-w-[700px] max-h-[70vh] aspect-[1.618] mt-3'
        responsive
        // data={}
      >

      </AreaChart>
    </motion.div>
  )
}

export default TypingResults