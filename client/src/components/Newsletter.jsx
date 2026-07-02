import React from 'react'

const Newsletter = () => {
  return (
    <div className='max-w-5xl mx-auto px-6 py-20 mb-10'>
      <div className='bg-indigo-50 rounded-3xl p-10 md:p-16 text-center relative overflow-hidden border border-indigo-100'>
        {/* Soft blob */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-200 rounded-full mix-blend-multiply filter blur-3xl opacity-50 -z-10 translate-x-1/2 -translate-y-1/2"></div>
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-purple-200 rounded-full mix-blend-multiply filter blur-3xl opacity-50 -z-10 -translate-x-1/2 translate-y-1/2"></div>
        
        <h2 className='text-3xl md:text-4xl font-bold text-slate-800 mb-4'>Subscribe to our newsletter</h2>
        <p className='text-slate-600 mb-10 max-w-lg mx-auto text-lg'>Get the latest stories, insights, and updates delivered straight to your inbox.</p>

        <form className='flex flex-col sm:flex-row gap-3 max-w-lg mx-auto bg-white p-2 rounded-xl shadow-sm border border-slate-200'>
          <input
            className='w-full px-4 py-2 outline-none text-slate-700 bg-transparent text-sm'
            type="email"
            placeholder='Enter your email address'
            required
          />
          <button type='submit' className='btn-primary px-6 py-2.5 rounded-lg text-sm whitespace-nowrap'>
            Subscribe
          </button>
        </form>
        <p className="text-xs text-slate-500 mt-5 font-medium">We care about your data. Unsubscribe anytime.</p>
      </div>
    </div>
  )
}

export default Newsletter
