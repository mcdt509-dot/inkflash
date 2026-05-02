import { useAuthState } from 'react-firebase-hooks/auth';
import { auth, signInWithGoogle } from '../lib/firebase';
import { Link } from 'react-router-dom';
import { LogIn, LogOut, User, Plus } from 'lucide-react';
import { motion } from 'motion/react';

export const Navbar = () => {
  const [user] = useAuthState(auth);

  return (
    <nav className="border-b border-white/5 p-6 sticky top-0 bg-immersive-bg/80 backdrop-blur-md z-50">
      <div className="max-w-7xl mx-auto flex justify-between items-center">
        <Link to="/" className="text-2xl font-black tracking-tighter hover:opacity-80 transition-opacity">
          <span className="text-gradient">INKFLASH.</span>
        </Link>
        
        <div className="flex items-center gap-8">
          <Link to="/" className="text-sm font-bold text-immersive-text-muted hover:text-white transition-colors">Discovery</Link>
          {user && (
            <Link to="/create" className="immersive-btn !py-2 text-sm">
              <Plus size={16} />
              Generate
            </Link>
          )}
          
          {user ? (
            <div className="flex items-center gap-4 pl-4 border-l border-white/5">
              <Link to={`/profile/${user.uid}`}>
                <motion.img 
                  whileHover={{ scale: 1.05 }}
                  src={user.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.uid}`} 
                  alt="Avatar" 
                  className="w-9 h-9 rounded-full border border-white/10"
                />
              </Link>
              <button onClick={() => auth.signOut()} className="text-[10px] text-immersive-text-muted uppercase font-bold hover:text-immersive-accent transition-colors">
                Sign Out
              </button>
            </div>
          ) : (
            <button onClick={signInWithGoogle} className="text-sm font-bold text-white hover:text-immersive-accent transition-colors">
              Artist Login
            </button>
          )}
        </div>
      </div>
    </nav>
  );
};
