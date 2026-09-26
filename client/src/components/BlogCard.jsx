import React from 'react'
import { useNavigate } from 'react-router-dom';
import Moment from 'moment';

const BlogCard = ({blog}) => {

    const {title, description, category, image, _id, createdAt} = blog;
    const navigate = useNavigate()

  return (
    <div onClick={()=> navigate(`/blog/${_id}`)} className='group h-full bg-[#0f1424] rounded-2xl overflow-hidden border border-white/5 card-hover cursor-pointer flex flex-col relative'>
      {/* Subtle glow behind card on hover */}
      <div className="absolute inset-0 bg-gradient-to-b from-violet-500/0 to-violet-500/0 group-hover:from-violet-500/5 group-hover:to-pink-500/5 transition-colors duration-500 pointer-events-none z-0"></div>

      <div className="relative overflow-hidden aspect-[4/3] z-10">
        <img src={image} alt={title} className='w-full h-full object-cover opacity-80 group-hover:opacity-100 group-hover:scale-105 transition-all duration-700 ease-out filter group-hover:brightness-110'/>
        <div className="absolute inset-0 bg-gradient-to-t from-[#0f1424] via-[#0f1424]/40 to-transparent opacity-80"></div>

        {/* Category badge floating */}
        <span className='absolute top-4 left-4 badge bg-black/40 backdrop-blur-md border border-white/10 text-white'>
          {category}
        </span>
      </div>

      <div className='p-6 pt-2 flex-1 flex flex-col z-10 relative -mt-10'>
        {/* Date metadata */}
        <div className='flex items-center gap-2 text-xs font-medium text-slate-400 mb-3 uppercase tracking-wider'>
          <span>{Moment(createdAt).format('MMM DD, YYYY')}</span>
          <span className='w-1 h-1 rounded-full bg-violet-500'></span>
          <span>5 min read</span>
        </div>

        <h5 className='mb-3 font-display text-2xl text-white line-clamp-2 group-hover:text-violet-300 transition-colors leading-tight'>
          {title}
        </h5>

        <p className='text-sm text-slate-400 font-light leading-relaxed line-clamp-3 mb-6 flex-1' dangerouslySetInnerHTML={{"__html": description}}></p>

        <div className="flex items-center text-xs font-bold text-violet-400 uppercase tracking-widest mt-auto group-hover:text-pink-400 transition-colors">
          Read Story
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-4 h-4 ml-2 group-hover:translate-x-2 transition-transform duration-300">
            <path strokeLinecap="round" strokeLinejoin="round" d="M17.25 8.25L21 12m0 0l-3.75 3.75M21 12H3" />
          </svg>
        </div>
      </div>
    </div>
  )
}

export default BlogCard
