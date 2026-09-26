import React, { useEffect, useState } from 'react'
import { comments_data } from '../../assets/assets'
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
    <div className='max-w-5xl mx-auto'>
      <div className='mb-10'>
        <h1 className='font-display text-4xl text-white mb-2'>Discussions</h1>
        <p className='text-slate-400 font-light'>Moderate reader engagement across your stories.</p>
      </div>

      {/* Filter tabs */}
      <div className='flex gap-3 mb-8 border-b border-white/10 pb-4'>
          <button
            onClick={()=> setFilter('Not Approved')}
            className={`px-5 py-2 rounded-full text-[10px] font-bold uppercase tracking-widest transition-all cursor-pointer ${filter === 'Not Approved' ? 'bg-rose-500/10 text-rose-400 border border-rose-500/30 shadow-[0_0_15px_rgba(244,63,94,0.15)]' : 'bg-black/40 text-slate-500 border border-white/5 hover:bg-white/5'}`}
          >
            Pending Review
          </button>
          <button
            onClick={()=> setFilter('Approved')}
            className={`px-5 py-2 rounded-full text-[10px] font-bold uppercase tracking-widest transition-all cursor-pointer ${filter === 'Approved' ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 shadow-[0_0_15px_rgba(6,182,212,0.15)]' : 'bg-black/40 text-slate-500 border border-white/5 hover:bg-white/5'}`}
          >
            Approved
          </button>
      </div>

      <div className='overflow-x-auto rounded-2xl bg-[#0f1424]/80 backdrop-blur-md border border-white/10 shadow-[0_0_50px_rgba(0,0,0,0.3)]'>
        <table className="w-full text-left">
            <thead className="border-b border-white/10 bg-black/20">
                <tr>
                    <th scope="col" className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-widest">Comment Details</th>
                    <th scope="col" className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-widest max-sm:hidden">Date</th>
                    <th scope="col" className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-widest">Action</th>
                </tr>
            </thead>
            <tbody>
                {comments.filter((comment)=>{
                    if(filter === "Approved") return comment.isApproved === true;
                    return comment.isApproved === false;
                }).map((comment, index)=> <CommentTableItem key={comment._id} comment={comment} index={index + 1} fetchComments={fetchComments} />)}
            </tbody>
        </table>
        {comments.filter((comment)=>{
            if(filter === "Approved") return comment.isApproved === true;
            return comment.isApproved === false;
        }).length === 0 && (
          <div className='py-20 text-center text-slate-500 font-light'>
            No comments found in this category.
          </div>
        )}
      </div>
    </div>
  )
}

export default Comments
