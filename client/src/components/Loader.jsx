import React from 'react'

const Loader = () => {
  return (
    <div className='flex flex-col justify-center items-center h-screen bg-[#080b14] gap-6'>
      <div className='relative w-20 h-20 flex items-center justify-center'>
        {/* Outer glow ring */}
        <div className='absolute inset-0 rounded-full border border-violet-500/20 pulse-ring'></div>
        {/* Inner spinner */}
        <div className='absolute w-12 h-12 animate-spin rounded-full border-2 border-transparent border-t-pink-500 border-r-violet-500'></div>
        {/* Center dot */}
        <div className='w-2 h-2 rounded-full bg-white blur-[1px] shadow-[0_0_10px_white]'></div>
      </div>
      <p className='text-xs font-bold text-violet-400 uppercase tracking-[0.3em] animate-pulse'>Initializing</p>
    </div>
  )
}

export default Loader
