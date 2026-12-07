import React, { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Moment from 'moment'
import Footer from '../components/Footer'
import Loader from '../components/Loader'
import { useAppContext } from '../context/AppContext'
import toast from 'react-hot-toast'

const Blog = () => {

  const { id } = useParams()
  const navigate = useNavigate()
  const { axios, user, token } = useAppContext()

  const [data, setData] = useState(null)
  const [comments, setComments] = useState([])
  const [name, setName] = useState('')
  const [content, setContent] = useState('')
  const [likes, setLikes] = useState(0)
  const [hasLiked, setHasLiked] = useState(false)
  const [hasBookmarked, setHasBookmarked] = useState(false)
  const [notFound, setNotFound] = useState(false)

  const fetchBlogData = async () => {
    try {
      const { data: res } = await axios.get(`/api/blog/${id}`)
      if (res.success) {
        setData(res.blog)
        setLikes(res.blog.likes ? res.blog.likes.length : 0)
        if (user) {
          if (res.blog.likes) setHasLiked(res.blog.likes.includes(user.id))
          if (user.bookmarks) setHasBookmarked(user.bookmarks.some(b => (typeof b === 'object' && b !== null) ? b._id === res.blog._id : b === res.blog._id))
        }
      } else {
        toast.error(res.message)
        setNotFound(true)
      }
    } catch (error) {
      toast.error(error.message)
      setNotFound(true)
    }
  }

  const fetchComments = async () => {
    try {
      const { data: res } = await axios.post('/api/blog/comments', { blogId: id })
      if (res.success) {
        setComments(res.comments)
      }
    } catch (error) {
      console.error(error.message)
    }
  }

  const addComment = async (e) => {
    e.preventDefault();
    if (!user) return toast.error('Please sign in to comment');
    try {
      const { data: res } = await axios.post('/api/blog/add-comment', {
        blog: id,
        name: user.name,   // always use the logged-in user's name
        content
      });
      if (res.success) {
        toast.success('Comment posted!');
        setContent('');
        fetchComments(); // refresh so the new comment appears immediately
      } else {
        toast.error(res.message);
      }
    } catch (error) {
      toast.error(error.message);
    }
  }

    const handleBookmark = async () => {
      if (!token) {
        toast.error('Please sign in to save stories');
        navigate('/auth');
        return;
      }
      try {
        const { data: res } = await axios.post('/api/user/bookmark', { blogId: id }, { headers: { Authorization: token } });
        if (res.success) {
          setHasBookmarked(res.isBookmarked);
          setUser({ ...user, bookmarks: res.bookmarks });
          toast.success(res.isBookmarked ? 'Story saved' : 'Story removed from saved');
        } else {
          toast.error(res.message);
        }
      } catch (error) {
        toast.error(error.message);
      }
    }

  const handleLike = async () => {
    if (!token) return toast.error("Please sign in to like this story")
    try {
      const { data: res } = await axios.post('/api/blog/like', { blogId: id }, {
        headers: { Authorization: token }
      });
      if (res.success) {
        setLikes(res.likes.length);
        setHasLiked(prev => !prev);
      } else {
        toast.error(res.message)
      }
    } catch (error) {
      toast.error(error.message)
    }
  }

  useEffect(() => {
    fetchBlogData()
    fetchComments()
  }, [id])

  // Re-check hasLiked and hasBookmarked when user changes (e.g. after login)
  useEffect(() => {
    if (user) {
      if (data?.likes) setHasLiked(data.likes.includes(user.id))
      if (user.bookmarks && data) setHasBookmarked(user.bookmarks.some(b => (typeof b === 'object' && b !== null) ? b._id === data._id : b === data._id))
    }
  }, [user, data])

  // Redirect if blog not found
  if (notFound) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col">
        <Navbar />
        <div className="flex-1 flex flex-col items-center justify-center gap-4 text-slate-900">
          <span className="text-6xl">🔍</span>
          <h2 className="text-2xl font-bold">Blog not found</h2>
          <p className="text-slate-500">This story doesn't exist or may have been removed.</p>
          <button onClick={() => navigate('/')} className="mt-4 px-6 py-2.5 bg-violet-600 hover:bg-violet-700 rounded-full text-sm font-bold transition-colors">
            Back to Home
          </button>
        </div>
      </div>
    )
  }



  return data ? (
    <div className='relative min-h-screen bg-slate-50 selection:bg-violet-500/30 selection:text-slate-900'>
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
            <span className='badge bg-violet-500/10 text-violet-700 border border-violet-500/20 px-4 py-1.5'>
              {data.category || 'Editorial'}
            </span>
            <span className='text-xs font-medium tracking-widest text-slate-500 uppercase'>
              {Moment(data.createdAt).format('MMMM DD, YYYY')}
            </span>
          </div>

          <h1 className='font-display text-4xl sm:text-6xl md:text-7xl text-slate-900 leading-[1.1] mb-6'>
            {data.title}
          </h1>

          <p className='text-xl text-slate-500 font-light max-w-2xl mx-auto leading-relaxed'>
            {data.subTitle}
          </p>
        </header>

        {/* Featured Image */}
        <div className='max-w-6xl mx-auto px-6 mb-20'>
          <div className='relative aspect-[21/9] rounded-2xl overflow-hidden shadow-[0_30px_60px_-15px_rgba(0,0,0,0.8)] border border-slate-200'>
            <img src={data.image} alt={data.title} className='w-full h-full object-cover'/>
            <div className='absolute inset-0 bg-gradient-to-t from-slate-50 via-transparent to-transparent opacity-60'></div>
          </div>
        </div>

        {/* Article Body */}
        <div className='max-w-3xl mx-auto px-6'>
          <div className='rich-text text-lg' dangerouslySetInnerHTML={{__html: data.description}}></div>

          {/* Interaction Bar */}
          <div className='flex items-center justify-between flex-wrap gap-6 mb-20 border-y border-slate-200 py-6 mt-8'>
            <div className='flex items-center gap-6'>
              {/* Like Button */}
              <button 
                onClick={handleLike} 
                className={`flex items-center gap-2 transition-all ${hasLiked ? 'text-pink-500' : 'text-slate-500 hover:text-slate-900'}`}
              >
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill={hasLiked ? "currentColor" : "none"} stroke="currentColor" strokeWidth={2} className="w-6 h-6">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" />
                </svg>
                <span className='font-bold'>{likes}</span>
              </button>

              {/* Comment Count */}
              <div className='flex items-center gap-2 text-slate-500'>
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 12.76c0 1.6 1.123 2.994 2.707 3.227 1.087.16 2.185.283 3.293.369V21l4.076-4.076a1.526 1.526 0 011.037-.443 48.282 48.282 0 005.68-.494c1.584-.233 2.707-1.626 2.707-3.228V6.741c0-1.602-1.123-2.995-2.707-3.228A48.394 48.394 0 0012 3c-2.392 0-4.744.175-7.043.513C3.373 3.746 2.25 5.14 2.25 6.741v6.018z" />
                </svg>
                <span className='font-bold'>{comments.length}</span>
              </div>

              {/* Views Count */}
              <div className='flex items-center gap-2 text-slate-500'>
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                </svg>
                <span className='font-bold'>{data.views || 0}</span>
              </div>
            </div>

            <div>
              <div className='flex gap-3'>
                {/* Bookmark Button */}
                <button onClick={handleBookmark} className={`w-10 h-10 rounded-full border flex items-center justify-center transition-all ${hasBookmarked ? 'border-violet-500 bg-violet-500/10 text-violet-600' : 'border-slate-200 text-slate-500 hover:text-slate-900 hover:border-violet-500 hover:bg-violet-500/10'}`}>
                  <svg className="w-5 h-5" fill={hasBookmarked ? "currentColor" : "none"} viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M17.593 3.322c1.1.128 1.907 1.077 1.907 2.185V21L12 17.25 4.5 21V5.507c0-1.108.806-2.057 1.907-2.185a48.507 48.507 0 0 1 11.186 0Z" /></svg>
                </button>
                <button className='w-10 h-10 rounded-full border border-slate-200 flex items-center justify-center text-slate-500 hover:text-slate-900 hover:border-violet-500 hover:bg-violet-500/10 transition-all'>
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M8.29 20.251c7.547 0 11.675-6.253 11.675-11.675 0-.178 0-.355-.012-.53A8.348 8.348 0 0022 5.92a8.19 8.19 0 01-2.357.646 4.118 4.118 0 001.804-2.27 8.224 8.224 0 01-2.605.996 4.107 4.107 0 00-6.993 3.743 11.65 11.65 0 01-8.457-4.287 4.106 4.106 0 001.27 5.477A4.072 4.072 0 012.8 9.713v.052a4.105 4.105 0 003.292 4.022 4.095 4.095 0 01-1.853.07 4.108 4.108 0 003.834 2.85A8.233 8.233 0 012 18.407a11.616 11.616 0 006.29 1.84" /></svg>
                </button>
                <button className='w-10 h-10 rounded-full border border-slate-200 flex items-center justify-center text-slate-500 hover:text-slate-900 hover:border-violet-500 hover:bg-violet-500/10 transition-all'>
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path fillRule="evenodd" d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" clipRule="evenodd" /></svg>
                </button>
                <button className='w-10 h-10 rounded-full border border-slate-200 flex items-center justify-center text-slate-500 hover:text-slate-900 hover:border-violet-500 hover:bg-violet-500/10 transition-all'>
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path fillRule="evenodd" d="M12.315 2c2.43 0 2.784.013 3.808.06 1.064.049 1.791.218 2.427.465a4.902 4.902 0 011.772 1.153 4.902 4.902 0 011.153 1.772c.247.636.416 1.363.465 2.427.048 1.067.06 1.407.06 4.123v.08c0 2.643-.012 2.987-.06 4.043-.049 1.064-.218 1.791-.465 2.427a4.902 4.902 0 01-1.153 1.772 4.902 4.902 0 01-1.772 1.153c-.636.247-1.363.416-2.427.465-1.067.048-1.407.06-4.123.06h-.08c-2.643 0-2.987-.012-4.043-.06-1.064-.049-1.791-.218-2.427-.465a4.902 4.902 0 01-1.772-1.153 4.902 4.902 0 01-1.153-1.772c-.247-.636-.416-1.363-.465-2.427-.047-1.024-.06-1.379-.06-3.808v-.63c0-2.43.013-2.784.06-3.808.049-1.064.218-1.791.465-2.427a4.902 4.902 0 011.153-1.772A4.902 4.902 0 015.476 2.525c.636-.247 1.363-.416 2.427-.465C8.901 2.013 9.256 2 11.685 2h.63zm-.081 1.802h-.468c-2.456 0-2.784.011-3.807.058-.975.045-1.504.207-1.857.344-.467.182-.8.398-1.15.748-.35.35-.566.683-.748 1.15-.137.353-.3.882-.344 1.857-.047 1.023-.058 1.351-.058 3.807v.468c0 2.456.011 2.784.058 3.807.045.975.207 1.504.344 1.857.182.466.399.8.748 1.15.35.35.683.566 1.15.748.353.137.882.3 1.857.344 1.054.048 1.37.058 4.041.058h.08c2.597 0 2.917-.01 3.96-.058.976-.045 1.505-.207 1.858-.344.466-.182.8-.398 1.15-.748.35-.35.566-.683.748-1.15.137-.353.3-.882.344-1.857.048-1.055.058-1.37.058-4.041v-.08c0-2.597-.01-2.917-.058-3.96-.045-.976-.207-1.505-.344-1.858a3.097 3.097 0 00-.748-1.15 3.098 3.098 0 00-1.15-.748c-.353-.137-.882-.3-1.857-.344-1.023-.047-1.351-.058-3.807-.058zM12 6.865a5.135 5.135 0 110 10.27 5.135 5.135 0 010-10.27zm0 1.802a3.333 3.333 0 100 6.666 3.333 3.333 0 000-6.666zm5.338-3.205a1.2 1.2 0 110 2.4 1.2 1.2 0 010-2.4z" clipRule="evenodd" /></svg>
                </button>
              </div>
            </div>
          </div>

          {/* Comments Section */}
          <div className='bg-white border border-slate-200 p-8 rounded-2xl mb-16 shadow-xl'>
            <div className='flex items-center gap-3 mb-8'>
              <h3 className='font-display text-3xl text-slate-900'>Discussion</h3>
              <span className='bg-violet-500/20 text-violet-700 px-3 py-1 rounded-full text-xs font-bold border border-violet-500/30'>{comments.length}</span>
            </div>

            {/* Add Comment — only for logged-in users */}
            {token && user ? (
              <form onSubmit={addComment} className='mb-10'>
                <div className='flex items-start gap-3'>
                  {/* User avatar */}
                  <img src={user.avatar} alt={user.name} className='w-9 h-9 rounded-full object-cover border border-violet-500/30 shrink-0 mt-1' />
                  <div className='flex-1 flex flex-col gap-3'>
                    <p className='text-xs text-slate-500 font-medium'>Commenting as <span className='text-violet-600'>{user.name}</span></p>
                    <textarea
                      onChange={(e) => setContent(e.target.value)} value={content}
                      placeholder='Share your thoughts...' required
                      className='w-full bg-slate-50 border border-slate-200 rounded-xl p-4 outline-none h-28 resize-none focus:border-violet-500 transition-all text-slate-900 text-sm font-light placeholder-slate-600'
                    />
                    <button type="submit" className='btn-gradient-white rounded-full px-6 py-2 font-bold text-xs tracking-wider uppercase cursor-pointer'>
                      Post Comment
                    </button>
                  </div>
                </div>
              </form>
            ) : (
              <div className='mb-10 p-5 rounded-xl bg-slate-100 border border-slate-200 text-center'>
                <p className='text-slate-500 text-sm mb-3'>Sign in to join the discussion</p>
                <button onClick={() => navigate('/auth')} className='px-6 py-2 rounded-full bg-violet-600-white text-sm font-bold transition-colors'>
                  Sign In
                </button>
              </div>
            )}

            {/* Comment List */}
            <div className='space-y-6'>
              {comments.length === 0 ? (
                <p className='text-slate-600 text-sm text-center py-6'>No comments yet. Be the first to share your thoughts!</p>
              ) : (
                comments.map((item, index) => (
                  <div key={index} className='pb-6 border-b border-slate-200 last:border-0 last:pb-0'>
                    <div className='flex items-center gap-3 mb-3'>
                      <div className='w-8 h-8 rounded-full bg-gradient-to-br from-violet-600 to-pink-600-white text-xs font-bold shrink-0'>
                        {item.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className='font-bold text-slate-900 text-sm'>{item.name}</p>
                        <p className='text-xs text-slate-500'>{Moment(item.createdAt).fromNow()}</p>
                      </div>
                    </div>
                    <p className='text-slate-600 font-light leading-relaxed pl-11 text-sm'>{item.content}</p>
                  </div>
                ))
              )}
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
