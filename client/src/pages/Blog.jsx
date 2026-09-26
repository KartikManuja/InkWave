import React, { useEffect, useState } from 'react'
import {useParams} from 'react-router-dom'
import Navbar from '../components/Navbar'
import Moment from 'moment'
import Footer from '../components/Footer'
import Loader from '../components/Loader'
import { useAppContext } from '../context/AppContext'
import toast from 'react-hot-toast'

const Blog = () => {

  const {id} = useParams()

  const {axios} = useAppContext()

  const [data, setData] = useState(null)
  const [comments, setComments] = useState([])
  const [name, setName] = useState('')
  const [content, setContent] = useState('')

  const fetchBlogData = async ()=>{
    try {
      const {data} = await axios.get(`/api/blog/${id}`)
      data.success ? setData(data.blog) : toast.error(data.message)
    } catch (error) {
      toast.error(error.message)
    }
  }

  const fetchComments = async () =>{
    try {
      const { data } = await axios.post('/api/blog/comments', {blogId: id})
      if (data.success){
        setComments(data.comments)
      }else{
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(error.message);
    }
  }

  const addComment = async (e)=>{
    e.preventDefault();
    try {
      const { data } = await axios.post('/api/blog/add-comment', {blog: id, name, content});
      if (data.success){
        toast.success(data.message)
        setName('')
        setContent('')
      }else{
         toast.error(data.message);
      }
    } catch (error) {
      toast.error(error.message);
    }
  }

  useEffect(()=>{
    fetchBlogData()
    fetchComments()
  },[])

  return data ? (
    <div className='relative min-h-screen bg-[#080b14] selection:bg-violet-500/30 selection:text-white'>
      {/* Background elements */}
      <div className="absolute inset-0 noise-overlay opacity-20 z-0"></div>
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[500px] bg-gradient-to-b from-violet-900/10 to-transparent -z-10 pointer-events-none"></div>

      <div className='relative z-10'>
        <Navbar/>
      </div>

      <main className='relative z-10 pt-16 pb-24'>
        {/* Article Header */}
        <header className='max-w-4xl mx-auto px-6 text-center mb-16'>
          <div className='flex items-center justify-center gap-3 mb-8'>
            <span className='badge bg-violet-500/10 text-violet-300 border border-violet-500/20 px-4 py-1.5'>
              {data.category || 'Editorial'}
            </span>
            <span className='text-xs font-medium tracking-widest text-slate-500 uppercase'>
              {Moment(data.createdAt).format('MMMM DD, YYYY')}
            </span>
          </div>

          <h1 className='font-display text-4xl sm:text-6xl md:text-7xl text-white leading-[1.1] mb-6'>
            {data.title}
          </h1>

          <p className='text-xl text-slate-400 font-light max-w-2xl mx-auto leading-relaxed'>
            {data.subTitle}
          </p>
        </header>

        {/* Featured Image */}
        <div className='max-w-6xl mx-auto px-6 mb-20'>
          <div className='relative aspect-[21/9] rounded-2xl overflow-hidden shadow-[0_30px_60px_-15px_rgba(0,0,0,0.8)] border border-white/5'>
            <img src={data.image} alt={data.title} className='w-full h-full object-cover'/>
            <div className='absolute inset-0 bg-gradient-to-t from-[#080b14] via-transparent to-transparent opacity-60'></div>
          </div>
        </div>

        {/* Article Body */}
        <div className='max-w-3xl mx-auto px-6'>
          <div className='rich-text text-lg' dangerouslySetInnerHTML={{__html: data.description}}></div>

          <hr className='my-16 border-white/10' />

          {/* Social Share */}
          <div className='flex items-center justify-between flex-wrap gap-6 mb-20'>
            <div>
              <p className='text-xs font-bold text-white tracking-widest uppercase mb-3'>Share Story</p>
              <div className='flex gap-3'>
                <button className='w-10 h-10 rounded-full border border-white/10 flex items-center justify-center text-slate-400 hover:text-white hover:border-violet-500 hover:bg-violet-500/10 transition-all'>
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M8.29 20.251c7.547 0 11.675-6.253 11.675-11.675 0-.178 0-.355-.012-.53A8.348 8.348 0 0022 5.92a8.19 8.19 0 01-2.357.646 4.118 4.118 0 001.804-2.27 8.224 8.224 0 01-2.605.996 4.107 4.107 0 00-6.993 3.743 11.65 11.65 0 01-8.457-4.287 4.106 4.106 0 001.27 5.477A4.072 4.072 0 012.8 9.713v.052a4.105 4.105 0 003.292 4.022 4.095 4.095 0 01-1.853.07 4.108 4.108 0 003.834 2.85A8.233 8.233 0 012 18.407a11.616 11.616 0 006.29 1.84" /></svg>
                </button>
                <button className='w-10 h-10 rounded-full border border-white/10 flex items-center justify-center text-slate-400 hover:text-white hover:border-violet-500 hover:bg-violet-500/10 transition-all'>
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path fillRule="evenodd" d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" clipRule="evenodd" /></svg>
                </button>
                <button className='w-10 h-10 rounded-full border border-white/10 flex items-center justify-center text-slate-400 hover:text-white hover:border-violet-500 hover:bg-violet-500/10 transition-all'>
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path fillRule="evenodd" d="M12.315 2c2.43 0 2.784.013 3.808.06 1.064.049 1.791.218 2.427.465a4.902 4.902 0 011.772 1.153 4.902 4.902 0 011.153 1.772c.247.636.416 1.363.465 2.427.048 1.067.06 1.407.06 4.123v.08c0 2.643-.012 2.987-.06 4.043-.049 1.064-.218 1.791-.465 2.427a4.902 4.902 0 01-1.153 1.772 4.902 4.902 0 01-1.772 1.153c-.636.247-1.363.416-2.427.465-1.067.048-1.407.06-4.123.06h-.08c-2.643 0-2.987-.012-4.043-.06-1.064-.049-1.791-.218-2.427-.465a4.902 4.902 0 01-1.772-1.153 4.902 4.902 0 01-1.153-1.772c-.247-.636-.416-1.363-.465-2.427-.047-1.024-.06-1.379-.06-3.808v-.63c0-2.43.013-2.784.06-3.808.049-1.064.218-1.791.465-2.427a4.902 4.902 0 011.153-1.772A4.902 4.902 0 015.476 2.525c.636-.247 1.363-.416 2.427-.465C8.901 2.013 9.256 2 11.685 2h.63zm-.081 1.802h-.468c-2.456 0-2.784.011-3.807.058-.975.045-1.504.207-1.857.344-.467.182-.8.398-1.15.748-.35.35-.566.683-.748 1.15-.137.353-.3.882-.344 1.857-.047 1.023-.058 1.351-.058 3.807v.468c0 2.456.011 2.784.058 3.807.045.975.207 1.504.344 1.857.182.466.399.8.748 1.15.35.35.683.566 1.15.748.353.137.882.3 1.857.344 1.054.048 1.37.058 4.041.058h.08c2.597 0 2.917-.01 3.96-.058.976-.045 1.505-.207 1.858-.344.466-.182.8-.398 1.15-.748.35-.35.566-.683.748-1.15.137-.353.3-.882.344-1.857.048-1.055.058-1.37.058-4.041v-.08c0-2.597-.01-2.917-.058-3.96-.045-.976-.207-1.505-.344-1.858a3.097 3.097 0 00-.748-1.15 3.098 3.098 0 00-1.15-.748c-.353-.137-.882-.3-1.857-.344-1.023-.047-1.351-.058-3.807-.058zM12 6.865a5.135 5.135 0 110 10.27 5.135 5.135 0 010-10.27zm0 1.802a3.333 3.333 0 100 6.666 3.333 3.333 0 000-6.666zm5.338-3.205a1.2 1.2 0 110 2.4 1.2 1.2 0 010-2.4z" clipRule="evenodd" /></svg>
                </button>
              </div>
            </div>
          </div>

          {/* Comments Section */}
          <div className='bg-[#0f1424] border border-white/5 p-8 rounded-2xl mb-16 shadow-xl'>
            <div className='flex items-center gap-3 mb-8'>
              <h3 className='font-display text-3xl text-white'>Discussion</h3>
              <span className='bg-violet-500/20 text-violet-300 px-3 py-1 rounded-full text-xs font-bold border border-violet-500/30'>{comments.length}</span>
            </div>

            {/* Add Comment Form */}
            <form onSubmit={addComment} className='mb-10'>
              <div className='flex flex-col gap-4'>
                <input
                  onChange={(e)=> setName(e.target.value)} value={name}
                  type="text" placeholder='Your Name' required
                  className='bg-black/40 border border-white/10 rounded-xl p-3 outline-none focus:border-violet-500 focus:shadow-[0_0_15px_rgba(124,58,237,0.15)] transition-all text-white font-light'
                />
                <textarea
                  onChange={(e)=> setContent(e.target.value)} value={content}
                  placeholder='Add to the discussion...' required
                  className='bg-black/40 border border-white/10 rounded-xl p-4 outline-none h-32 resize-none focus:border-violet-500 focus:shadow-[0_0_15px_rgba(124,58,237,0.15)] transition-all text-white font-light'
                ></textarea>
                <button type="submit" className='btn-gradient self-start text-white rounded-full px-8 py-2.5 font-bold text-sm tracking-wider uppercase cursor-pointer'>
                  Post Comment
                </button>
              </div>
            </form>

            {/* Comment List */}
            <div className='space-y-6'>
                {comments.map((item, index)=>(
                  <div key={index} className='pb-6 border-b border-white/5 last:border-0 last:pb-0'>
                    <div className='flex items-center gap-3 mb-3'>
                      <div className='w-8 h-8 rounded-full bg-gradient-to-br from-violet-600 to-pink-600 flex items-center justify-center text-white text-xs font-bold'>
                        {item.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className='font-bold text-white text-sm'>{item.name}</p>
                        <p className='text-xs text-slate-500'>{Moment(item.createdAt).fromNow()}</p>
                      </div>
                    </div>
                    <p className='text-slate-300 font-light leading-relaxed pl-11 text-sm'>{item.content}</p>
                  </div>
                ))}
            </div>
          </div>

        </div>
      </main>
      <div className='relative z-10'>
        <Footer/>
      </div>
    </div>
  ) : <Loader/>
}

export default Blog
