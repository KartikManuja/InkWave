import React from 'react'
import { useNavigate } from 'react-router-dom';
import Moment from 'moment';

const BlogCard = ({blog}) => {

    const {title, description, category, image, _id, createdAt} = blog;
    const navigate = useNavigate()

  return (
    <div onClick={()=> navigate(`/blog/${_id}`)} className='group cursor-pointer modern-card flex flex-col h-full overflow-hidden'>
      <div className="aspect-[16/10] w-full overflow-hidden bg-slate-100 relative">
        <img src={image} alt={title} className='w-full h-full object-cover group-hover:scale-105 transition-transform duration-500'/>
        <div className="absolute top-4 left-4 bg-white/90 backdrop-blur px-3 py-1 rounded-full text-xs font-semibold text-slate-700 shadow-sm">
          {category}
        </div>
      </div>
      
      <div className='flex flex-col flex-1 p-5'>
        <div className='text-xs font-medium text-slate-400 mb-3 flex items-center gap-2'>
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-3.5 h-3.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 9v7.5" />
          </svg>
          {Moment(createdAt).format('MMM DD, YYYY')}
        </div>
        
        <h3 className='text-lg font-bold text-slate-800 leading-tight mb-3 group-hover:text-indigo-600 transition-colors line-clamp-2'>
          {title}
        </h3>
        
        <p className='text-sm text-slate-500 line-clamp-2 leading-relaxed flex-1' dangerouslySetInnerHTML={{"__html": description}}></p>
      </div>
    </div>
  )
}

export default BlogCard
