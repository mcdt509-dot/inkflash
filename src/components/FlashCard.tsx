import { motion } from 'motion/react';
import { Heart, Share2, Tag } from 'lucide-react';
import { likeDesign } from '../lib/dbService';
import { useState } from 'react';

export const FlashCard = ({ design }: { design: any, key?: any }) => {
  const [liked, setLiked] = useState(false);
  const [localLikes, setLocalLikes] = useState(design.likesCount);

  const handleLike = async () => {
    if (liked) return;
    setLiked(true);
    setLocalLikes(prev => prev + 1);
    await likeDesign(design.id);
  };

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true }}
      className="bg-immersive-card rounded-2xl overflow-hidden immersive-border immersive-card-shadow group relative"
    >
      <div className="aspect-square bg-black">
        <img 
          src={design.imageUrl} 
          alt={design.prompt} 
          className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-all duration-700"
          referrerPolicy="no-referrer"
        />
        {/* Pattern Overlay */}
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#333_1px,transparent_1px)] bg-[size:20px_20px] pointer-events-none"></div>
      </div>
      
      <div className="absolute inset-x-0 bottom-0 p-6 bg-gradient-to-t from-black/95 via-black/40 to-transparent">
        <div className="flex justify-between items-end">
          <div>
            <div className="text-[10px] text-immersive-accent font-black uppercase tracking-[2px] mb-1">
               {design.authorEmail?.split('@')[0] || 'Studio Artist'}
            </div>
            <h3 className="font-bold text-lg text-white leading-tight line-clamp-1">
              {design.prompt}
            </h3>
          </div>
          <motion.button 
            whileTap={{ scale: 0.8 }}
            onClick={handleLike}
            className={`flex items-center gap-1.5 immersive-pill !bg-black/40 backdrop-blur-sm transition-colors ${liked ? 'text-immersive-accent border-immersive-accent/30' : 'hover:text-white'}`}
          >
            <Heart size={12} className={liked ? 'fill-current' : ''} />
            {localLikes}
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
};
