import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { getArtistProfile } from '../lib/dbService';
import { db } from '../lib/firebase';
import { collection, query, where, getDocs, orderBy } from 'firebase/firestore';
import { FlashCard } from '../components/FlashCard';
import { Loader2, Palette } from 'lucide-react';

export const Profile = () => {
  const { userId } = useParams();
  const [profile, setProfile] = useState<any>(null);
  const [designs, setDesigns] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      if (!userId) return;
      
      try {
        const profileData = await getArtistProfile(userId);
        setProfile(profileData);

        const q = query(
          collection(db, 'designs'), 
          where('authorId', '==', userId),
          orderBy('createdAt', 'desc')
        );
        const snapshot = await getDocs(q);
        setDesigns(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      } catch (error) {
        console.error("Profile fetch error:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [userId]);

  if (loading) return <div className="min-h-screen flex items-center justify-center text-neon-green"><Loader2 className="animate-spin" /></div>;

  return (
    <div className="max-w-7xl mx-auto p-12">
      <div className="mb-16 border-b border-white/5 pb-16 flex flex-col md:flex-row gap-12 items-center md:items-end">
        <div className="w-48 h-48 rounded-3xl immersive-border bg-immersive-card overflow-hidden immersive-card-shadow">
          <img 
            src={profile?.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${userId}`} 
            alt="Profile" 
            className="w-full h-full object-cover"
          />
        </div>
        <div className="flex-1 text-center md:text-left">
           <div className="text-[11px] font-black tracking-[4px] text-immersive-accent uppercase mb-2">Studio Artist</div>
          <h1 className="text-7xl font-black tracking-tighter text-gradient mb-6">
            {profile?.displayName || (profile?.email ? profile.email.split('@')[0] : 'Artist')}
          </h1>
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-4">
            <div className="immersive-pill !bg-immersive-accent !text-white border-none">Verified Merchant</div>
            <div className="immersive-pill flex items-center gap-2">
              <Palette size={14} />
              {designs.length} Flash Original
            </div>
          </div>
          {profile?.bio && <p className="mt-8 text-immersive-text-muted text-sm max-w-xl leading-relaxed">{profile.bio}</p>}
        </div>
      </div>

      <h2 className="text-3xl font-black tracking-tighter uppercase mb-10 text-gradient">Portfolio Collection</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {designs.map(design => (
          <FlashCard key={design.id} design={design} />
        ))}
        {designs.length === 0 && (
          <div className="col-span-full py-32 text-center rounded-3xl border border-dashed border-white/5 bg-white/2">
             <p className="text-immersive-text-muted font-bold text-xs uppercase tracking-widest">No flash shared by this artist yet.</p>
          </div>
        )}
      </div>
    </div>
  );
};
