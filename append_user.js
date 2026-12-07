const fs = require('fs');
const content = \
export const toggleBookmark = async (req, res) => {
    try {
        const { blogId } = req.body;
        const userId = req.user.id;
        
        const user = await User.findById(userId);
        if (!user) {
            return res.json({ success: false, message: 'User not found' });
        }

        const bookmarkIndex = user.bookmarks.indexOf(blogId);
        
        if (bookmarkIndex > -1) {
            user.bookmarks.splice(bookmarkIndex, 1);
        } else {
            user.bookmarks.push(blogId);
        }
        
        await user.save();
        res.json({ success: true, bookmarks: user.bookmarks, isBookmarked: bookmarkIndex === -1 });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message });
    }
};
\;
fs.appendFileSync('server/controllers/userController.js', content);
