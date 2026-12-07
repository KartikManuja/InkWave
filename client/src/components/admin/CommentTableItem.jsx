import React from 'react'
import { useAppContext } from '../../context/AppContext';
import toast from 'react-hot-toast';

const CommentTableItem = ({comment, fetchComments}) => {

    const { blog, createdAt, _id } = comment;
    const BlogDate = new Date(createdAt);

    const { axios } = useAppContext()

    const approveComment = async () =>{
      try {
        const {data} = await axios.post('/api/admin/approve-comment', {id: _id})
        if (data.success) {
          toast.success(data.message)
          fetchComments()
        }else{
          toast.error(data.message)
        }
      } catch (error) {
        toast.error(error.message)
      }
    }

    const deleteComment = async () =>{
      try {
        const confirm = window.confirm('Are you sure you want to delete this comment?');
        if(!confirm) return;

        const {data} = await axios.post('/api/admin/delete-comment', {id: _id})
        if (data.success) {
          toast.success(data.message)
          fetchComments()
        }else{
          toast.error(data.message)
        }
      } catch (error) {
        toast.error(error.message)
      }
    }


  return (
    <tr className='group hover:bg-white/[0.02] transition-colors border-b border-slate-200 last:border-0'>
      <td className='px-6 py-5'>
        <p className='text-[10px] font-bold text-violet-600 uppercase tracking-widest mb-1.5'>{blog.title}</p>
        <p className='text-slate-900 font-bold text-sm mb-1'>{comment.name}</p>
        <p className='text-slate-500 text-sm font-light leading-relaxed max-w-md'>{comment.content}</p>
      </td>
      <td className='px-6 py-5 max-sm:hidden text-slate-500 font-light text-sm whitespace-nowrap'>
        {BlogDate.toLocaleDateString()}
      </td>
      <td className='px-6 py-5'>
        <div className='inline-flex items-center gap-3'>
            {
            !comment.isApproved ?
            <button onClick={approveComment} className='flex items-center gap-1.5 px-3 py-1.5 rounded border border-cyan-500/30 text-cyan-400 text-[10px] font-bold uppercase tracking-widest hover:bg-cyan-500/10 transition-colors cursor-pointer'>
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-3 h-3">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
              </svg>
              Approve
            </button>
            :
            <span className='flex items-center gap-1.5 px-3 py-1.5 rounded bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-[10px] font-bold uppercase tracking-widest'>
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-3 h-3">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Approved
            </span>
            }
            <button onClick={deleteComment} className='p-1.5 rounded text-slate-500 hover:text-slate-900 hover:bg-slate-200 transition-all cursor-pointer'>
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4">
                <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
              </svg>
            </button>
        </div>
      </td>
    </tr>
  )
}

export default CommentTableItem
