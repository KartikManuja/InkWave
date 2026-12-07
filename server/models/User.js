import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        lowercase: true
    },
    password: {
        type: String,
        required: true
    },
    avatar: {
        type: String,
        default: "https://cdn-icons-png.flaticon.com/512/149/149071.png"
    },
    bio: {
        type: String,
        default: ""
    },
    bookmarks: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'blog'
    }]
}, {timestamps: true});

const User = mongoose.models.User || mongoose.model("User", userSchema);

export default User;
