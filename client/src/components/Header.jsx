import React, { useRef } from 'react'
import { useAppContext } from '../context/AppContext'
import { motion } from 'motion/react'

const Header = () => {

  const {setInput, input} = useAppContext()
  const inputRef = useRef()

  const onSubmitHandler = async (e)=>{
     e.preventDefault();
     setInput(inputRef.current.value)
  }

  const onClear = ()=>{
    setInput('')
    inputRef.current.value = ''
  }

  return (
    <div className='relative overflow-hidden pt-20 pb-32 px-6 sm:px-12 xl:px-20'>
      {/* Deep space noise texture */}
      <div className="absolute inset-0 noise-overlay opacity-30"></div>

      {/* Dramatic glow orbs */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-violet-600/20 rounded-full blur-[100px] -z-10 mix-blend-screen pointer-events-none"></div>
      <div className="absolute top-1/3 right-1/4 w-[30rem] h-[30rem] bg-pink-600/10 rounded-full blur-[120px] -z-10 mix-blend-screen pointer-events-none"></div>
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-full h-[500px] bg-gradient-to-t from-violet-900/10 to-transparent -z-10 pointer-events-none"></div>

      <div className='text-center max-w-5xl mx-auto relative z-10'>

        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className='inline-flex items-center gap-3 px-5 py-1.5 mb-10 border border-violet-500/20 bg-violet-500/5 backdrop-blur-md rounded-full text-xs font-bold text-violet-700 uppercase tracking-widest'
        >
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-pink-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-pink-500"></span>
            </span>
            <span>Welcome to the New Era of InkWave</span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          className='font-display text-5xl sm:text-7xl md:text-8xl tracking-tight text-slate-900 mb-6 leading-[1.1]'
        >
          Curated Stories <br className="hidden sm:block" />
          <span className='italic font-light text-slate-500'>for the</span> <span className='text-gradient'>Curious Mind</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className='max-w-2xl mx-auto text-lg sm:text-xl text-slate-500 font-light leading-relaxed mb-12'
        >
          Dive into thought-provoking articles, expert perspectives, and independent voices shaping the future of culture and tech.
        </motion.p>

        <motion.form
          initial={{ opacity: 0, y: 20, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
          onSubmit={onSubmitHandler}
          className='relative flex items-center max-w-2xl mx-auto p-1.5 bg-white/80 backdrop-blur-xl border border-slate-200 rounded-full shadow-[0_0_40px_rgba(124,58,237,0.1)] focus-within:border-violet-500/50 focus-within:shadow-[0_0_40px_rgba(124,58,237,0.2)] transition-all duration-300'
        >
            <div className="pl-6 text-slate-500">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
              </svg>
            </div>
            <input ref={inputRef} type="text" placeholder='Search topics, authors, or keywords...' required className='flex-1 pl-4 pr-6 py-4 bg-transparent outline-none text-slate-900 placeholder-slate-500 font-medium text-lg'/>
            <button type="submit" className='btn-gradient px-8 py-4 rounded-full font-bold uppercase tracking-wider text-sm'>
              Explore
            </button>
        </motion.form>

      </div>

      <div className='text-center min-h-[50px] mt-8'>
        {
        input && (
          <motion.button
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            onClick={onClear}
            className='inline-flex items-center gap-2 border border-slate-700 bg-slate-800/50 backdrop-blur-md text-slate-600 font-semibold text-xs py-2.5 px-5 rounded-full hover:bg-slate-700/50 hover:text-slate-900 transition-colors cursor-pointer uppercase tracking-widest'
          >
            Clear Search
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
              <path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z" />
            </svg>
          </motion.button>
        )
        }
      </div>

    </div>
  )
}

export default Header
