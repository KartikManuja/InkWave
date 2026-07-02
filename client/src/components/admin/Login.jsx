import React, { useState } from 'react'
import { useAppContext } from '../../context/AppContext'
import toast from 'react-hot-toast';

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
    <div className='flex items-center justify-center min-h-screen bg-slate-50 px-4'>
      <div className='w-full max-w-md modern-card p-8'>
        
        <div className='flex justify-center mb-6'>
          <div className='w-10 h-10 rounded-lg bg-indigo-600 flex items-center justify-center text-white shadow-md shadow-indigo-200'>
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
              <path d="M21.731 2.269a2.625 2.625 0 00-3.712 0l-1.157 1.157 3.712 3.712 1.157-1.157a2.625 2.625 0 000-3.712zM19.513 8.199l-3.712-3.712-8.4 8.4a5.25 5.25 0 00-1.32 2.214l-.8 2.685a.75.75 0 00.933.933l2.685-.8a5.25 5.25 0 002.214-1.32l8.4-8.4z" />
            </svg>
          </div>
        </div>

        <div className='text-center mb-8'>
          <h1 className='text-2xl font-bold text-slate-800 mb-2'>Welcome back</h1>
          <p className='text-sm text-slate-500'>Sign in to your admin portal.</p>
        </div>

        <form onSubmit={handleSubmit} className='space-y-4'>
          <div>
            <label className='block text-xs font-semibold text-slate-700 mb-1.5'>Email Address</label>
            <input onChange={e=> setEmail(e.target.value)} value={email}
            type="email" required placeholder='admin@inkwave.io'
            className='w-full input-modern px-4 py-2.5 text-sm'/>
          </div>
          <div>
            <label className='block text-xs font-semibold text-slate-700 mb-1.5'>Password</label>
            <input onChange={e=> setPassword(e.target.value)} value={password}
            type="password" required placeholder='••••••••'
            className='w-full input-modern px-4 py-2.5 text-sm'/>
          </div>
          <button type="submit" className='w-full btn-primary py-2.5 text-sm mt-4'>
            Sign in
          </button>
        </form>
      </div>
    </div>
  )
}

export default Login
