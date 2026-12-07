import React from 'react';
import Navbar from '../components/Navbar';
import AddBlog from './admin/AddBlog';
import { useAppContext } from '../context/AppContext';
import { Navigate } from 'react-router-dom';

const CreateBlog = () => {
    const { token } = useAppContext();

    if (!token) {
        return <Navigate to="/auth" />;
    }

    return (
        <div className="min-h-screen bg-slate-50 text-slate-900">
            <Navbar />
            <div className="py-12 px-6 sm:px-12 xl:px-20">
                <AddBlog />
            </div>
        </div>
    );
};

export default CreateBlog;
