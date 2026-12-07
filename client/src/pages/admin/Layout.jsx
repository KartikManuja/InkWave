import React from 'react'
import { Outlet } from 'react-router-dom'
import Sidebar from '../../components/admin/Sidebar'
import { useAppContext } from '../../context/AppContext'

const Layout = () => {

    const {axios, setToken, navigate} = useAppContext()

    const logout = ()=>{
        localStorage.removeItem('token');
        axios.defaults.headers.common['Authorization'] = null;
        setToken(null)
        navigate('/')
    }

  return (
    <div className='bg-slate-50 min-h-screen flex flex-col text-slate-900'>
      <header className='flex items-center justify-between py-3 h-[72px] px-6 border-b border-slate-200 bg-white/80 backdrop-blur-md z-20'>
        {/* Brand */}
        <div onClick={()=> navigate('/')} className='flex items-center gap-3 cursor-pointer group'>
          <div className='relative w-8 h-8'>
            <div className='absolute inset-0 rounded-xl bg-gradient-to-br from-violet-500 to-pink-500 blur-sm opacity-60'></div>
            <div className='relative w-8 h-8 rounded-xl bg-gradient-to-br from-violet-600 to-pink-600 flex items-center justify-center'>
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="white" className="w-4 h-4">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25H12" />
              </svg>
            </div>
          </div>
          <div className='flex flex-col'>
            <span className='text-lg font-black tracking-tight leading-none'>Ink<span className='text-gradient'>Wave</span></span>
            <span className='text-[10px] font-bold text-slate-500 uppercase tracking-widest'>Command Center</span>
          </div>
        </div>

        <button onClick={logout} className='text-xs font-bold px-5 py-2 border border-slate-200 rounded-full hover:bg-slate-100 hover:border-slate-300 transition-all cursor-pointer flex items-center gap-2 uppercase tracking-widest'>
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-3.5 h-3.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15M12 9l-3 3m0 0l3 3m-3-3h12.75" />
          </svg>
          Disconnect
        </button>
      </header>
      <div className='flex flex-1 h-[calc(100vh-72px)] overflow-hidden relative'>
            {/* Background elements for admin area */}
            <div className="absolute inset-0 noise-overlay opacity-20 pointer-events-none z-0"></div>
            <Sidebar />
            <main className='flex-1 overflow-y-auto bg-slate-50 relative z-10 p-6 md:p-10'>
              <Outlet />
            </main>
      </div>
    </div>
  )
}

export default Layout
