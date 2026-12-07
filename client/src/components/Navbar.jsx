import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAppContext } from '../context/AppContext';

const Navbar = () => {
  const {navigate, user, token, logout} = useAppContext()
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', handler)
    return () => window.removeEventListener('scroll', handler)
  }, [])

  return (
    <nav className={`sticky top-0 z-50 flex justify-between items-center py-4 px-6 sm:px-12 xl:px-20 transition-all duration-500 ${scrolled ? 'glassmorphism shadow-lg shadow-black/30' : 'bg-transparent border-b border-white/0'}`}>

      {/* Logo */}
      <div onClick={() => navigate('/')} className='flex items-center gap-3 cursor-pointer group'>
        <div className='relative w-9 h-9'>
          <div className='absolute inset-0 rounded-xl bg-gradient-to-br from-violet-500 to-pink-500 blur-sm opacity-60 group-hover:opacity-90 transition-opacity'></div>
          <div className='relative w-9 h-9 rounded-xl bg-gradient-to-br from-violet-600 to-pink-600 flex items-center justify-center'>
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="white" className="w-4.5 h-4.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25H12" />
            </svg>
          </div>
        </div>
        <div>
          <span className='text-xl font-black text-slate-900 tracking-tight'>Ink<span className='text-gradient'>Wave</span></span>
        </div>
      </div>

      {/* Center nav links */}
      <div className='hidden md:flex items-center gap-8'>
        {['Stories', 'Topics', 'Writers'].map(item => (
          <a key={item} href="#" className='text-sm font-medium text-slate-500 hover:text-slate-900 transition-colors relative group'>
            {item}
            <span className='absolute -bottom-0.5 left-0 w-0 h-px bg-gradient-to-r from-violet-500 to-pink-500 group-hover:w-full transition-all duration-300'></span>
          </a>
        ))}
      </div>

      {/* CTA */}
      <div className='flex items-center gap-4'>
        {user ? (
          <div className='flex items-center gap-6'>
            <button
              onClick={() => navigate('/create')}
              className='text-sm font-medium text-slate-900 bg-violet-600/20 hover:bg-violet-600/40 px-4 py-2 rounded-full border border-violet-500/30 transition-colors'
            >
              Write
            </button>
            <div onClick={() => navigate('/profile')} className='flex items-center gap-2 cursor-pointer hover:opacity-80 transition-opacity'>
              <img src={user.avatar} alt={user.name} className='w-9 h-9 rounded-full object-cover border border-violet-500/50' />
              <span className='text-sm font-medium text-slate-900 hidden sm:block'>{user.name.split(' ')[0]}</span>
            </div>
            <button
              onClick={logout}
              className='text-sm font-medium text-slate-500 hover:text-slate-900 transition-colors'
            >
              Sign Out
            </button>
          </div>
        ) : (
          <button
            onClick={() => navigate(token ? '/admin' : '/auth')}
            className='relative group cursor-pointer'
          >
            <div className='absolute -inset-0.5 bg-gradient-to-r from-violet-600 to-pink-600 rounded-full blur opacity-60 group-hover:opacity-100 transition-opacity'></div>
            <div className='relative flex items-center gap-2 bg-slate-50 rounded-full px-6 py-2.5 text-sm font-bold text-slate-900 border border-violet-500/30'>
              <span>{token ? 'Dashboard' : 'Sign In'}</span>
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform">
                <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
              </svg>
            </div>
          </button>
        )}
      </div>

    </nav>
  )
}

export default Navbar
