import React from 'react'
import { useAppContext } from '../../context/AppContext';
import toast from 'react-hot-toast';

const BlogTableItem = ({blog, fetchBlogs, index}) => {

    const {title, createdAt} = blog;
    const BlogDate = new Date(createdAt)

    const { axios } = useAppContext();

    const deleteBlog = async ()=>{
      const confirm = window.confirm('Are you sure you want to delete this story?')
      if(!confirm) return;
      try {
        const { data } = await axios.post('/api/blog/delete', {id: blog._id})
        if (data.success){
          toast.success(data.message)
          await fetchBlogs()
        }else{
          toast.error(data.message)
        }
      } catch (error) {
        toast.error(error.message)
      }
    }

     const togglePublish = async () =>{
      try {
        const { data } = await axios.post('/api/blog/toggle-publish', {id: blog._id})
        if (data.success){
            toast.success(data.message)
            await fetchBlogs()
          }else{
            toast.error(data.message)
          }
      } catch (error) {
        toast.error(error.message)
      }

     }

  return (
    <tr className='group hover:bg-white/[0.02] transition-colors'>
      <th className='px-6 py-4 text-slate-600 font-bold text-xs'>{ index < 10 ? `0${index}` : index }</th>
      <td className='px-6 py-4 text-slate-600 font-medium max-w-xs truncate group-hover:text-slate-900 transition-colors'>{title}</td>
      <td className='px-6 py-4 max-sm:hidden text-slate-500 font-light text-sm'>{BlogDate.toDateString()}</td>
      <td className='px-6 py-4 max-sm:hidden'>
        <span className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest ${blog.isPublished ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20' : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'}`}>
          <span className={`w-1.5 h-1.5 rounded-full ${blog.isPublished ? 'bg-cyan-400 shadow-[0_0_8px_rgba(6,182,212,0.8)]' : 'bg-rose-400 shadow-[0_0_8px_rgba(244,63,94,0.8)]'}`}></span>
          {blog.isPublished ? 'Published' : 'Draft'}
        </span>
      </td>
      <td className='px-6 py-4 text-right'>
        <div className='flex items-center justify-end gap-3'>
          <button onClick={togglePublish} className={`text-[10px] font-bold uppercase tracking-widest px-3 py-1.5 rounded border transition-all cursor-pointer ${blog.isPublished ? 'border-rose-500/30 text-rose-400 hover:bg-rose-500/10' : 'border-cyan-500/30 text-cyan-400 hover:bg-cyan-500/10'}`}>
            {blog.isPublished ? 'Unpublish' : 'Publish'}
          </button>
          <button onClick={deleteBlog} className='p-1.5 rounded text-slate-500 hover:text-slate-900 hover:bg-slate-200 transition-all cursor-pointer'>
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4">
              <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
            </svg>
          </button>
        </div>
      </td>
    </tr>
  )
}

export default BlogTableItem
