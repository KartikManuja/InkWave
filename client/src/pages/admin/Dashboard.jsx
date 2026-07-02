import React, { useEffect, useState } from 'react'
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
    { label: 'Published Stories', value: dashboardData.blogs, color: 'text-indigo-600', bg: 'bg-indigo-50' },
    { label: 'Total Comments', value: dashboardData.comments, color: 'text-emerald-600', bg: 'bg-emerald-50' },
    { label: 'Drafts', value: dashboardData.drafts, color: 'text-amber-600', bg: 'bg-amber-50' },
  ]

  return (
    <div>
        <div className='mb-8'>
          <h1 className='text-3xl font-bold text-slate-800 mb-1'>Dashboard</h1>
          <p className='text-slate-500 text-sm'>A quick overview of your content and engagement.</p>
        </div>

        <div className='grid grid-cols-1 sm:grid-cols-3 gap-6 mb-12'>
            {stats.map((stat, i) => (
              <div key={i} className='modern-card p-6 flex items-center justify-between'>
                  <div>
                    <p className='text-sm font-semibold text-slate-500 mb-1'>{stat.label}</p>
                    <p className='text-3xl font-bold text-slate-800'>{stat.value}</p>
                  </div>
                  <div className={`w-12 h-12 rounded-full ${stat.bg} ${stat.color} flex items-center justify-center font-bold text-lg`}>
                    {stat.value}
                  </div>
              </div>
            ))}
        </div>

        <div>
            <div className='flex items-center justify-between mb-4'>
              <h2 className='text-lg font-bold text-slate-800'>Recent Articles</h2>
            </div>

            <div className='modern-card overflow-hidden'>
                <table className='w-full text-left text-sm'>
                    <thead className='border-b border-slate-200 bg-slate-50 text-slate-600'>
                        <tr>
                            <th className='px-6 py-4 font-semibold'>Title</th>
                            <th className='px-6 py-4 font-semibold max-sm:hidden'>Date</th>
                            <th className='px-6 py-4 font-semibold max-sm:hidden'>Status</th>
                            <th className='px-6 py-4 font-semibold text-right'>Actions</th>
                        </tr>
                    </thead>
                    <tbody className='divide-y divide-slate-100'>
                        {dashboardData.recentBlogs.map((blog, index)=>{
                            return <BlogTableItem key={blog._id} blog={blog} fetchBlogs={fetchDashboard} index={index + 1}/>
                        })}
                        {dashboardData.recentBlogs.length === 0 && (
                          <tr>
                            <td colSpan="4" className='text-center py-10 text-slate-500'>No articles published yet.</td>
                          </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    </div>
  )
}

export default Dashboard
