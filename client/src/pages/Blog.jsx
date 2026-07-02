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
    <div className='bg-slate-50 min-h-screen flex flex-col'>
      <Navbar/>

      <main className='flex-1 pt-12 pb-24 max-w-4xl mx-auto px-6 w-full'>
        {/* Article Header */}
        <header className='mb-12 text-center'>
          <div className='inline-flex items-center gap-2 px-3 py-1 bg-white rounded-full border border-slate-200 shadow-sm text-sm text-slate-500 font-medium mb-6'>
            <span className="text-indigo-600 font-semibold">{data.category}</span>
            <span className="w-1 h-1 rounded-full bg-slate-300"></span>
            <span>{Moment(data.createdAt).format('MMMM DD, YYYY')}</span>
          </div>

          <h1 className='text-3xl sm:text-5xl md:text-6xl font-bold text-slate-800 leading-tight mb-6 tracking-tight'>
            {data.title}
          </h1>

          <p className='text-xl text-slate-500 max-w-2xl mx-auto'>
            {data.subTitle}
          </p>
        </header>

        {/* Featured Image */}
        <div className='mb-16'>
          <div className="aspect-[21/9] w-full rounded-2xl overflow-hidden shadow-lg border border-slate-200">
            <img src={data.image} alt={data.title} className='w-full h-full object-cover'/>
          </div>
        </div>

        {/* Article Body */}
        <article className='rich-text bg-white p-8 md:p-12 rounded-2xl shadow-sm border border-slate-200 mb-16'>
          <div dangerouslySetInnerHTML={{__html: data.description}}></div>
        </article>

        {/* Comments Section */}
        <div className="max-w-2xl mx-auto">
          <h3 className='text-2xl font-bold text-slate-800 mb-8 flex items-center gap-2'>
            Discussion
            <span className="bg-slate-100 text-slate-600 text-sm py-0.5 px-2.5 rounded-full">{comments.length}</span>
          </h3>

          {/* Add Comment Form */}
          <form onSubmit={addComment} className='mb-12 modern-card p-6 border-slate-200 bg-white'>
            <h4 className="text-sm font-semibold text-slate-800 mb-4">Leave a comment</h4>
            <div className='flex flex-col gap-4'>
              <input
                onChange={(e)=> setName(e.target.value)} value={name}
                type="text" placeholder='Your Name' required
                className='input-modern px-4 py-2.5 text-sm bg-slate-50'
              />
              <textarea
                onChange={(e)=> setContent(e.target.value)} value={content}
                placeholder='What are your thoughts?' required
                className='input-modern px-4 py-3 text-sm h-28 resize-none bg-slate-50'
              ></textarea>
              <button type="submit" className='btn-primary self-end px-6 py-2.5 text-sm font-medium'>
                Post Comment
              </button>
            </div>
          </form>

          {/* Comment List */}
          <div className='space-y-6'>
              {comments.map((item, index)=>(
                <div key={index} className='flex gap-4 p-5 bg-white rounded-xl border border-slate-100 shadow-sm'>
                  <div className='w-10 h-10 rounded-full bg-indigo-100 flex-shrink-0 flex items-center justify-center text-indigo-700 font-bold text-sm shadow-sm'>
                    {item.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <div className='flex items-baseline gap-2 mb-1'>
                      <span className='font-semibold text-slate-800 text-sm'>{item.name}</span>
                      <span className='text-xs text-slate-400'>{Moment(item.createdAt).fromNow()}</span>
                    </div>
                    <p className='text-slate-600 text-sm leading-relaxed'>{item.content}</p>
                  </div>
                </div>
              ))}
          </div>
        </div>

      </main>
      <Footer/>
    </div>
  ) : <Loader/>
}

export default Blog
