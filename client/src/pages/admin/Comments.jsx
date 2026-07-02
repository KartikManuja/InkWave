import React, { useEffect, useState } from 'react'
import CommentTableItem from '../../components/admin/CommentTableItem'
import { useAppContext } from '../../context/AppContext'
import toast from 'react-hot-toast'

const Comments = () => {

    const [comments, setComments] = useState([])
    const [filter, setFilter] = useState('Not Approved')

    const {axios} = useAppContext();

    const fetchComments = async ()=>{
        try {
          const { data } = await axios.get('/api/admin/comments')
          data.success ? setComments(data.comments) : toast.error(data.message)
        } catch (error) {
          toast.error(error.message)
        }
    }

    useEffect(()=>{
        fetchComments()
    },[])

  return (
    <div>
      <div className='mb-8'>
        <h1 className='text-3xl font-bold text-slate-800 mb-1'>Comments</h1>
        <p className='text-slate-500 text-sm'>Moderate discussions across your articles.</p>
      </div>

      <div className='flex gap-3 mb-8 bg-slate-100 p-1.5 rounded-lg inline-flex'>
          <button
            onClick={()=> setFilter('Not Approved')}
            className={`px-4 py-2 text-sm font-semibold rounded-md transition-all ${filter === 'Not Approved' ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
          >
            Pending Review
          </button>
          <button
            onClick={()=> setFilter('Approved')}
            className={`px-4 py-2 text-sm font-semibold rounded-md transition-all ${filter === 'Approved' ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
          >
            Approved
          </button>
      </div>

      <div className='modern-card overflow-hidden'>
        <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
                <tr>
                    <th className="px-6 py-4 font-semibold">Comment Details</th>
                    <th className="px-6 py-4 font-semibold max-sm:hidden">Date</th>
                    <th className="px-6 py-4 font-semibold text-right">Actions</th>
                </tr>
            </thead>
            <tbody className='divide-y divide-slate-100'>
                {comments.filter((comment)=>{
                    if(filter === "Approved") return comment.isApproved === true;
                    return comment.isApproved === false;
                }).map((comment, index)=> <CommentTableItem key={comment._id} comment={comment} fetchComments={fetchComments} />)}
                
                {comments.filter((comment)=>{
                    if(filter === "Approved") return comment.isApproved === true;
                    return comment.isApproved === false;
                }).length === 0 && (
                  <tr>
                    <td colSpan="3" className='text-center py-12 text-slate-500'>
                      <div className="w-12 h-12 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-3">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6 text-slate-400">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M8.625 12a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H8.25m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H12m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 01-2.555-.337A5.972 5.972 0 015.41 20.97a5.969 5.969 0 01-.474-.065 4.48 4.48 0 00.978-2.025c.09-.457-.133-.901-.467-1.226C3.93 16.178 3 14.189 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25z" />
                        </svg>
                      </div>
                      <p className="font-medium text-slate-600">No comments in this category.</p>
                    </td>
                  </tr>
                )}
            </tbody>
        </table>
      </div>
    </div>
  )
}

export default Comments
