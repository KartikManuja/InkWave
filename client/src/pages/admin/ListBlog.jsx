import React, { useEffect, useState } from 'react'
import BlogTableItem from '../../components/admin/BlogTableItem';
import { useAppContext } from '../../context/AppContext';
import toast from 'react-hot-toast';

const ListBlog = () => {

 const [blogs, setBlogs] = useState([]);
 const {axios} = useAppContext()

 const fetchBlogs = async () =>{
    try {
        const {data} = await axios.get('/api/admin/blogs')
        if(data.success){
            setBlogs(data.blogs)
        }else{
            toast.error(data.message)
        }
    } catch (error) {
        toast.error(error.message)
    }
 }

 useEffect(()=>{
    fetchBlogs()
 },[])

  return (
    <div>
        <div className='flex items-end justify-between mb-8'>
          <div>
            <h1 className='text-3xl font-bold text-slate-800 mb-1'>Articles</h1>
            <p className='text-slate-500 text-sm'>Manage your published and draft articles.</p>
          </div>
          <div className="bg-white border border-slate-200 shadow-sm px-4 py-2 rounded-lg flex items-center gap-2">
            <span className="font-bold text-slate-800">{blogs.length}</span>
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Total</span>
          </div>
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
                    {blogs.map((blog, index)=>{
                        return <BlogTableItem key={blog._id} blog={blog} fetchBlogs={fetchBlogs}/>
                    })}
                    {blogs.length === 0 && (
                      <tr>
                        <td colSpan="4" className='text-center py-12'>
                          <div className="text-slate-400 mb-2">
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-10 h-10 mx-auto">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m3.75 9v6m3-3H9m1.5-12H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
                            </svg>
                          </div>
                          <p className='text-slate-600 font-medium'>No articles found.</p>
                          <p className='text-slate-500 text-sm mt-1'>Time to start writing!</p>
                        </td>
                      </tr>
                    )}
                </tbody>
            </table>
        </div>
    </div>
  )
}

export default ListBlog
