import {createContext, useContext, useEffect, useState} from 'react'
import axios from "axios";
import {useNavigate} from 'react-router-dom'
import toast from 'react-hot-toast';


axios.defaults.baseURL = import.meta.env.VITE_BASE_URL;

const AppContext = createContext();

export const AppProvider = ({ children })=>{

    const navigate = useNavigate()

    const [token, setToken] = useState(null)
    const [user, setUser] = useState(null)
    const [blogs, setBlogs] = useState([])
    const [input, setInput] = useState("")

    const fetchBlogs = async ()=>{
        try {
           const {data} = await axios.get('/api/blog/all');
           data.success ? setBlogs(data.blogs) : toast.error(data.message)
        } catch (error) {
            toast.error(error.message)
        }
    }

    const fetchUserProfile = async (token) => {
        try {
            const {data} = await axios.get('/api/user/profile', {
                headers: { Authorization: token }
            });
            if(data.success) {
                setUser(data.user);
            }
        } catch (error) {
            console.error("Failed to fetch user profile", error);
        }
    }

    useEffect(()=>{
        fetchBlogs();
        const storedToken = localStorage.getItem('token');
        if(storedToken){
            setToken(storedToken);
            axios.defaults.headers.common['Authorization'] = `${storedToken}`;
            // Try fetching user profile to see if it's a normal user
            fetchUserProfile(storedToken);
        }
    },[])

    const logout = () => {
        setToken(null);
        setUser(null);
        localStorage.removeItem('token');
        delete axios.defaults.headers.common['Authorization'];
        navigate('/');
    }

    const value = {
        axios, navigate, token, setToken, user, setUser, blogs, setBlogs, input, setInput, logout
    }

    return (
        <AppContext.Provider value={value}>
            {children}
        </AppContext.Provider>
    )
}

export const useAppContext = ()=>{
    return useContext(AppContext)
};