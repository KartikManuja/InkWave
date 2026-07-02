import React, { useEffect, useRef, useState } from 'react'
import { blogCategories } from '../../assets/assets'
import Quill from 'quill';
import { useAppContext } from '../../context/AppContext';
import toast from 'react-hot-toast';
import {parse} from 'marked'

const AddBlog = () => {

    const {axios} = useAppContext()
    const [isAdding, setIsAdding] = useState(false)
    const [loading, setLoading] = useState(false)

    const editorRef = useRef(null)
    const quillRef = useRef(null)

    const [image, setImage] = useState(false);
    const [title, setTitle] = useState('');
    const [subTitle, setSubTitle] = useState('');
    const [category, setCategory] = useState('Startup');
    const [isPublished, setIsPublished] = useState(false);

    const generateContent = async ()=>{
        if(!title) return toast.error('Please enter a title')

        try {
            setLoading(true);
            const {data} = await axios.post('/api/blog/generate', {prompt: title})
            if (data.success){
                quillRef.current.root.innerHTML = parse(data.content)
            }else{
                toast.error(data.message)
            }
        } catch (error) {
            toast.error(error.message)
        }finally{
            setLoading(false)
        }
    }

    const onSubmitHandler = async (e) =>{
        try {
            e.preventDefault();
            setIsAdding(true)

            const blog = {
                title, subTitle,
                description: quillRef.current.root.innerHTML,
                category, isPublished
            }

            const formData = new FormData();
            formData.append('blog', JSON.stringify(blog))
            formData.append('image', image)

            const {data} = await axios.post('/api/blog/add', formData);

            if(data.success){
                toast.success('Published Successfully');
                setImage(false)
                setTitle('')
                setSubTitle('')
                quillRef.current.root.innerHTML = ''
                setCategory('Startup')
            }else{
                toast.error(data.message)
            }
        } catch (error) {
            toast.error(error.message)
        }finally{
            setIsAdding(false)
        }

    }

    useEffect(()=>{
        if(!quillRef.current && editorRef.current){
            quillRef.current = new Quill(editorRef.current, {theme: 'snow'})
        }
    },[])

  return (
    <div>
      <div className='mb-8'>
        <h1 className='text-3xl font-bold text-slate-800 mb-1'>Write</h1>
        <p className='text-slate-500 text-sm'>Create and publish a new article.</p>
      </div>

      <form onSubmit={onSubmitHandler} className='max-w-4xl modern-card p-8'>
        
        <div className='mb-8'>
          <label className='block text-sm font-semibold text-slate-700 mb-3'>Cover Image</label>
          <label htmlFor="image" className='block cursor-pointer group'>
            <div className={`border-2 border-dashed rounded-xl flex flex-col items-center justify-center transition-colors h-56 overflow-hidden bg-slate-50 ${image ? 'border-indigo-200' : 'border-slate-300 group-hover:border-indigo-400 group-hover:bg-indigo-50/30'}`}>
              {image ? (
                <img src={URL.createObjectURL(image)} alt="" className='w-full h-full object-cover'/>
              ) : (
                <div className='flex flex-col items-center text-slate-500 group-hover:text-indigo-600 transition-colors'>
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-8 h-8 mb-2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 001.5-1.5V6a1.5 1.5 0 00-1.5-1.5H3.75A1.5 1.5 0 002.25 6v12a1.5 1.5 0 001.5 1.5zm10.5-11.25h.008v.008h-.008V8.25zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" />
                  </svg>
                  <span className="text-sm font-medium">Click to upload cover image</span>
                  <span className="text-xs text-slate-400 mt-1">PNG, JPG up to 5MB</span>
                </div>
              )}
            </div>
            <input onChange={(e)=> setImage(e.target.files[0])} type="file" id='image' hidden required/>
          </label>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className='md:col-span-2'>
            <label className='block text-sm font-semibold text-slate-700 mb-2'>Title</label>
            <input type="text" placeholder='Enter an engaging title' required
            className='w-full input-modern px-4 py-3 font-semibold text-lg'
            onChange={e => setTitle(e.target.value)} value={title}/>
            </div>
            
            <div>
            <label className='block text-sm font-semibold text-slate-700 mb-2'>Category</label>
            <select onChange={e => setCategory(e.target.value)} name="category"
            className='w-full input-modern px-4 py-3 bg-white'>
                <option value="">Select category</option>
                {blogCategories.filter(c => c !== 'All').map((item, index)=>{
                    return <option key={index} value={item}>{item}</option>
                })}
            </select>
            </div>
        </div>

        <div className='mb-8'>
          <label className='block text-sm font-semibold text-slate-700 mb-2'>Subtitle / Excerpt</label>
          <input type="text" placeholder='A brief summary for the preview card' required
          className='w-full input-modern px-4 py-3'
          onChange={e => setSubTitle(e.target.value)} value={subTitle}/>
        </div>

        <div className='mb-8'>
          <div className='flex items-center justify-between mb-3'>
            <label className='text-sm font-semibold text-slate-700'>Body Content</label>
            <button disabled={loading} type='button' onClick={generateContent}
            className='flex items-center gap-1.5 text-xs font-semibold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 px-3 py-1.5 rounded-md transition-colors disabled:opacity-50'>
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-3.5 h-3.5">
                <path fillRule="evenodd" d="M9 4.5a.75.75 0 01.721.544l.813 2.846a3.75 3.75 0 002.576 2.576l2.846.813a.75.75 0 010 1.442l-2.846.813a3.75 3.75 0 00-2.576 2.576l-.813 2.846a.75.75 0 01-1.442 0l-.813-2.846a3.75 3.75 0 00-2.576-2.576l-2.846-.813a.75.75 0 010-1.442l2.846-.813A3.75 3.75 0 007.466 7.89l.813-2.846A.75.75 0 019 4.5z" clipRule="evenodd" />
              </svg>
              {loading ? 'Generating...' : 'AI Assist'}
            </button>
          </div>
          <div className='h-[400px] relative rounded-xl overflow-hidden'>
              <div ref={editorRef} className='h-full bg-white'></div>
              {loading && (
                <div className='absolute inset-0 bg-white/70 backdrop-blur-sm flex flex-col items-center justify-center z-10'>
                  <div className='w-8 h-8 border-4 border-indigo-100 border-t-indigo-600 rounded-full animate-spin mb-3'></div>
                  <span className='text-sm font-bold text-indigo-600 tracking-wide'>WRITING CONTENT...</span>
                </div>
              )}
          </div>
        </div>

        <div className='flex items-center justify-between pt-6 border-t border-slate-200 mt-10'>
          <label className='flex items-center gap-3 cursor-pointer group'>
            <div className="relative flex items-center">
              <input type="checkbox" checked={isPublished} onChange={e => setIsPublished(e.target.checked)} className='sr-only peer'/>
              <div className="w-11 h-6 bg-slate-200 rounded-full peer peer-checked:bg-indigo-600 transition-colors"></div>
              <div className="absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition-transform peer-checked:translate-x-5 shadow-sm"></div>
            </div>
            <div>
              <span className='block text-sm font-semibold text-slate-800'>Publish Now</span>
              <span className='block text-xs text-slate-500'>Make visible to readers immediately</span>
            </div>
          </label>

          <button disabled={isAdding} type="submit" className='btn-primary px-8 py-3 rounded-xl text-sm shadow-md disabled:opacity-70 flex items-center gap-2'>
            {isAdding && <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>}
            {isAdding ? 'Saving...' : 'Save Article'}
          </button>
        </div>

      </form>
    </div>
  )
}

export default AddBlog
