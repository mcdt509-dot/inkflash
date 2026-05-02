import { useEffect, useState } from 'react';
import { getDesigns } from '../lib/dbService';
import { FlashCard } from '../components/FlashCard';
import { Loader2 } from 'lucide-react';

export const Home = () => {
  const [designs, setDesigns] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDesigns = async () => {
      const data = await getDesigns();
      if (data) setDesigns(data);
      setLoading(false);
    };
    fetchDesigns();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="animate-spin text-neon-green" size={48} />
      </div>
    );
  }

  return (
    <main className="max-w-7xl mx-auto p-12">
      <header className="mb-16 flex justify-between items-end">
        <div className="title-group">
          <h1 className="text-6xl font-black tracking-tighter text-gradient leading-none">
            INKSPACE.
          </h1>
          <p className="text-immersive-text-muted text-sm font-medium mt-3 tracking-wide uppercase">
            Curated flash from the digital underground.
          </p>
        </div>
        <div className="flex gap-4">
          <div className="immersive-pill">Global Feed</div>
          <div className="immersive-pill !text-immersive-accent">Fresh Assets</div>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {designs.map(design => (
          <FlashCard key={design.id} design={design} />
        ))}
      </div>
    </main>
  );
};
