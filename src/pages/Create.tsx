import { useState } from 'react';
import { generateTattooFlash, getTattooSuggestions } from '../services/geminiService';
import { createDesign } from '../lib/dbService';
import { useNavigate } from 'react-router-dom';
import { Sparkles, Loader2, ArrowRight, Save } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const STYLES = ['traditional', 'fine line', 'blackwork', 'neo-traditional', 'japanese horimono', 'dotwork', 'tribal'];

export const Create = () => {
  const [prompt, setPrompt] = useState('');
  const [selectedStyle, setSelectedStyle] = useState(STYLES[0]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [tags, setTags] = useState<string[]>([]);
  const navigate = useNavigate();

  const handleGenerate = async () => {
    if (!prompt) return;
    setIsGenerating(true);
    try {
      const img = await generateTattooFlash(prompt, selectedStyle);
      setGeneratedImage(img);
      const suggs = await getTattooSuggestions(prompt);
      setSuggestions(suggs);
    } catch (error) {
      alert("Failed to generate image. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSave = async () => {
    if (!generatedImage) return;
    try {
      await createDesign({
        prompt,
        style: selectedStyle,
        imageUrl: generatedImage,
        tags: [...tags, selectedStyle]
      });
      navigate('/');
    } catch (error) {
      alert("Failed to save design.");
    }
  };

  return (
    <div className="max-w-7xl mx-auto p-12 grid grid-cols-1 lg:grid-cols-[1fr_400px] gap-20 min-h-[calc(100vh-88px)]">
      {/* Left: Preview Card */}
      <section className="relative">
        <div className="aspect-square bg-immersive-card rounded-3xl immersive-border overflow-hidden relative immersive-card-shadow group">
          {/* Pattern BG like the theme */}
          <div className="absolute inset-0 opacity-5 bg-[radial-gradient(#fff_1px,transparent_1px)] bg-[size:30px_30px]"></div>
          
          <AnimatePresence mode="wait">
            {isGenerating ? (
              <motion.div 
                key="loading"
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="absolute inset-0 flex flex-col items-center justify-center bg-black/40 backdrop-blur-xl text-immersive-accent p-12 text-center"
              >
                <Loader2 className="animate-spin mb-6" size={64} />
                <div className="text-3xl font-black tracking-tighter uppercase italic">Visualizing Ink...</div>
                <div className="text-[10px] font-bold uppercase tracking-[3px] mt-4 opacity-40">Gemini Neural Forge v2.5</div>
              </motion.div>
            ) : generatedImage ? (
              <motion.img 
                key="result"
                initial={{ opacity: 0, scale: 1.05 }} animate={{ opacity: 1, scale: 1 }}
                src={generatedImage} 
                alt="Generated" 
                className="w-full h-full object-contain relative z-10"
              />
            ) : (
              <div className="absolute inset-0 flex flex-col items-center justify-center m-12 border-2 border-dashed border-white/5 rounded-2xl text-white/10 text-6xl font-black uppercase text-center p-8 select-none">
                PREVIEW<br />MATRIX
              </div>
            )}
          </AnimatePresence>
          
          {generatedImage && !isGenerating && (
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              className="absolute bottom-6 inset-x-6 z-20 flex gap-3"
            >
              <button onClick={handleSave} className="flex-1 immersive-btn">
                <Save size={18} />
                Confirm & Share
              </button>
              <button onClick={() => setGeneratedImage(null)} className="immersive-btn !bg-white/5 !text-white !shadow-none border border-white/10">
                Discard
              </button>
            </motion.div>
          )}
        </div>
      </section>

      {/* Right: Controls Panel */}
      <section className="flex flex-col gap-10">
        <div>
           <div className="text-[11px] font-black tracking-[4px] text-immersive-accent uppercase mb-2">Artist Studio</div>
          <h1 className="text-5xl font-black tracking-tighter leading-tight text-gradient">
            FORGE NEW<br />FLASH.
          </h1>
        </div>

        <div className="space-y-8">
          <div className="space-y-3">
            <label className="text-[11px] font-black uppercase tracking-[2px] text-immersive-text-muted">Descriptive Concept</label>
            <textarea 
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Describe your design vision..."
              className="w-full bg-white/5 border border-white/10 rounded-2xl p-6 text-sm font-medium focus:border-immersive-accent outline-none min-h-[160px] resize-none transition-colors"
            />
          </div>

          <div className="space-y-3">
            <label className="text-[11px] font-black uppercase tracking-[2px] text-immersive-text-muted">Style Profile</label>
            <div className="flex flex-wrap gap-2">
              {STYLES.map(style => (
                <button
                  key={style}
                  onClick={() => setSelectedStyle(style)}
                  className={`px-4 py-2 rounded-xl text-[10px] font-bold uppercase tracking-widest border transition-all ${selectedStyle === style ? 'bg-immersive-accent text-white border-immersive-accent' : 'bg-transparent border-white/10 text-immersive-text-muted hover:border-white/30'}`}
                >
                  {style}
                </button>
              ))}
            </div>
          </div>

          <button 
            onClick={handleGenerate}
            disabled={isGenerating || !prompt}
            className="w-full immersive-btn py-5 text-lg"
          >
            {isGenerating ? <Loader2 className="animate-spin" /> : <Sparkles className="group-hover:rotate-12" />}
            Generate
          </button>
        </div>

        {suggestions.length > 0 && (
          <div className="p-6 rounded-2xl bg-white/5 immersive-border">
            <div className="text-[10px] font-black uppercase tracking-[2px] text-immersive-accent mb-4">Pro Tips</div>
            <div className="space-y-3">
              {suggestions.map(s => (
                <button 
                  key={s} 
                  onClick={() => setPrompt(s)}
                  className="block w-full text-left font-medium text-xs text-immersive-text-muted hover:text-white transition-colors"
                >
                  → Try: {s}
                </button>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
