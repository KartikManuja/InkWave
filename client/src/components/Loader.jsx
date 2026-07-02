import React from 'react'

const Loader = () => {
  return (
    <div className='flex flex-col justify-center items-center h-screen gap-4 bg-slate-50'>
      <div className='w-10 h-10 rounded-full border-4 border-indigo-100 border-t-indigo-600 animate-spin shadow-sm'></div>
      <p className="text-sm font-medium text-slate-500">Loading...</p>
    </div>
  )
}

export default Loader
