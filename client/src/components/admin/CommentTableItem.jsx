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
          toast.success('Approved')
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
        const confirm = window.confirm('Delete comment?');
        if(!confirm) return;

        const {data} = await axios.post('/api/admin/delete-comment', {id: _id})
        if (data.success) {
          toast.success('Deleted')
          fetchComments()
        }else{
          toast.error(data.message)
        }
      } catch (error) {
        toast.error(error.message)
      }
    }


  return (
    <tr className='hover:bg-slate-50/50 transition-colors'>
      <td className='px-6 py-5'>
        <div className='text-xs font-semibold text-indigo-600 mb-1.5 uppercase tracking-wide'>{blog.title}</div>
        <div className='font-bold text-slate-800 text-sm mb-1'>{comment.name}</div>
        <div className='text-slate-600 text-sm leading-relaxed'>{comment.content}</div>
      </td>
      <td className='px-6 py-5 max-sm:hidden text-slate-500 text-sm font-medium'>
        {BlogDate.toLocaleDateString()}
      </td>
      <td className='px-6 py-5 text-right'>
        <div className='flex items-center justify-end gap-3'>
            {!comment.isApproved ? (
              <button onClick={approveComment} className='text-xs font-semibold text-emerald-600 hover:text-emerald-700 bg-emerald-50 hover:bg-emerald-100 px-3 py-1.5 rounded-md transition-colors'>
                Approve
              </button>
            ) : (
              <span className='text-xs font-semibold text-slate-400 bg-slate-100 px-3 py-1.5 rounded-md'>Approved</span>
            )}
            <button onClick={deleteComment} className='text-xs font-semibold text-rose-500 hover:text-rose-700 bg-rose-50 hover:bg-rose-100 px-3 py-1.5 rounded-md transition-colors'>
              Delete
            </button>
        </div>
      </td>
    </tr>
  )
}

export default CommentTableItem
