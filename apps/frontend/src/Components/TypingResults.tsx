import React from 'react'
import { motion } from 'framer-motion'
import { AreaChart } from "recharts"

import type { calculateTypingResults } from '../utils/calculateTypingResults'

interface TypingResultsProps {
  results: ReturnType<typeof calculateTypingResults>
}

const TypingResults: React.FC<TypingResultsProps> = () => {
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
      />
    </motion.div>
  )
}

export default TypingResults