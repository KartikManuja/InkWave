import React, { useEffect, useRef, useState } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { useAppContext } from '../context/AppContext';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import Moment from 'moment';

// ── Edit Profile Modal ────────────────────────────────────────────────────────
const EditProfileModal = ({ user, onClose, onSave }) => {
    const { axios, token, setUser } = useAppContext();
    const [name, setName] = useState(user.name || '');
    const [bio, setBio] = useState(user.bio || '');
    const [avatarFile, setAvatarFile] = useState(null);
    const [avatarPreview, setAvatarPreview] = useState(user.avatar);
    const [saving, setSaving] = useState(false);
    const fileRef = useRef();

    const handleAvatarChange = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        setAvatarFile(file);
        setAvatarPreview(URL.createObjectURL(file));
    };

    const handleSave = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            const formData = new FormData();
            formData.append('name', name);
            formData.append('bio', bio);
            if (avatarFile) formData.append('avatar', avatarFile);

            const { data } = await axios.put('/api/user/profile', formData, {
                headers: { Authorization: token, 'Content-Type': 'multipart/form-data' }
            });

            if (data.success) {
                setUser({ ...data.user, id: data.user._id });
                toast.success('Profile updated!');
                onSave(data.user);
                onClose();
            } else {
                toast.error(data.message);
            }
        } catch (err) {
            toast.error(err.message);
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm px-4" onClick={onClose}>
            <div className="w-full max-w-lg bg-white rounded-2xl border border-slate-200 shadow-2xl p-8" onClick={e => e.stopPropagation()}>
                <div className="flex items-center justify-between mb-8">
                    <h2 className="text-2xl font-bold text-slate-900">Edit Profile</h2>
                    <button onClick={onClose} className="text-slate-500 hover:text-slate-900 transition-colors">
                        <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                <form onSubmit={handleSave} className="space-y-6">
                    {/* Avatar upload */}
                    <div className="flex flex-col items-center gap-3">
                        <div className="relative group cursor-pointer" onClick={() => fileRef.current.click()}>
                            <div className="w-24 h-24 rounded-full bg-gradient-to-br from-violet-600 to-pink-600 p-0.5">
                                <img src={avatarPreview} alt="avatar" className="w-full h-full rounded-full object-cover border-2 border-[#0f1424]" />
                            </div>
                            <div className="absolute inset-0 rounded-full bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6 text-slate-900" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                                </svg>
                            </div>
                        </div>
                        <p className="text-xs text-slate-500">Click to change photo</p>
                        <input ref={fileRef} type="file" accept="image/*" hidden onChange={handleAvatarChange} />
                    </div>

                    {/* Name */}
                    <div>
                        <label className="block text-sm font-medium text-slate-500 mb-2">Display Name</label>
                        <input
                            type="text"
                            value={name}
                            onChange={e => setName(e.target.value)}
                            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 outline-none focus:border-violet-500 transition-colors"
                            placeholder="Your name"
                        />
                    </div>

                    {/* Bio */}
                    <div>
                        <label className="block text-sm font-medium text-slate-500 mb-2">Bio</label>
                        <textarea
                            value={bio}
                            onChange={e => setBio(e.target.value)}
                            rows={3}
                            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-slate-900 outline-none focus:border-violet-500 transition-colors resize-none"
                            placeholder="Tell readers a little about yourself..."
                        />
                    </div>

                    <div className="flex gap-3 pt-2">
                        <button type="button" onClick={onClose} className="flex-1 py-3 rounded-xl border border-slate-200 text-slate-500 hover:text-slate-900 hover:border-slate-300 transition-colors font-medium">
                            Cancel
                        </button>
                        <button type="submit" disabled={saving} className="flex-1 py-3 rounded-xl bg-gradient-to-r from-violet-600 to-pink-600-white font-bold hover:opacity-90 transition-opacity disabled:opacity-50">
                            {saving ? 'Saving...' : 'Save Changes'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

// ── Delete Confirm Modal ──────────────────────────────────────────────────────
const DeleteModal = ({ blogTitle, onConfirm, onClose }) => (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm px-4" onClick={onClose}>
        <div className="w-full max-w-sm bg-white rounded-2xl border border-slate-200 p-8" onClick={e => e.stopPropagation()}>
            <div className="w-12 h-12 rounded-full bg-red-500/10 flex items-center justify-center mb-4 mx-auto">
                <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
            </div>
            <h3 className="text-xl font-bold text-slate-900 text-center mb-2">Delete Post</h3>
            <p className="text-slate-500 text-sm text-center mb-6">
                Are you sure you want to delete <span className="text-slate-900 font-medium">"{blogTitle}"</span>? This action cannot be undone.
            </p>
            <div className="flex gap-3">
                <button onClick={onClose} className="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-500 hover:text-slate-900 transition-colors font-medium">Cancel</button>
                <button onClick={onConfirm} className="flex-1 py-2.5 rounded-xl bg-red-600 text-slate-900 font-bold hover:bg-red-700 transition-colors">Delete</button>
            </div>
        </div>
    </div>
);

// ── Main Profile Page ─────────────────────────────────────────────────────────
const Profile = () => {
    const { axios, user, setUser, token, navigate } = useAppContext();

    const [posts, setPosts] = useState([]);
    const [drafts, setDrafts] = useState([]);
    const [comments, setComments] = useState([]);
    const [bookmarks, setBookmarks] = useState([]);
    const [activeTab, setActiveTab] = useState('posts');
    const [loading, setLoading] = useState(true);
    const [showEditProfile, setShowEditProfile] = useState(false);
    const [deleteTarget, setDeleteTarget] = useState(null); // { id, title }

    useEffect(() => {
        if (!token) { navigate('/auth'); return; }
        fetchDashboardData();
    }, [token]);

    const fetchDashboardData = async () => {
        setLoading(true);
        try {
            const { data } = await axios.get('/api/user/dashboard', { headers: { Authorization: token } });
            if (data.success) {
                setPosts(data.posts);
                setDrafts(data.drafts);
                setComments(data.comments);
                setBookmarks(data.bookmarks || []);
            } else {
                toast.error(data.message);
            }
        } catch (err) {
            toast.error(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async () => {
        if (!deleteTarget) return;
        try {
            const { data } = await axios.post('/api/blog/delete', { id: deleteTarget.id }, { headers: { Authorization: token } });
            if (data.success) {
                toast.success('Post deleted');
                setPosts(p => p.filter(b => b._id !== deleteTarget.id));
                setDrafts(d => d.filter(b => b._id !== deleteTarget.id));
            } else {
                toast.error(data.message);
            }
        } catch (err) {
            toast.error(err.message);
        } finally {
            setDeleteTarget(null);
        }
    };

    const handleProfileSave = (updatedUser) => {
        setUser({ ...updatedUser, id: updatedUser._id });
    };

    // ── Spinner while loading ────────────────────────────────────────────────
    if (loading || !user) {
        return (
            <div className="min-h-screen bg-slate-50 flex flex-col">
                <Navbar />
                <div className="flex-1 flex items-center justify-center">
                    <div className="w-10 h-10 rounded-full border-2 border-transparent border-t-violet-500 border-r-pink-500 animate-spin" />
                </div>
            </div>
        );
    }

    // ── Helper: blog card for posts and drafts ───────────────────────────────
    const BlogRow = ({ blog, isDraft }) => (
        <div className="flex items-center gap-4 p-4 rounded-2xl hover:bg-slate-100 transition-all border border-transparent hover:border-slate-200 group">
            {/* Thumbnail */}
            <div className="w-20 h-16 rounded-xl overflow-hidden shrink-0 bg-slate-100">
                {blog.image
                    ? <img src={blog.image} alt={blog.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    : <div className="w-full h-full flex items-center justify-center text-slate-600">
                        <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                    </div>
                }
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0">
                <h3 className="text-base font-bold text-slate-900 truncate group-hover:text-violet-600 transition-colors">{blog.title || 'Untitled'}</h3>
                <div className="flex items-center gap-3 mt-1 text-xs text-slate-500">
                    <span>{isDraft ? 'Last edited' : 'Published'} {Moment(blog.updatedAt).fromNow()}</span>
                    {!isDraft && (
                        <>
                            <span>•</span>
                            <span className="flex items-center gap-1">
                                <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 24 24"><path d="M11.645 20.91l-.007-.003-.022-.012a15.247 15.247 0 01-.383-.218 25.18 25.18 0 01-4.244-3.17C4.688 15.36 2.25 12.174 2.25 8.25 2.25 5.322 4.714 3 7.688 3A5.5 5.5 0 0112 5.052 5.5 5.5 0 0116.313 3c2.973 0 5.437 2.322 5.437 5.25 0 3.925-2.438 7.111-4.739 9.256a25.175 25.175 0 01-4.244 3.17 15.247 15.247 0 01-.383.219l-.022.012-.007.004-.003.001a.752.752 0 01-.704 0l-.003-.001z" /></svg>
                                {blog.likes?.length || 0}
                            </span>
                        </>
                    )}
                    {isDraft && <span className="px-2 py-0.5 bg-amber-500/10 text-amber-400 rounded-md border border-amber-500/20 text-xs">Draft</span>}
                </div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2 shrink-0">
                {!isDraft && (
                    <button
                        onClick={() => navigate(`/blog/${blog._id}`)}
                        className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-all"
                        title="View post"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                    </button>
                )}
                <button
                    onClick={() => navigate(`/edit/${blog._id}`)}
                    className="p-2 rounded-lg text-slate-500 hover:text-violet-600 hover:bg-violet-500/10 transition-all"
                    title="Edit"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                </button>
                <button
                    onClick={() => setDeleteTarget({ id: blog._id, title: blog.title })}
                    className="p-2 rounded-lg text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition-all"
                    title="Delete"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                </button>
            </div>
        </div>
    );

    // ── Render ───────────────────────────────────────────────────────────────
    return (
        <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col selection:bg-violet-500/30">
            <Navbar />

            {/* Modals */}
            {showEditProfile && (
                <EditProfileModal user={user} onClose={() => setShowEditProfile(false)} onSave={handleProfileSave} />
            )}
            {deleteTarget && (
                <DeleteModal blogTitle={deleteTarget.title} onConfirm={handleDelete} onClose={() => setDeleteTarget(null)} />
            )}

            <main className="flex-1 max-w-4xl mx-auto w-full px-6 py-12">

                {/* ── Profile Header ── */}
                <div className="flex flex-col sm:flex-row items-center sm:items-start gap-8 mb-12">
                    {/* Avatar with edit overlay */}
                    <div className="relative group cursor-pointer shrink-0" onClick={() => setShowEditProfile(true)}>
                        <div className="w-28 h-28 rounded-full bg-gradient-to-br from-violet-600 to-pink-600 p-0.5">
                            <img src={user.avatar} alt={user.name} className="w-full h-full rounded-full object-cover border-4 border-[#080b14]" />
                        </div>
                        <div className="absolute inset-0 rounded-full bg-slate-100 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                            <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6 text-slate-900" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                            </svg>
                            <span className="text-slate-900 text-xs mt-1 font-medium">Edit</span>
                        </div>
                    </div>

                    {/* Name, Bio, Stats */}
                    <div className="flex-1 text-center sm:text-left">
                        <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-3">
                            <h1 className="text-3xl font-bold">{user.name}</h1>
                            <button
                                onClick={() => setShowEditProfile(true)}
                                className="self-center sm:self-auto px-4 py-1.5 text-xs font-bold border border-slate-300 rounded-full text-slate-600 hover:text-slate-900 hover:border-violet-500/50 hover:bg-violet-500/5 transition-all uppercase tracking-wider"
                            >
                                Edit Profile
                            </button>
                        </div>
                        <p className="text-slate-500 text-sm leading-relaxed mb-5 max-w-xl">
                            {user.bio || <span className="italic text-slate-600">No bio yet. Click "Edit Profile" to add one.</span>}
                        </p>
                        {/* Stats */}
                        <div className="flex items-center justify-center sm:justify-start gap-8">
                            {[
                                { label: 'Posts', value: posts.length },
                                { label: 'Drafts', value: drafts.length },
                                { label: 'Comments', value: comments.length },
                                { label: 'Likes', value: posts.reduce((sum, p) => sum + (p.likes?.length || 0), 0) },
                            ].map(({ label, value }) => (
                                <div key={label} className="flex flex-col items-center sm:items-start">
                                    <span className="text-2xl font-black text-slate-900">{value}</span>
                                    <span className="text-xs text-slate-500 uppercase tracking-widest">{label}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* ── Tabs ── */}
                <div className="flex gap-6 border-b border-slate-200 mb-8 overflow-x-auto">
                    {[
                        { key: 'posts', label: 'Posts', count: posts.length },
                        { key: 'drafts', label: 'Drafts', count: drafts.length },
                        { key: 'comments', label: 'Comments', count: comments.length },
                        { key: 'bookmarks', label: 'Saved', count: bookmarks.length },
                    ].map(({ key, label, count }) => (
                        <button
                            key={key}
                            onClick={() => setActiveTab(key)}
                            className={`pb-4 text-sm font-medium uppercase tracking-wider relative whitespace-nowrap flex items-center gap-2 transition-colors ${activeTab === key ? 'text-slate-900' : 'text-slate-500 hover:text-slate-600'}`}
                        >
                            {label}
                            <span className={`text-xs px-1.5 py-0.5 rounded-md ${activeTab === key ? 'bg-violet-500/20 text-violet-700' : 'bg-slate-100 text-slate-500'}`}>{count}</span>
                            {activeTab === key && <span className="absolute bottom-0 left-0 w-full h-0.5 bg-gradient-to-r from-violet-500 to-pink-500 rounded-t" />}
                        </button>
                    ))}
                </div>

                {/* ── Tab Panels ── */}
                <div className="min-h-[300px]">

                    {/* Posts */}
                    {activeTab === 'posts' && (
                        posts.length === 0
                            ? <EmptyState icon="✍️" message="You haven't published any posts yet." cta="Write your first post" onClick={() => navigate('/create')} />
                            : <div className="space-y-2">{posts.map(p => <BlogRow key={p._id} blog={p} isDraft={false} />)}</div>
                    )}

                    {/* Drafts */}
                    {activeTab === 'drafts' && (
                        drafts.length === 0
                            ? <EmptyState icon="📝" message="No drafts saved." cta="Start writing" onClick={() => navigate('/create')} />
                            : <div className="space-y-2">{drafts.map(d => <BlogRow key={d._id} blog={d} isDraft={true} />)}</div>
                    )}

                    {/* Comments */}
                    {activeTab === 'comments' && (
                        comments.length === 0
                            ? <EmptyState icon="💬" message="No comments received yet. Publish posts to start conversations!" />
                            : (
                                <div className="space-y-4">
                                    {comments.map(c => (
                                        <div key={c._id} className="p-5 rounded-2xl bg-slate-100 border border-slate-200 hover:border-slate-200 transition-colors">
                                            <div className="flex items-center gap-3 mb-3">
                                                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-violet-600 to-pink-600 flex items-center justify-center text-sm font-bold shrink-0">
                                                    {c.name.charAt(0).toUpperCase()}
                                                </div>
                                                <div>
                                                    <p className="font-bold text-sm text-slate-900">{c.name}</p>
                                                    <p className="text-xs text-slate-500">
                                                        on{' '}
                                                        <button onClick={() => navigate(`/blog/${c.blog?._id}`)} className="text-violet-600 hover:underline font-medium">
                                                            {c.blog?.title || 'a post'}
                                                        </button>
                                                        {' '}· {Moment(c.createdAt).fromNow()}
                                                    </p>
                                                </div>
                                            </div>
                                            <p className="text-slate-600 text-sm leading-relaxed pl-12">{c.content}</p>
                                        </div>
                                    ))}
                                </div>
                            )
                    )}

                    {/* Bookmarks */}
                    {activeTab === 'bookmarks' && (
                        bookmarks.length === 0
                            ? <EmptyState icon="🔖" message="No saved posts yet. Explore and save stories to read later!" cta="Explore Stories" onClick={() => navigate('/')} />
                            : <div className="space-y-2">{bookmarks.map(b => <BlogRow key={b._id} blog={b} isDraft={false} />)}</div>
                    )}
                </div>
            </main>

            <Footer />
        </div>
    );
};

// ── Empty State helper ────────────────────────────────────────────────────────
const EmptyState = ({ icon, message, cta, onClick }) => (
    <div className="flex flex-col items-center justify-center py-20 text-center">
        <span className="text-5xl mb-4">{icon}</span>
        <p className="text-slate-500 mb-4">{message}</p>
        {cta && (
            <button onClick={onClick} className="px-6 py-2.5 bg-violet-600/20 hover:bg-violet-600/40 border border-violet-500/30 rounded-full text-violet-700 text-sm font-medium transition-colors">
                {cta}
            </button>
        )}
    </div>
);

export default Profile;
