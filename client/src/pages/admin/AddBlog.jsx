import React, { useEffect, useRef, useState } from 'react'
import { assets, blogCategories } from '../../assets/assets'
import Quill from 'quill';
import { useAppContext } from '../../context/AppContext';
import toast from 'react-hot-toast';
import {parse} from 'marked'
import { useNavigate } from 'react-router-dom';
import DraftingStatus from '../../components/DraftingStatus';
import { getQuillHtml, setQuillHtml } from '../../utils/quillHtml';

const AddBlog = () => {

    const {axios, token} = useAppContext()
    const navigate = useNavigate()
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
                setQuillHtml(quillRef.current, data.content)
                toast.success('Blog generated with Multi-Agent AI!');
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
                description: getQuillHtml(quillRef.current),
                category, isPublished
            }

            const formData = new FormData();
            formData.append('blog', JSON.stringify(blog))
            formData.append('image', image)

            const {data} = await axios.post('/api/blog/add', formData);

            if(data.success){
                toast.success(data.message);
                // Redirect to profile so user can see their new post/draft
                setTimeout(() => navigate('/profile'), 800)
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
        // Initiate Quill only once
        if(!quillRef.current && editorRef.current){
            quillRef.current = new Quill(editorRef.current, {theme: 'snow'})
        }
    },[])

  return (
    <div className='max-w-4xl mx-auto'>
      <div className='mb-10'>
        <h1 className='font-display text-4xl text-slate-900 mb-2'>Draft Story</h1>
        <p className='text-slate-500 font-light'>Craft your next compelling piece for InkWave.</p>
      </div>

      <form onSubmit={onSubmitHandler} className='bg-white/80 backdrop-blur-md p-8 shadow-[0_0_50px_rgba(0,0,0,0.5)] rounded-2xl border border-slate-200 relative overflow-hidden'>

        {/* Decorative glow */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-violet-600/10 rounded-full blur-[100px] pointer-events-none -z-10"></div>

        {/* Cover Image Upload */}
        <div className='mb-8'>
          <p className='text-xs font-bold text-slate-500 uppercase tracking-widest mb-3'>Cover Artifact</p>
          <label htmlFor="image" className='block cursor-pointer group'>
            <div className={`relative border border-dashed rounded-xl flex items-center justify-center transition-all h-64 overflow-hidden ${image ? 'border-violet-500/50' : 'border-slate-300 bg-slate-50 group-hover:border-violet-500/50 group-hover:bg-violet-500/5'}`}>
              {image ? (
                <>
                  <img src={URL.createObjectURL(image)} alt="" className='absolute inset-0 w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity'/>
                  <div className="absolute inset-0 bg-gradient-to-t from-white to-transparent opacity-60"></div>
                  <div className="absolute bottom-4 left-4 badge bg-slate-100 text-slate-900 backdrop-blur-md border border-slate-200">Change Cover</div>
                </>
              ) : (
                <div className='flex flex-col items-center gap-3 text-slate-500 group-hover:text-violet-600 transition-colors'>
                  <div className="w-16 h-16 rounded-full border border-current flex items-center justify-center opacity-50">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-8 h-8">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                    </svg>
                  </div>
                  <div className='text-center'>
                    <p className='text-sm font-bold tracking-wider'>UPLOAD COVER IMAGE</p>
                    <p className='text-xs font-light mt-1'>High resolution recommended (16:9)</p>
                  </div>
                </div>
              )}
            </div>
            <input onChange={(e)=> setImage(e.target.files[0])} type="file" id='image' hidden required/>
          </label>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {/* Title */}
          <div className='md:col-span-2'>
            <p className='text-xs font-bold text-slate-500 uppercase tracking-widest mb-3'>Headline</p>
            <input type="text" placeholder='The title of your story...' required
            className='w-full p-4 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-violet-500 focus:shadow-[0_0_15px_rgba(124,58,237,0.15)] transition-all text-slate-900 font-display text-xl placeholder-slate-600'
            onChange={e => setTitle(e.target.value)} value={title}/>
          </div>

          {/* Category */}
          <div>
            <p className='text-xs font-bold text-slate-500 uppercase tracking-widest mb-3'>Section</p>
            <select onChange={e => setCategory(e.target.value)} name="category"
            className='w-full p-4 bg-slate-50 border border-slate-200 text-slate-900 rounded-xl outline-none focus:border-violet-500 focus:shadow-[0_0_15px_rgba(124,58,237,0.15)] transition-all appearance-none cursor-pointer'>
                <option value="" className="bg-white">Select category</option>
                {blogCategories.filter(c => c !== 'All').map((item, index)=>{
                    return <option key={index} value={item} className="bg-white">{item}</option>
                })}
            </select>
          </div>
        </div>

        {/* Sub Title */}
        <div className='mb-8'>
          <p className='text-xs font-bold text-slate-500 uppercase tracking-widest mb-3'>Subtitle / Deck</p>
          <input type="text" placeholder='A brief summary or hook for the readers...' required
          className='w-full p-4 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-violet-500 focus:shadow-[0_0_15px_rgba(124,58,237,0.15)] transition-all text-slate-600 font-light placeholder-slate-600'
          onChange={e => setSubTitle(e.target.value)} value={subTitle}/>
        </div>

        {/* Blog Description */}
        <div className='mb-8'>
          <div className='flex items-center justify-between mb-3'>
            <p className='text-xs font-bold text-slate-500 uppercase tracking-widest'>Body Content</p>
            <button disabled={loading} type='button' onClick={generateContent}
            className='flex items-center gap-2 text-[10px] font-bold text-violet-600 border border-violet-500/30 px-3 py-1.5 rounded uppercase tracking-widest hover:bg-violet-500/10 cursor-pointer transition-colors disabled:opacity-50 disabled:cursor-not-allowed'>
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-3.5 h-3.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z" />
              </svg>
              {loading ? 'Writing...' : 'Multi-Agent AI'}
            </button>
          </div>
          <div className='relative bg-slate-50 border border-slate-200 rounded-xl overflow-hidden focus-within:border-violet-500 focus-within:shadow-[0_0_15px_rgba(124,58,237,0.15)] transition-all'>
              <div className='h-96 text-slate-900 font-light p-2'>
                <div ref={editorRef} className='h-full border-none'></div>
              </div>
              {loading && <DraftingStatus />}
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-slate-200 pt-8 mt-4">
          {/* Publish Toggle */}
          <div className='flex items-center gap-4'>
              <label className='relative inline-flex items-center cursor-pointer'>
                <input type="checkbox" checked={isPublished} className='sr-only peer' onChange={e => setIsPublished(e.target.checked)}/>
                <div className="w-12 h-6 bg-slate-100 border border-slate-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:start-[4px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-gradient-to-r peer-checked:from-violet-600 peer-checked:to-pink-600 peer-checked:border-transparent shadow-[inset_0_0_10px_rgba(0,0,0,0.5)]"></div>
              </label>
              <div>
                <p className='text-sm font-bold text-slate-900 uppercase tracking-wider'>Publish Story</p>
                <p className='text-xs text-slate-500 font-light'>Make visible to readers immediately</p>
              </div>
          </div>

          <button disabled={isAdding} type="submit"
          className='btn-gradient px-8 py-3.5 rounded-full font-bold uppercase tracking-widest text-xs shadow-[0_0_20px_rgba(124,58,237,0.2)] disabled:opacity-60 flex items-center gap-2'>
            {isAdding ? (
              <>
                <div className='w-3.5 h-3.5 rounded-full border-2 border-white/30 border-t-white animate-spin'></div>
                Processing
              </>
            ) : (
              'Save & Continue'
            )}
          </button>
        </div>

      </form>

      {/* Global override for Quill toolbar in dark mode */}
      <style dangerouslySetInnerHTML={{__html: `
        .ql-toolbar.ql-snow { border: none !important; border-bottom: 1px solid rgba(0,0,0,0.1) !important; background: rgba(0,0,0,0.02); }
        .ql-container.ql-snow { border: none !important; }
        .ql-snow .ql-stroke { stroke: #475569; }
        .ql-snow .ql-fill, .ql-snow .ql-stroke.ql-fill { fill: #475569; }
        .ql-snow .ql-picker { color: #475569; }
        .ql-editor { font-size: 16px; font-family: 'Inter', sans-serif; font-weight: 300; }
        .ql-editor.ql-blank::before { color: #475569; font-style: normal; }
      `}} />
    </div>
  )
}

export default AddBlog
