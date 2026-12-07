import React from 'react'

const Newsletter = () => {
  return (
    <div className='px-6 sm:px-12 xl:px-20 my-32 relative'>
      <div className='relative overflow-hidden rounded-3xl bg-slate-100 border border-slate-200 py-20 px-8 md:px-20 text-center mx-auto max-w-6xl'>

        {/* Decorative elements */}
        <div className="absolute top-0 right-0 w-full h-full bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-violet-900/20 via-transparent to-transparent pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 w-full h-full bg-[radial-gradient(ellipse_at_bottom_left,_var(--tw-gradient-stops))] from-pink-900/10 via-transparent to-transparent pointer-events-none"></div>
        <div className="absolute inset-0 noise-overlay opacity-20 pointer-events-none"></div>

        <div className="relative z-10">
          <h2 className='font-display text-4xl md:text-6xl text-slate-900 mb-6'>Join the <span className='italic font-light text-slate-500'>Vanguard</span></h2>
          <p className='text-lg text-slate-500 font-light max-w-xl mx-auto mb-10'>
            Receive our weekly dispatch of the most compelling stories, deep dives, and perspectives.
          </p>

          <form className='flex flex-col sm:flex-row items-center justify-center max-w-lg mx-auto w-full gap-3'>
            <input
              className='w-full sm:w-auto flex-1 bg-slate-50 border border-slate-200 rounded-full px-6 py-4 outline-none text-slate-900 placeholder-slate-500 focus:border-violet-500/50 transition-all font-light'
              type="email"
              placeholder='Your email address'
              required
            />
            <button type='submit' className='w-full sm:w-auto bg-white text-black hover:bg-slate-200 px-8 py-4 rounded-full font-bold uppercase tracking-wider text-sm transition-colors'>
              Subscribe
            </button>
          </form>
          <p className="text-xs text-slate-500 font-light mt-6 tracking-wide">No spam. Unsubscribe anytime.</p>
        </div>
      </div>
    </div>
  )
}

export default Newsletter
