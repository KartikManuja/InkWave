import React, { useEffect, useState } from 'react'
import { blog_data } from '../../assets/assets';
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
    <div className='max-w-6xl mx-auto'>
        <div className='flex items-end justify-between mb-10'>
          <div>
            <h1 className='font-display text-4xl text-white mb-2'>Publications</h1>
            <p className='text-slate-400 font-light'>Manage your complete catalog of stories.</p>
          </div>
          <div className='flex items-center gap-2 border border-white/10 rounded-full px-4 py-2 bg-black/40'>
            <span className='text-white font-bold'>{blogs.length}</span>
            <span className='text-xs text-slate-500 uppercase tracking-widest font-bold'>Total Stories</span>
          </div>
        </div>

        <div className='overflow-x-auto rounded-2xl bg-[#0f1424]/80 backdrop-blur-md border border-white/10 shadow-[0_0_50px_rgba(0,0,0,0.3)]'>
            <table className='w-full text-left'>
                <thead className='border-b border-white/10 bg-black/20'>
                    <tr>
                        <th className='px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-widest'>#</th>
                        <th className='px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-widest'>Title</th>
                        <th className='px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-widest max-sm:hidden'>Date</th>
                        <th className='px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-widest max-sm:hidden'>Status</th>
                        <th className='px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-widest text-right'>Actions</th>
                    </tr>
                </thead>
                <tbody className='divide-y divide-white/5'>
                    {blogs.map((blog, index)=>{
                        return <BlogTableItem key={blog._id} blog={blog} fetchBlogs={fetchBlogs} index={index + 1}/>
                    })}
                </tbody>
            </table>
            {blogs.length === 0 && (
              <div className='py-20 text-center text-slate-500 font-light'>
                No publications found. Time to write your first story!
              </div>
            )}
        </div>
    </div>
  )
}

export default ListBlog
