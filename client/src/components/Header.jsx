import React, { useRef } from 'react'
import { useAppContext } from '../context/AppContext'

const Header = () => {

  const {setInput, input} = useAppContext()
  const inputRef = useRef()

  const onSubmitHandler = async (e)=>{
     e.preventDefault();
     setInput(inputRef.current.value)
  }

  const onClear = ()=>{
    setInput('')
    if (inputRef.current) inputRef.current.value = ''
  }

  return (
    <div className='relative overflow-hidden bg-slate-50 border-b border-slate-200'>
      {/* Soft background pattern */}
      <div className="absolute inset-0 opacity-[0.03] bg-[radial-gradient(#4f46e5_1px,transparent_1px)] [background-size:16px_16px]"></div>
      
      <div className='relative z-10 py-24 px-6 sm:px-12 xl:px-20 max-w-4xl mx-auto text-center'>
        
        <div className="inline-block px-3 py-1 mb-6 rounded-full bg-indigo-100 text-indigo-700 font-semibold text-xs tracking-wide">
          A modern space for thinkers
        </div>

        <h1 className='text-4xl sm:text-5xl md:text-6xl font-extrabold text-slate-800 tracking-tight mb-6 leading-tight'>
          Read, write, and <span className="text-indigo-600">inspire.</span>
        </h1>

        <p className='text-lg sm:text-xl text-slate-500 mb-10 max-w-2xl mx-auto leading-relaxed'>
          Dive into thought-provoking articles, expert perspectives, and independent voices shaping the future.
        </p>

        <form onSubmit={onSubmitHandler} className='flex flex-col sm:flex-row items-center gap-3 max-w-lg mx-auto bg-white p-2 rounded-xl shadow-sm border border-slate-200'>
            <div className="pl-4 text-slate-400">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
              </svg>
            </div>
            <input ref={inputRef} type="text" placeholder='Search articles...' required className='w-full px-2 py-2 outline-none text-slate-700 bg-transparent text-base'/>
            <button type="submit" className='w-full sm:w-auto btn-primary px-6 py-2.5 rounded-lg whitespace-nowrap'>
              Search
            </button>
        </form>

        <div className='mt-6 min-h-[40px]'>
          {input && (
            <button onClick={onClear} className='text-sm text-slate-500 hover:text-indigo-600 font-medium transition-colors'>
              Clear search results
            </button>
          )}
        </div>

      </div>
    </div>
  )
}

export default Header
