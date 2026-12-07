import fs from 'fs'
import jwt from 'jsonwebtoken';
import imagekit from '../configs/imageKit.js';
import Blog from '../models/Blog.js';
import Comment from '../models/Comment.js';
import main from '../configs/gemini.js';

export const addBlog = async (req, res)=>{
    try {
        const {title, subTitle, description, category, isPublished} = JSON.parse(req.body.blog);
        const imageFile = req.file;

        // Check if all fields are present
        if(!title || !description || !category || !imageFile){
            return res.json({success: false, message: "Missing required fields" })
        }

        const fileBuffer = fs.readFileSync(imageFile.path)

        // Upload Image to ImageKit
        const response = await imagekit.upload({
            file: fileBuffer,
            fileName: imageFile.originalname,
            folder: "/blogs"
        })

        // optimization through imagekit URL transformation
        const optimizedImageUrl = imagekit.url({
            path: response.filePath,
            transformation: [
                {quality: 'auto'}, // Auto compression
                {format: 'webp'},  // Convert to modern format
                {width: '1280'}    // Width resizing
            ]
        });

        const image = optimizedImageUrl;
        const author = req.user?.id || null;

        await Blog.create({title, subTitle, description, category, image, isPublished, author})

        res.json({success: true, message: "Blog added successfully"})

    } catch (error) {
        res.json({success: false, message: error.message})
    }
}

export const getAllBlogs = async (req, res)=>{
    try {
        const blogs = await Blog.find({isPublished: true}).populate('author', 'name avatar');
        res.json({success: true, blogs})
    } catch (error) {
        res.json({success: false, message: error.message})
    }
}

export const getBlogById = async (req, res) =>{
    try {
        const { blogId } = req.params;
        const blog = await Blog.findById(blogId).populate('author', 'name avatar bio');
        if(!blog){
            return res.json({ success: false, message: "Blog not found" });
        }
        
        // Increment view count
        blog.views = (blog.views || 0) + 1;
        await blog.save();

        res.json({success: true, blog})
    } catch (error) {
        res.json({success: false, message: error.message})
    }
}

export const deleteBlogById = async (req, res) =>{
    try {
        const { id } = req.body;
        const userId = req.user.id;

        const blog = await Blog.findById(id);
        if (!blog) {
            return res.json({ success: false, message: "Blog not found" });
        }

        // Check if the user is the author
        if (blog.author.toString() !== userId) {
            return res.json({ success: false, message: "Not authorized to delete this blog" });
        }

        await Blog.findByIdAndDelete(id);

        // Delete all comments associated with the blog
        await Comment.deleteMany({blog: id});

        res.json({success: true, message: 'Blog deleted successfully'})
    } catch (error) {
        res.json({success: false, message: error.message})
    }
}


export const togglePublish = async (req, res) =>{
    try {
        const { id } = req.body;
        const userId = req.user.id;

        const blog = await Blog.findById(id);
        if (!blog) {
            return res.json({ success: false, message: "Blog not found" });
        }

        if (blog.author.toString() !== userId) {
            return res.json({ success: false, message: "Not authorized to update this blog" });
        }

        blog.isPublished = !blog.isPublished;
        await blog.save();
        res.json({success: true, message: 'Blog status updated'})
    } catch (error) {
        res.json({success: false, message: error.message})
    }
}


// Anyone can comment; if user is logged in their name is used automatically.
// Name can also be supplied manually for guests.
export const addComment = async (req, res) => {
    try {
        const { blog, name, content } = req.body;
        if (!blog || !name || !content) {
            return res.json({ success: false, message: 'All fields are required' });
        }
        let userId = null;
        const token = req.headers.authorization;
        if (token) {
            try {
                const decoded = jwt.verify(token, process.env.JWT_SECRET);
                userId = decoded?.id || null;
            } catch {
                // Allow guest comments even if an expired/invalid header was sent
            }
        }
        await Comment.create({ blog, user: userId, name, content, isApproved: true }); // auto-approve
        res.json({ success: true, message: 'Comment added!' });
    } catch (error) {
        res.json({ success: false, message: error.message });
    }
}

export const getBlogComments = async (req, res) => {
    try {
        const { blogId } = req.body;
        // No isApproved filter — all comments are visible immediately
        const comments = await Comment.find({ blog: blogId }).sort({ createdAt: -1 });
        res.json({ success: true, comments });
    } catch (error) {
        res.json({ success: false, message: error.message });
    }
}

export const generateContent = async (req, res) => {
    try {
        const { prompt } = req.body;
        if (!prompt) return res.json({ success: false, message: "Prompt is required" });
        const result = await main(prompt);

        if (typeof result === 'object' && result !== null) {
            return res.json({
                success: true,
                content: result.content
                
            });
        }

        res.json({ success: true, content: result });
    } catch (error) {
        res.json({ success: false, message: error.message });
    }
}
export const toggleLike = async (req, res) => {
    try {
        const { blogId } = req.body;
        const userId = req.user.id;

        const blog = await Blog.findById(blogId);
        if (!blog) return res.json({ success: false, message: 'Blog not found' });

        const isLiked = blog.likes.includes(userId);
        if (isLiked) {
            blog.likes = blog.likes.filter(id => id.toString() !== userId);
        } else {
            blog.likes.push(userId);
        }

        await blog.save();
        res.json({ success: true, likes: blog.likes });
    } catch (error) {
        res.json({ success: false, message: error.message });
    }
};

