import React, { useEffect, useState } from 'react'
import { assets, dashboard_data } from '../../assets/assets'
import BlogTableItem from '../../components/admin/BlogTableItem'
import { useAppContext } from '../../context/AppContext'
import toast from 'react-hot-toast'

const Dashboard = () => {

    const [dashboardData, setDashboardData] = useState({
        blogs: 0,
        comments: 0,
        drafts: 0,
        recentBlogs: []
    })

    const { axios } = useAppContext()

     const fetchDashboard = async ()=>{
       try {
         const {data} = await axios.get('/api/admin/dashboard')
         data.success ? setDashboardData(data.dashboardData) : toast.error(data.message)
       } catch (error) {
            toast.error(error.message)
       }
     }

     useEffect(()=>{
        fetchDashboard()
     },[])

  const stats = [
    {
      label: 'Published Stories',
      value: dashboardData.blogs,
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25" />
        </svg>
      ),
      glow: 'shadow-[0_0_30px_rgba(124,58,237,0.15)]',
      border: 'border-violet-500/30',
      iconColor: 'text-violet-600'
    },
    {
      label: 'Reader Comments',
      value: dashboardData.comments,
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
          <path strokeLinecap="round" strokeLinejoin="round" d="M7.5 8.25h9m-9 3H12m-9.75 1.51c0 1.6 1.123 2.994 2.707 3.227 1.129.166 2.27.293 3.423.379.35.026.67.21.865.501L12 21l2.755-4.133a1.14 1.14 0 01.865-.501 48.172 48.172 0 003.423-.379c1.584-.233 2.707-1.626 2.707-3.228V6.741c0-1.602-1.123-2.995-2.707-3.228A48.394 48.394 0 0012 3c-2.392 0-4.744.175-7.043.513C3.373 3.746 2.25 5.14 2.25 6.741v6.018z" />
        </svg>
      ),
      glow: 'shadow-[0_0_30px_rgba(6,182,212,0.15)]',
      border: 'border-cyan-500/30',
      iconColor: 'text-cyan-400'
    },
    {
      label: 'Drafts',
      value: dashboardData.drafts,
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
          <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L6.832 19.82a4.5 4.5 0 01-1.897 1.13l-2.685.8.8-2.685a4.5 4.5 0 011.13-1.897L16.863 4.487zm0 0L19.5 7.125" />
        </svg>
      ),
      glow: 'shadow-[0_0_30px_rgba(244,63,94,0.15)]',
      border: 'border-rose-500/30',
      iconColor: 'text-rose-400'
    },
  ]

  return (
    <div className='max-w-6xl mx-auto'>

        <div className='mb-10'>
          <h1 className='font-display text-4xl text-slate-900 mb-2'>Overview</h1>
          <p className='text-slate-500 font-light'>Manage your stories and audience engagement.</p>
        </div>

        <div className='flex flex-wrap gap-6 mb-12'>
            {stats.map((stat, i) => (
              <div key={i} className={`flex-1 min-w-[240px] flex items-center gap-5 bg-white/80 backdrop-blur-md p-6 rounded-2xl border ${stat.border} ${stat.glow}`}>
                  <div className={`w-14 h-14 rounded-full bg-slate-50 border border-slate-200 flex items-center justify-center ${stat.iconColor}`}>
                    {stat.icon}
                  </div>
                  <div>
                      <p className='font-display text-3xl text-slate-900'>{stat.value}</p>
                      <p className='text-slate-500 text-xs font-bold uppercase tracking-widest mt-1'>{stat.label}</p>
                  </div>
              </div>
            ))}
        </div>

        <div>
            <div className='flex items-center justify-between mb-6'>
              <h2 className='font-display text-2xl text-slate-900'>Recent Dispatches</h2>
            </div>

            <div className='overflow-x-auto rounded-2xl bg-white/80 backdrop-blur-md border border-slate-200'>
                <table className='w-full text-left'>
                    <thead className='border-b border-slate-200 bg-slate-100'>
                        <tr>
                            <th className='px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-widest'>#</th>
                            <th className='px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-widest'>Title</th>
                            <th className='px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-widest max-sm:hidden'>Date</th>
                            <th className='px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-widest max-sm:hidden'>Status</th>
                            <th className='px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-widest text-right'>Actions</th>
                        </tr>
                    </thead>
                    <tbody className='divide-y divide-white/5'>
                        {dashboardData.recentBlogs.map((blog, index)=>{
                            return <BlogTableItem key={blog._id} blog={blog} fetchBlogs={fetchDashboard} index={index + 1}/>
                        })}
                    </tbody>
                </table>
            </div>
        </div>

    </div>
  )
}

export default Dashboard
