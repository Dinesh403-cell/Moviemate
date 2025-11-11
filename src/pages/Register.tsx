import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import { FilmIcon, UserIcon, MailIcon, KeyIcon } from 'lucide-react';
import toast from 'react-hot-toast';

const Register = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!name || !email || !password) {
      toast.error('Please fill in all fields');
      return;
    }
    
    if (password.length < 6) {
      toast.error('Password must be at least 6 characters long');
      return;
    }
    
    setLoading(true);
    
    try {
      await register(name, email, password);
      toast.success('Account created successfully!');
      navigate('/');
    } catch (error) {
      toast.error('Failed to create account');
      console.error('Registration error:', error);
    } finally {
      setLoading(false);
    }
  };
  
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="min-h-screen flex flex-col justify-center items-center py-12 px-4 sm:px-6 lg:px-8"
    >
      <div className="absolute inset-0 -z-10">
        <img 
          src="https://images.pexels.com/photos/7991147/pexels-photo-7991147.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2" 
          alt="Background"
          className="w-full h-full object-cover opacity-30"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-netflix-black via-netflix-black/90 to-netflix-black/80" />
      </div>
      
      <div className="max-w-md w-full bg-netflix-black/80 backdrop-blur-sm p-8 rounded-lg shadow-xl border border-gray-800">
        <div className="text-center mb-8">
          <FilmIcon size={40} className="text-netflix-red mx-auto mb-4" />
          <h2 className="text-3xl font-bold">Create Account</h2>
          <p className="mt-2 text-gray-400">
            Join MovieMate to track and review your favorite films
          </p>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="name" className="block text-sm text-gray-400 mb-2">
              Full Name
            </label>
            <div className="relative">
              <input
                id="name"
                name="name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full p-3 pl-10 bg-netflix-black border border-gray-700 rounded-md text-white focus:outline-none focus:border-netflix-red"
                placeholder="John Doe"
              />
              <UserIcon size={18} className="absolute left-3 top-3.5 text-gray-500" />
            </div>
          </div>
          
          <div>
            <label htmlFor="email" className="block text-sm text-gray-400 mb-2">
              Email Address
            </label>
            <div className="relative">
              <input
                id="email"
                name="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full p-3 pl-10 bg-netflix-black border border-gray-700 rounded-md text-white focus:outline-none focus:border-netflix-red"
                placeholder="your@email.com"
              />
              <MailIcon size={18} className="absolute left-3 top-3.5 text-gray-500" />
            </div>
          </div>
          
          <div>
            <label htmlFor="password" className="block text-sm text-gray-400 mb-2">
              Password
            </label>
            <div className="relative">
              <input
                id="password"
                name="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full p-3 pl-10 bg-netflix-black border border-gray-700 rounded-md text-white focus:outline-none focus:border-netflix-red"
                placeholder="••••••••"
              />
              <KeyIcon size={18} className="absolute left-3 top-3.5 text-gray-500" />
            </div>
            <p className="text-xs text-gray-500 mt-1">
              Must be at least 6 characters long
            </p>
          </div>
          
          <div>
            <button
              type="submit"
              disabled={loading}
              className="w-full btn-primary py-3 flex justify-center disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Creating Account...' : 'Create Account'}
            </button>
          </div>
        </form>
        
        <div className="mt-6 text-center text-sm text-gray-400">
          <p>Already have an account?{' '}
            <Link to="/login" className="text-netflix-red hover:underline">
              Sign in
            </Link>
          </p>
        </div>
        
        <div className="mt-8 border-t border-gray-800 pt-6 text-center text-xs text-gray-500">
          <p>
            This is a demo application. User data is stored locally in your browser.
          </p>
          <p className="mt-1">
            No actual authentication or data persistence is implemented.
          </p>
        </div>
      </div>
    </motion.div>
  );
};

export default Register;