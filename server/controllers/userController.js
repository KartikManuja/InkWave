import fs from 'fs';
import Blog from '../models/Blog.js';
import Comment from '../models/Comment.js';
import User from '../models/User.js';
import imagekit from '../configs/imageKit.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

// ── Register ────────────────────────────────────────────────────────────────
export const registerUser = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.json({ success: false, message: "Please provide all required fields" });
        }

        const userExists = await User.findOne({ email });
        if (userExists) {
            return res.json({ success: false, message: "User already exists with this email" });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const user = await User.create({ name, email, password: hashedPassword });

        const token = jwt.sign({ id: user._id, role: 'user' }, process.env.JWT_SECRET, { expiresIn: '7d' });

        res.json({
            success: true, token,
            user: { id: user._id, name: user.name, email: user.email, avatar: user.avatar, bio: user.bio }
        });
    } catch (error) {
        res.json({ success: false, message: error.message });
    }
};

// ── Login ────────────────────────────────────────────────────────────────────
export const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email });
        if (!user) return res.json({ success: false, message: "Invalid email or password" });

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.json({ success: false, message: "Invalid email or password" });

        const token = jwt.sign({ id: user._id, role: 'user' }, process.env.JWT_SECRET, { expiresIn: '7d' });

        res.json({
            success: true, token,
            user: { id: user._id, name: user.name, email: user.email, avatar: user.avatar, bio: user.bio }
        });
    } catch (error) {
        res.json({ success: false, message: error.message });
    }
};

// ── Get Profile ──────────────────────────────────────────────────────────────
export const getUserProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select('-password');
        if (!user) return res.json({ success: false, message: "User not found" });
        res.json({ success: true, user });
    } catch (error) {
        res.json({ success: false, message: error.message });
    }
};

// ── Update Profile (name, bio, avatar) ──────────────────────────────────────
export const updateUserProfile = async (req, res) => {
    try {
        const { name, bio } = req.body;
        const updateData = {};

        if (name) updateData.name = name;
        if (bio !== undefined) updateData.bio = bio;

        // If a new avatar was uploaded, push it to ImageKit and get optimised URL
        if (req.file) {
            const fileBuffer = fs.readFileSync(req.file.path);
            const response = await imagekit.upload({
                file: fileBuffer,
                fileName: req.file.originalname,
                folder: '/avatars'
            });
            updateData.avatar = imagekit.url({
                path: response.filePath,
                transformation: [{ quality: 'auto' }, { format: 'webp' }, { width: '300' }]
            });
        }

        const user = await User.findByIdAndUpdate(req.user.id, updateData, { new: true }).select('-password');
        res.json({ success: true, user });
    } catch (error) {
        res.json({ success: false, message: error.message });
    }
};

// ── Get User Dashboard (posts, drafts, comments received) ───────────────────
export const getUserDashboard = async (req, res) => {
    try {
        const userId = req.user.id;
        const user = await User.findById(userId)
            .populate({
                path: 'bookmarks',
                populate: { path: 'author', select: 'name avatar bio' }
            })
            .select('-password');

        const allUserBlogs = await Blog.find({ author: userId }).sort({ createdAt: -1 });
        const posts = allUserBlogs.filter(b => b.isPublished);
        const drafts = allUserBlogs.filter(b => !b.isPublished);

        const blogIds = allUserBlogs.map(b => b._id);
        const comments = await Comment.find({ blog: { $in: blogIds } })
            .populate('blog', 'title')
            .sort({ createdAt: -1 });

        res.json({ success: true, user, posts, drafts, comments, bookmarks: user.bookmarks });
    } catch (error) {
        res.json({ success: false, message: error.message });
    }
};

// ── Get a single blog for editing (must be author) ───────────────────────────
export const getBlogForEdit = async (req, res) => {
    try {
        const { blogId } = req.params;
        const blog = await Blog.findById(blogId);
        if (!blog) return res.json({ success: false, message: "Blog not found" });
        if (blog.author?.toString() !== req.user.id) {
            return res.json({ success: false, message: "Unauthorized" });
        }
        res.json({ success: true, blog });
    } catch (error) {
        res.json({ success: false, message: error.message });
    }
};

// ── Update / save a draft or published post ──────────────────────────────────
export const updateBlog = async (req, res) => {
    try {
        const { blogId, title, subTitle, description, category, isPublished } = req.body;
        const blog = await Blog.findById(blogId);
        if (!blog) return res.json({ success: false, message: "Blog not found" });
        if (blog.author?.toString() !== req.user.id) {
            return res.json({ success: false, message: "Unauthorized" });
        }

        const updateData = { title, subTitle, description, category, isPublished };

        // If a new cover image is provided, upload to ImageKit
        if (req.file) {
            const fileBuffer = fs.readFileSync(req.file.path);
            const response = await imagekit.upload({
                file: fileBuffer,
                fileName: req.file.originalname,
                folder: '/blogs'
            });
            updateData.image = imagekit.url({
                path: response.filePath,
                transformation: [{ quality: 'auto' }, { format: 'webp' }, { width: '1280' }]
            });
        }

        const updated = await Blog.findByIdAndUpdate(blogId, updateData, { new: true });
        res.json({ success: true, blog: updated, message: "Blog updated successfully" });
    } catch (error) {
        res.json({ success: false, message: error.message });
    }
};

export const toggleBookmark = async (req, res) => {
    try {
        const { blogId } = req.body;
        const userId = req.user.id;
        
        const user = await User.findById(userId);
        if (!user) {
            return res.json({ success: false, message: "User not found" });
        }

        const bookmarkIndex = user.bookmarks.indexOf(blogId);
        let isBookmarked = false;
        
        if (bookmarkIndex > -1) {
            user.bookmarks.splice(bookmarkIndex, 1);
        } else {
            user.bookmarks.push(blogId);
            isBookmarked = true;
        }
        
        await user.save();
        res.json({ success: true, bookmarks: user.bookmarks, isBookmarked });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message });
    }
};
