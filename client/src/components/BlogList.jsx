import React, { useState } from 'react'
import { blog_data, blogCategories } from '../assets/assets'
import { motion, AnimatePresence } from "motion/react"
import BlogCard from './BlogCard'
import { useAppContext } from '../context/AppContext'

const BlogList = () => {

    const [menu, setMenu] = useState("All")
    const {blogs, input} = useAppContext()

    const filteredBlogs = ()=>{
      if(input === ''){
        return blogs
      }
      const search = input.toLowerCase();
      return blogs.filter((blog)=> 
        blog.title.toLowerCase().includes(search) || 
        blog.category.toLowerCase().includes(search) || 
        (blog.author && blog.author.name && blog.author.name.toLowerCase().includes(search))
      )
    }

  return (
    <div className='py-16 bg-slate-50 relative z-20'>
      {/* Section heading */}
      <div className='text-center mb-14 px-6 relative'>
        <div className='absolute left-1/2 -translate-x-1/2 top-1/2 -translate-y-1/2 text-[10vw] font-display font-black text-slate-900/5 whitespace-nowrap pointer-events-none -z-10 select-none'>
          LATEST
        </div>
        <h2 className='text-3xl sm:text-4xl font-display text-slate-900 mb-4'>The Latest <span className='italic text-slate-500'>Dispatch</span></h2>
        <div className='w-16 h-1 bg-gradient-to-r from-violet-500 to-pink-500 mx-auto rounded-full'></div>
      </div>
      <div className='flex flex-wrap justify-center gap-3 sm:gap-4 mb-16 relative px-6 z-10'>
        {blogCategories.map((item)=> (
            <div key={item} className='relative'>
                <button onClick={()=> setMenu(item)}
                 className={`cursor-pointer px-6 py-2.5 rounded-full text-xs font-bold tracking-widest uppercase transition-all duration-300 border ${menu === item ? 'text-slate-900 border-violet-500/50 shadow-[0_0_20px_rgba(124,58,237,0.3)] bg-violet-500/10' : 'text-slate-500 border-slate-200 bg-white hover:border-slate-300 hover:text-slate-900'}`}>
                    <span className="relative z-10">{item}</span>
                </button>
            </div>
        ))}
      </div>

      <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mb-24 mx-6 sm:mx-12 xl:mx-20'>
        <AnimatePresence mode='popLayout'>
          {filteredBlogs().filter((blog)=> menu === "All" ? true : blog.category === menu).map((blog, index)=> (
            <motion.div
              layout
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.4, delay: index * 0.05, ease: [0.16, 1, 0.3, 1] }}
              key={blog._id}
            >
              <BlogCard blog={blog}/>
            </motion.div>
          ))}
        </AnimatePresence>

        {filteredBlogs().filter((blog)=> menu === "All" ? true : blog.category === menu).length === 0 && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            className="col-span-full text-center py-24 text-slate-500 border border-dashed border-slate-200 rounded-2xl bg-slate-50"
          >
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-slate-100 mb-6 border border-slate-200 shadow-[inset_0_0_20px_rgba(0,0,0,0.05)]">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-10 h-10 text-slate-600">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25" />
              </svg>
            </div>
            <h3 className="text-xl font-display text-slate-600 mb-2">No stories found</h3>
            <p className="font-light text-slate-500 max-w-md mx-auto">We couldn't find any articles matching your current filters or search query.</p>
          </motion.div>
        )}
      </div>
    </div>
  )
}

export default BlogList
