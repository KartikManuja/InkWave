const fs = require('fs');
let file = 'client/src/pages/Blog.jsx';
let content = fs.readFileSync(file, 'utf8');

content = content.replace(/const \[hasLiked, setHasLiked\] = useState\(false\)/,
  'const [hasLiked, setHasLiked] = useState(false)\n  const [hasBookmarked, setHasBookmarked] = useState(false)');

content = content.replace(/setHasLiked\(res.blog.likes.includes\(user.id\)\)/,
  'setHasLiked(res.blog.likes.includes(user.id))\n        }\n        if (user && user.bookmarks) {\n          setHasBookmarked(user.bookmarks.some(b => (typeof b === \'object\' && b !== null) ? b._id === res.blog._id : b === res.blog._id))');

content = content.replace(/setHasLiked\(data.likes.includes\(user.id\)\)/,
  'setHasLiked(data.likes.includes(user.id))\n    }\n    if (user && user.bookmarks && data) {\n      setHasBookmarked(user.bookmarks.some(b => (typeof b === \'object\' && b !== null) ? b._id === data._id : b === data._id))');

const bookmarkFunc = \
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
\;

content = content.replace(/const handleLike = async \(\) => \{/, bookmarkFunc + '\n  const handleLike = async () => {');

fs.writeFileSync(file, content);

