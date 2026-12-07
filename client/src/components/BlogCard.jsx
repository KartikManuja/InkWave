import React from 'react'
import { useNavigate } from 'react-router-dom';
import Moment from 'moment';

const BlogCard = ({blog}) => {

    const {title, description, category, image, _id, createdAt} = blog;
    const navigate = useNavigate()

  return (
    <div onClick={()=> navigate(`/blog/${_id}`)} className='group h-full bg-white rounded-2xl overflow-hidden border border-slate-200 card-hover cursor-pointer flex flex-col relative'>
      {/* Subtle glow behind card on hover */} 
      <div className="absolute inset-0 bg-gradient-to-b from-violet-500/0 to-violet-500/0 group-hover:from-violet-500/5 group-hover:to-pink-500/5 transition-colors duration-500 pointer-events-none z-0"></div>

      <div className="relative overflow-hidden aspect-[4/3] z-10">
        <img src={image} alt={title} className='w-full h-full object-cover opacity-80 group-hover:opacity-100 group-hover:scale-105 transition-all duration-700 ease-out filter group-hover:brightness-110'/>
        <div className="absolute inset-0 bg-gradient-to-t from-white via-white/40 to-transparent opacity-80"></div>

        {/* Category badge floating */}
        <span className='absolute top-4 left-4 badge bg-slate-50 backdrop-blur-md border border-slate-200 text-slate-900'>
          {category}
        </span>
      </div>

      <div className='p-6 pt-2 flex-1 flex flex-col z-10 relative -mt-10'>
        {/* Author & Date metadata */}
        <div className='flex items-center gap-3 text-xs font-medium text-slate-500 mb-3'>
          {blog.author ? (
            <div className='flex items-center gap-2'>
              <img src={blog.author.avatar} alt={blog.author.name} className='w-6 h-6 rounded-full object-cover border border-violet-500/30' />
              <span className='text-slate-600'>{blog.author.name}</span>
            </div>
          ) : (
            <span className='text-slate-600'>InkWave Admin</span>
          )}
          <span className='w-1 h-1 rounded-full bg-violet-500'></span>
          <span className='uppercase tracking-wider'>{Moment(createdAt).format('MMM DD, YYYY')}</span>
        </div>

        <h5 className='mb-3 font-display text-2xl text-slate-900 line-clamp-2 group-hover:text-violet-600 transition-colors leading-tight'>
          {title}
        </h5>

        <p className='text-sm text-slate-500 font-light leading-relaxed line-clamp-3 mb-6 flex-1' dangerouslySetInnerHTML={{"__html": description}}></p>

        <div className="flex items-center text-xs font-bold text-violet-600 uppercase tracking-widest mt-auto group-hover:text-pink-600 transition-colors">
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
