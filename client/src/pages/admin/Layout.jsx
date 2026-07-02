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
    <div className='bg-slate-50 min-h-screen flex flex-col text-slate-800'>
      <header className='flex items-center justify-between py-3 h-[64px] px-6 border-b border-slate-200 bg-white shadow-sm z-20'>
        {/* Brand */}
        <div onClick={()=> navigate('/')} className='flex items-center gap-2 cursor-pointer group'>
          <div className='w-7 h-7 rounded-lg bg-indigo-600 flex items-center justify-center text-white shadow-sm'>
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-3.5 h-3.5">
              <path d="M21.731 2.269a2.625 2.625 0 00-3.712 0l-1.157 1.157 3.712 3.712 1.157-1.157a2.625 2.625 0 000-3.712zM19.513 8.199l-3.712-3.712-8.4 8.4a5.25 5.25 0 00-1.32 2.214l-.8 2.685a.75.75 0 00.933.933l2.685-.8a5.25 5.25 0 002.214-1.32l8.4-8.4z" />
            </svg>
          </div>
          <span className='font-bold text-slate-800'>Inkwave</span>
          <span className='bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded text-xs font-semibold ml-1'>Admin</span>
        </div>

        <button onClick={logout} className='text-xs font-semibold px-4 py-1.5 rounded-md border border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors'>
          Sign out
        </button>
      </header>
      
      <div className='flex flex-1 h-[calc(100vh-64px)]'>
        <Sidebar />
        <main className='flex-1 overflow-y-auto p-6 md:p-10'>
          <div className="max-w-6xl mx-auto">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}

export default Layout
