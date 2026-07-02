import React from 'react'
import { useAppContext } from '../../context/AppContext';
import toast from 'react-hot-toast';

const BlogTableItem = ({blog, fetchBlogs}) => {

    const {title, createdAt} = blog;
    const BlogDate = new Date(createdAt)

    const { axios } = useAppContext();

    const deleteBlog = async ()=>{
      const confirm = window.confirm('Delete this article?')
      if(!confirm) return;
      try {
        const { data } = await axios.post('/api/blog/delete', {id: blog._id})
        if (data.success){
          toast.success('Deleted')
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
            toast.success('Updated')
            await fetchBlogs()
          }else{
            toast.error(data.message)
          }
      } catch (error) {
        toast.error(error.message)
      }
     }

  return (
    <tr className='hover:bg-slate-50/50 transition-colors'>
      <td className='px-6 py-4 font-semibold text-slate-800 max-w-[200px] truncate'>{title}</td>
      <td className='px-6 py-4 max-sm:hidden text-slate-500 font-medium'>{BlogDate.toDateString()}</td>
      <td className='px-6 py-4 max-sm:hidden'>
        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${blog.isPublished ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>
          <span className={`w-1.5 h-1.5 rounded-full ${blog.isPublished ? 'bg-emerald-500' : 'bg-slate-400'}`}></span>
          {blog.isPublished ? 'Published' : 'Draft'}
        </span>
      </td>
      <td className='px-6 py-4 text-right'>
        <div className='flex items-center justify-end gap-3'>
          <button onClick={togglePublish} className='text-xs font-semibold text-slate-500 hover:text-indigo-600 transition-colors'>
            {blog.isPublished ? 'Unpublish' : 'Publish'}
          </button>
          <span className='text-slate-300'>|</span>
          <button onClick={deleteBlog} className='text-xs font-semibold text-rose-500 hover:text-rose-700 transition-colors'>
            Delete
          </button>
        </div>
      </td>
    </tr>
  )
}

export default BlogTableItem
