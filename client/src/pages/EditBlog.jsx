import React, { useEffect, useRef, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Quill from 'quill';
import { blogCategories } from '../assets/assets';
import { useAppContext } from '../context/AppContext';
import toast from 'react-hot-toast';
import { parse } from 'marked';
import DraftingStatus from '../components/DraftingStatus';
import { getQuillHtml, setQuillHtml } from '../utils/quillHtml';

const EditBlog = () => {
    const { blogId } = useParams();
    const { axios, token, navigate } = useAppContext();

    const editorRef = useRef(null);
    const quillRef = useRef(null);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [generating, setGenerating] = useState(false);

    const [title, setTitle] = useState('');
    const [subTitle, setSubTitle] = useState('');
    const [category, setCategory] = useState('Startup');
    const [isPublished, setIsPublished] = useState(false);
    const [image, setImage] = useState(null);         // new file chosen by user
    const [existingImage, setExistingImage] = useState(''); // URL already saved

    // ── Redirect if not logged in ─────────────────────────────────────────────
    useEffect(() => {
        if (!token) { navigate('/auth'); return; }
    }, [token]);

    // ── Init Quill — useLayoutEffect ensures the DOM div exists before we call new Quill()
    React.useLayoutEffect(() => {
        if (!quillRef.current && editorRef.current) {
            quillRef.current = new Quill(editorRef.current, { theme: 'snow' });
        }
    }, []);

    // ── Fetch blog data ───────────────────────────────────────────────────────
    useEffect(() => {
        if (!token || !blogId) return;
        const fetchBlog = async () => {
            try {
                const { data } = await axios.get(`/api/user/blog/${blogId}/edit`, {
                    headers: { Authorization: token }
                });
                if (data.success) {
                    const b = data.blog;
                    setTitle(b.title || '');
                    setSubTitle(b.subTitle || '');
                    setCategory(b.category || 'Startup');
                    setIsPublished(b.isPublished || false);
                    setExistingImage(b.image || '');
                    // Wait for Quill to be ready
                    setTimeout(() => {
                        setQuillHtml(quillRef.current, b.description || '');
                    }, 200);
                } else {
                    toast.error(data.message);
                    navigate('/profile');
                }
            } catch (err) {
                toast.error(err.message);
                navigate('/profile');
            } finally {
                setLoading(false);
            }
        };
        fetchBlog();
    }, [token, blogId]);

    // ── AI content generation ─────────────────────────────────────────────────
    const generateContent = async () => {
        if (!title) return toast.error('Please enter a title first');
        if (!quillRef.current) return toast.error('Editor not ready, please wait');
        setGenerating(true);
        try {
            const { data } = await axios.post('/api/blog/generate', { prompt: title });
            if (data.success) {
                setQuillHtml(quillRef.current, data.content);
                toast.success('Blog generated with Multi-Agent AI!');
            } else {
                toast.error(data.message || 'Failed to generate content');
            }
        } catch (err) {
            toast.error(err.message);
        } finally {
            setGenerating(false);
        }
    };

    // ── Save / update ─────────────────────────────────────────────────────────
    const onSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            const formData = new FormData();
            formData.append('blogId', blogId);
            formData.append('title', title);
            formData.append('subTitle', subTitle);
            formData.append('description', getQuillHtml(quillRef.current));
            formData.append('category', category);
            formData.append('isPublished', isPublished);
            if (image) formData.append('image', image);

            const { data } = await axios.put('/api/user/blog/update', formData, {
                headers: { Authorization: token, 'Content-Type': 'multipart/form-data' }
            });

            if (data.success) {
                toast.success(data.message);
                navigate('/profile');
            } else {
                toast.error(data.message);
            }
        } catch (err) {
            toast.error(err.message);
        } finally {
            setSaving(false);
        }
    };

    const coverSrc = image ? URL.createObjectURL(image) : existingImage;

    return (
        <div className="min-h-screen bg-slate-50 text-slate-900">
            <Navbar />

            <div className="max-w-4xl mx-auto px-6 py-12">
                {/* Page header */}
                <div className="mb-10">
                    <div className="flex items-center gap-3 mb-2">
                        <button onClick={() => navigate('/profile')} className="text-slate-500 hover:text-slate-900 transition-colors">
                            <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                            </svg>
                        </button>
                        <span className="text-slate-500 text-sm">Back to Profile</span>
                    </div>
                    <h1 className="text-4xl font-display text-slate-900">Edit Story</h1>
                    <p className="text-slate-500 mt-1">Make changes and save or publish your story.</p>
                </div>

                <form onSubmit={onSubmit} className="relative bg-white/80 backdrop-blur-md p-8 rounded-2xl border border-slate-200 shadow-2xl space-y-8">

                    {/* Loading overlay — shown while blog data is fetching */}
                    {loading && (
                        <div className="absolute inset-0 z-20 bg-white/80 backdrop-blur-sm rounded-2xl flex items-center justify-center">
                            <div className="flex flex-col items-center gap-3">
                                <div className="w-10 h-10 rounded-full border-2 border-transparent border-t-violet-500 border-r-pink-500 animate-spin" />
                                <p className="text-sm text-slate-500">Loading your story...</p>
                            </div>
                        </div>
                    )}

                    {/* Cover Image */}
                    <div>
                        <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3">Cover Image</p>
                        <label htmlFor="cover-img" className="block cursor-pointer group">
                            <div className={`relative border border-dashed rounded-xl flex items-center justify-center overflow-hidden h-56 transition-all ${coverSrc ? 'border-violet-500/30' : 'border-slate-300 hover:border-violet-500/40 bg-slate-50'}`}>
                                {coverSrc ? (
                                    <>
                                        <img src={coverSrc} alt="" className="absolute inset-0 w-full h-full object-cover opacity-70 group-hover:opacity-90 transition-opacity" />
                                        <div className="absolute inset-0 bg-gradient-to-t from-white to-transparent opacity-60" />
                                        <span className="relative z-10 text-xs font-bold text-slate-900 bg-slate-100 px-4 py-2 rounded-full border border-slate-200 backdrop-blur-md">Change Cover</span>
                                    </>
                                ) : (
                                    <div className="flex flex-col items-center gap-2 text-slate-500 group-hover:text-violet-600 transition-colors">
                                        <svg xmlns="http://www.w3.org/2000/svg" className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                                        <span className="text-sm font-medium">Click to upload cover image</span>
                                    </div>
                                )}
                            </div>
                            <input id="cover-img" type="file" accept="image/*" hidden onChange={e => setImage(e.target.files[0])} />
                        </label>
                    </div>

                    {/* Title + Category */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="md:col-span-2">
                            <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3">Title</p>
                            <input
                                type="text" required
                                value={title} onChange={e => setTitle(e.target.value)}
                                className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 font-display text-xl outline-none focus:border-violet-500 transition-colors placeholder-slate-600"
                                placeholder="Your story title..."
                            />
                        </div>
                        <div>
                            <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3">Category</p>
                            <select
                                value={category} onChange={e => setCategory(e.target.value)}
                                className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 outline-none focus:border-violet-500 transition-colors appearance-none cursor-pointer"
                            >
                                {blogCategories.filter(c => c !== 'All').map(c => (
                                    <option key={c} value={c} className="bg-white">{c}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    {/* Subtitle */}
                    <div>
                        <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3">Subtitle</p>
                        <input
                            type="text"
                            value={subTitle} onChange={e => setSubTitle(e.target.value)}
                            className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl text-slate-600 outline-none focus:border-violet-500 transition-colors placeholder-slate-600"
                            placeholder="A short hook or description..."
                        />
                    </div>

                    {/* Body */}
                    <div>
                        <div className="flex items-center justify-between mb-3">
                            <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">Body</p>
                            <button
                                type="button"
                                disabled={generating}
                                onClick={generateContent}
                                className="flex items-center gap-2 text-xs font-bold text-violet-600 border border-violet-500/30 px-3 py-1.5 rounded uppercase tracking-widest hover:bg-violet-500/10 transition-colors disabled:opacity-50"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-3.5 h-3.5">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z" />
                                </svg>
                                {generating ? 'Writing...' : 'Multi-Agent AI'}
                            </button>
                        </div>
                        <div className="relative bg-slate-50 border border-slate-200 rounded-xl overflow-hidden focus-within:border-violet-500 transition-colors">
                            <div className="h-80 text-slate-900 font-light p-2">
                                <div ref={editorRef} className="h-full" />
                            </div>
                            {generating && <DraftingStatus />}
                        </div>
                    </div>

                    {/* Footer actions */}
                    <div className="flex items-center justify-between pt-4 border-t border-slate-200">
                        {/* Publish toggle */}
                        <label className="flex items-center gap-3 cursor-pointer select-none group">
                            <div className="relative">
                                <input type="checkbox" className="sr-only peer" checked={isPublished} onChange={e => setIsPublished(e.target.checked)} />
                                <div className="w-12 h-6 bg-slate-100 border border-slate-300 rounded-full peer peer-checked:bg-gradient-to-r peer-checked:from-violet-600 peer-checked:to-pink-600 peer-checked:border-transparent transition-all" />
                                <div className="absolute top-0.5 left-[4px] w-5 h-5 bg-white rounded-full shadow transition-all peer-checked:translate-x-full" />
                            </div>
                            <span className="text-sm font-semibold text-slate-600 group-hover:text-slate-900 transition-colors">
                                {isPublished ? 'Published' : 'Draft'}
                            </span>
                        </label>

                        <div className="flex gap-3">
                            <button type="button" onClick={() => navigate('/profile')} className="px-6 py-2.5 rounded-xl border border-slate-200 text-slate-500 hover:text-slate-900 hover:border-slate-300 transition-colors font-medium text-sm">
                                Cancel
                            </button>
                            <button type="submit" disabled={saving} className="px-8 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-pink-600 text-white font-bold hover:opacity-90 transition-opacity disabled:opacity-50 text-sm">
                                {saving ? 'Saving...' : 'Save Changes'}
                            </button>
                        </div>
                    </div>
                </form>
            </div>

            {/* Quill light mode styles */}
            <style>{`
                .ql-toolbar.ql-snow { border: none !important; border-bottom: 1px solid rgba(0,0,0,0.1) !important; background: rgba(0,0,0,0.02); }
                .ql-container.ql-snow { border: none !important; }
                .ql-snow .ql-stroke { stroke: #475569; }
                .ql-snow .ql-fill, .ql-snow .ql-stroke.ql-fill { fill: #475569; }
                .ql-snow .ql-picker { color: #475569; }
                .ql-editor { font-size: 16px; font-family: 'Inter', sans-serif; font-weight: 300; color: #0f172a; }
                .ql-editor.ql-blank::before { color: #475569; font-style: normal; }
            `}</style>
        </div>
    );
};

export default EditBlog;
