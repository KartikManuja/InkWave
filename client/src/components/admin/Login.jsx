import React, { useState } from 'react'
import { useAppContext } from '../../context/AppContext'
import toast from 'react-hot-toast';
import { data } from 'react-router-dom';

const Login = () => {

    const {axios, setToken} = useAppContext();

    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')

    const handleSubmit = async (e)=>{
        e.preventDefault()
        try {
          const {data} = await axios.post('/api/admin/login', {email, password})

          if(data.success){
            setToken(data.token)
            localStorage.setItem('token', data.token)
            axios.defaults.headers.common['Authorization'] = data.token;
          }
          else{
            toast.error(data.message)
          }
        } catch (error) {
          toast.error(error.message)
        }
    }

  return (
    <div className='flex items-center justify-center min-h-screen bg-slate-50 relative overflow-hidden'>
      {/* Background decorations */}
      <div className="absolute inset-0 noise-overlay opacity-30 z-0"></div>
      <div className='absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-violet-600/20 rounded-full blur-[120px] pointer-events-none'></div>

      <div className='w-full max-w-sm p-8 relative z-10'>
        {/* Card */}
        <div className='bg-white/80 backdrop-blur-2xl border border-slate-200 shadow-[0_0_50px_rgba(0,0,0,0.5)] rounded-3xl p-8 relative overflow-hidden'>

          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-violet-500 to-pink-500"></div>

          {/* Brand */}
          <div className='flex items-center gap-3 justify-center mb-10'>
            <div className='relative w-10 h-10'>
              <div className='absolute inset-0 rounded-xl bg-gradient-to-br from-violet-500 to-pink-500 blur-sm opacity-60'></div>
              <div className='relative w-10 h-10 rounded-xl bg-gradient-to-br from-violet-600 to-pink-600 flex items-center justify-center'>
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="white" className="w-5 h-5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25H12" />
                </svg>
              </div>
            </div>
          </div>

          <div className='text-center mb-8'>
            <h1 className='text-3xl font-display text-slate-900 tracking-tight mb-2'>Admin Access</h1>
            <p className='text-slate-500 text-sm font-light'>Enter credentials to manage InkWave.</p>
          </div>

          <form onSubmit={handleSubmit} className='space-y-5'>
            <div className='flex flex-col gap-2'>
              <label className='text-xs font-bold text-slate-500 uppercase tracking-widest'>Email Address</label>
              <input onChange={e=> setEmail(e.target.value)} value={email}
              type="email" required placeholder='admin@inkwave.io'
              className='bg-black/50 border border-slate-200 rounded-xl p-3 outline-none focus:border-violet-500 focus:shadow-[0_0_15px_rgba(124,58,237,0.15)] transition-all text-slate-900 font-light placeholder-slate-600'/>
            </div>
            <div className='flex flex-col gap-2'>
              <label className='text-xs font-bold text-slate-500 uppercase tracking-widest'>Password</label>
              <input onChange={e=> setPassword(e.target.value)} value={password}
              type="password" required placeholder='••••••••'
              className='bg-black/50 border border-slate-200 rounded-xl p-3 outline-none focus:border-violet-500 focus:shadow-[0_0_15px_rgba(124,58,237,0.15)] transition-all text-slate-900 font-light placeholder-slate-600'/>
            </div>
            <button type="submit" className='w-full py-3.5 mt-4 btn-gradient rounded-xl cursor-pointer shadow-[0_0_20px_rgba(124,58,237,0.2)] text-sm font-bold uppercase tracking-widest'>
              Authenticate
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}

export default Login
