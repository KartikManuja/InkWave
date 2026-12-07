import express from 'express';
import { registerUser, loginUser, getUserProfile, updateUserProfile, getUserDashboard, getBlogForEdit, updateBlog, toggleBookmark } from '../controllers/userController.js';
import auth from '../middleware/auth.js';
import upload from '../middleware/multer.js';

const userRouter = express.Router();

userRouter.post('/register', registerUser);
userRouter.post('/login', loginUser);
userRouter.get('/profile', auth, getUserProfile);
userRouter.put('/profile', auth, upload.single('avatar'), updateUserProfile);
userRouter.get('/dashboard', auth, getUserDashboard);
userRouter.get('/blog/:blogId/edit', auth, getBlogForEdit);
userRouter.put('/blog/update', auth, upload.single('image'), updateBlog);
userRouter.post('/bookmark', auth, toggleBookmark);

export default userRouter;
