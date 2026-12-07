# 🌊 InkWave

**InkWave** is a modern, full-stack blogging and storytelling platform. Built with the MERN stack, it features a clean light-mode UI, AI-assisted content generation, rich text editing, and engaging social features.

![InkWave Preview](https://via.placeholder.com/1000x500?text=InkWave+Modern+Blogging+Platform) *(Replace with an actual screenshot)*

---

## ✨ Features

- **Authentication & Profiles:** Secure JWT-based user registration, login, and profile management (avatars, bio).
- **Rich Text Editor:** Write and format beautiful stories using the integrated Quill rich-text editor.
- **🤖 AI Co-writer:** Instantly generate complete blog structures or draft content using the integrated Gemini/Groq AI API.
- **Social Interactions:** 
  - **Likes & Comments:** Engage with other authors.
  - **Bookmarks:** Save stories to your personalized reading list.
  - **Views Tracker:** Track how many times your stories have been read.
- **Dashboard:** Manage your published posts, unpublished drafts, and monitor comments from a centralized profile hub.
- **Modern UI:** A stunning, fully responsive "Light Mode" design utilizing Tailwind CSS and Framer Motion for smooth animations.
- **Search:** Instantly filter articles by title, category, or author name.

---

## 🛠️ Tech Stack

**Frontend:**
- [React 19](https://react.dev/) + [Vite](https://vitejs.dev/)
- [Tailwind CSS](https://tailwindcss.com/) (Styling)
- [React Router v6](https://reactrouter.com/) (Routing)
- [Framer Motion](https://www.framer.com/motion/) (Animations)
- [React Quill](https://github.com/zenoamaro/react-quill) (Rich Text)

**Backend:**
- [Node.js](https://nodejs.org/) & [Express.js](https://expressjs.com/)
- [MongoDB](https://www.mongodb.com/) & [Mongoose](https://mongoosejs.com/)
- [JSON Web Tokens (JWT)](https://jwt.io/) (Authentication)
- [ImageKit](https://imagekit.io/) (Image CDN and upload storage)

---

## 🚀 Getting Started

Follow these instructions to set up the project locally.

### Prerequisites
- Node.js (v18+)
- MongoDB connection string (Local or MongoDB Atlas)
- ImageKit API keys
- Groq / Gemini API key (for the AI features)

### 1. Clone the repository
```bash
git clone https://github.com/KartikManuja/InkWave.git
cd InkWave
```

### 2. Backend Setup
Navigate to the server directory and install dependencies:
```bash
cd server
npm install
```

Create a `.env` file in the `server` folder and add the following variables:
```env
# Database
MONGODB_URI=your_mongodb_connection_string

# Authentication Secret
JWT_SECRET=your_jwt_secret_key

# ImageKit Configuration (for image uploads)
IMAGEKIT_URL_ENDPOINT=your_imagekit_url_endpoint
IMAGEKIT_PUBLIC_KEY=your_imagekit_public_key
IMAGEKIT_PRIVATE_KEY=your_imagekit_private_key

# AI Configuration (Groq / Gemini)
GEMINI_API_KEY=your_groq_or_gemini_api_key
```

Start the backend server:
```bash
npm run server
```
*(The server will start on http://localhost:3000)*

### 3. Frontend Setup
Open a new terminal, navigate to the client directory, and install dependencies:
```bash
cd client
npm install
```

Start the frontend development server:
```bash
npm run dev
```
*(The client will start on http://localhost:5173)*

---

## 📂 Project Structure

```text
InkWave/
├── client/                 # React Frontend (Vite)
│   ├── src/
│   │   ├── components/     # Reusable UI components (Navbar, BlogCard, etc.)
│   │   ├── context/        # Global state management (AppContext)
│   │   ├── pages/          # Main application views (Home, Blog, Profile, Auth)
│   │   └── index.css       # Tailwind configuration and global styles
├── server/                 # Node.js/Express Backend
│   ├── configs/            # Database, ImageKit, and AI configurations
│   ├── controllers/        # Route logic (Auth, Blogs, Users)
│   ├── middleware/         # JWT Auth verification and Multer uploads
│   ├── models/             # Mongoose schemas (User, Blog, Comment)
│   └── routes/             # Express API endpoints
└── README.md
```

---

## 📜 License
This project is open-source and available under the [MIT License](LICENSE).
