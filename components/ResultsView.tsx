import React, { useState, useEffect, useRef } from 'react';
import { AnalysisResult, RoutineStep, NaturalRemedy, Hairstyle } from '../types';
import { generateVisualisation, getAlternativeHairstyle } from '../services/geminiService';

interface ResultsViewProps {
  result: AnalysisResult;
  userImage: string;
  onRetake: () => void;
  onAdminTrigger?: () => void;
}

const RoutineCard = ({ 
    title, 
    steps, 
    colorClass, 
    onVisualize, 
    image, 
    loading 
}: { 
    title: string, 
    steps: RoutineStep[], 
    colorClass: string,
    onVisualize: () => void,
    image?: string,
    loading?: boolean
}) => (
  <div className={`bg-white dark:bg-slate-900 rounded-xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm mb-4 relative overflow-hidden transition-colors duration-300`}>
      <div className={`absolute top-0 left-0 w-1 h-full ${colorClass}`}></div>
      <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <h4 className="font-bold text-slate-900 dark:text-slate-100 text-lg">{title}</h4>
            <span className="text-[10px] uppercase font-bold tracking-widest bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-700">Homemade</span>
          </div>
      </div>
      <ul className="space-y-4 mb-4">
          {steps.map((s, i) => (
              <li key={i} className="flex gap-4 text-sm relative z-10">
                  <span className={`flex-shrink-0 w-6 h-6 rounded-full ${colorClass.replace('bg-', 'bg-opacity-20 text-')} font-bold flex items-center justify-center text-xs mt-0.5`}>
                      {i + 1}
                  </span>
                  <div>
                      <div className="font-bold text-slate-800 dark:text-slate-200">{s.product}</div>
                      <div className="text-slate-500 dark:text-slate-400 text-xs mt-1 italic">"{s.purpose}"</div>
                  </div>
              </li>
          ))}
      </ul>
      
      {/* Visualization Section */}
      <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
          <button 
            onClick={onVisualize}
            disabled={!!image || loading}
            className="w-full py-2 bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-lg text-xs font-bold hover:bg-slate-100 dark:hover:bg-slate-700 transition flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
              {loading ? (
                  <div className="w-3 h-3 border-2 border-slate-400 border-t-transparent rounded-full animate-spin"></div>
              ) : (
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
              )}
              {image ? "Result Generated" : "Visualize this Routine"}
          </button>
          
          {image && (
             <>
                 <div className="mt-3 rounded-lg overflow-hidden h-40 w-full relative animate-in fade-in duration-500 group">
                     <img src={image} alt="Routine Result" className="w-full h-full object-cover" />
                     <div className="absolute top-2 left-2 bg-black/60 backdrop-blur-sm px-2 py-0.5 rounded text-[10px] font-bold text-white">
                        AFTER
                     </div>
                 </div>
                 <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-2 text-center leading-tight italic">
                    Caution: The images are not accurate and only generate by prediction of AI. We are not responsible for the AI generated image.
                 </p>
             </>
          )}
      </div>
  </div>
);

const RemedyCard = ({ 
    remedy, 
    onVisualize, 
    image, 
    loading 
}: { 
    remedy: NaturalRemedy, 
    onVisualize: () => void, 
    image?: string, 
    loading?: boolean 
}) => (
    <div className="bg-gradient-to-br from-green-50 to-white dark:from-green-950/30 dark:to-slate-900 rounded-2xl p-5 border border-green-200 dark:border-green-500/20 mb-4 transition-colors duration-300">
        <div className="flex justify-between items-start mb-2">
            <h4 className="font-bold text-green-700 dark:text-green-300 text-lg">{remedy.name}</h4>
            <span className="px-2 py-1 bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-400 text-[10px] uppercase font-bold rounded tracking-wider">{remedy.targetCondition}</span>
        </div>
        <div className="text-xs text-slate-500 dark:text-slate-400 font-bold uppercase mb-2 flex items-center gap-1">
             <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
             </svg>
            Ingredients
        </div>
        <div className="flex flex-wrap gap-2 mb-4">
            {remedy.ingredients.map((ing, i) => (
                <span key={i} className="px-2 py-1 bg-slate-100 dark:bg-slate-800 rounded text-xs text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">{ing}</span>
            ))}
        </div>
        <div className="text-xs text-slate-500 dark:text-slate-400 font-bold uppercase mb-1 flex items-center gap-1">
             <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
             </svg>
             Instructions
        </div>
        <p className="text-sm text-slate-700 dark:text-slate-200 mb-3 leading-relaxed">{remedy.instructions}</p>
        <div className="flex items-center gap-2 mb-4">
             <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
             </svg>
             <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">{remedy.frequency}</span>
        </div>

        {/* Visualization Button */}
        <button 
            onClick={onVisualize}
            disabled={!!image || loading}
            className="w-full py-2 bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-200 rounded-lg text-xs font-bold hover:bg-green-200 dark:hover:bg-green-900/50 transition flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed border border-green-200 dark:border-green-500/20"
        >
             {loading ? (
                  <div className="w-3 h-3 border-2 border-green-600 border-t-transparent rounded-full animate-spin"></div>
              ) : (
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
              )}
             {image ? "Result Generated" : "Visualize Result"}
        </button>

        {image && (
             <>
                 <div className="mt-3 rounded-lg overflow-hidden h-40 w-full relative animate-in fade-in duration-500 border border-green-200 dark:border-green-500/30 group">
                     <img src={image} alt="Remedy Result" className="w-full h-full object-cover" />
                     <div className="absolute top-2 left-2 bg-green-600/90 backdrop-blur-sm px-2 py-0.5 rounded text-[10px] font-bold text-white">
                        PROJECTED RESULT
                     </div>
                 </div>
                 <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-2 text-center leading-tight italic">
                    Caution: The images are not accurate and only generate by prediction of AI. We are not responsible for the AI generated image.
                 </p>
             </>
        )}
    </div>
);

export const ResultsView: React.FC<ResultsViewProps> = ({ result, userImage, onRetake, onAdminTrigger }) => {
  const [recommendations, setRecommendations] = useState<Hairstyle[]>(result.recommendations);
  
  const [generatedImages, setGeneratedImages] = useState<Record<string, string>>({});
  // Updated type to store image URL and its type
  const [extraImages, setExtraImages] = useState<Record<string, Array<{url: string, type: 'closeup' | 'natural' | 'original'}>>>({});
  
  const [loadingImages, setLoadingImages] = useState<Record<string, boolean>>({});
  const [loadingStatus, setLoadingStatus] = useState<Record<string, string>>({});
  const [feedback, setFeedback] = useState<Record<string, 'like' | 'dislike'>>({});
  const [tipsOpen, setTipsOpen] = useState<Record<number, boolean>>({});
  const [regenCounts, setRegenCounts] = useState<Record<number, number>>({});
  
  // Remedy & Routine Images State
  const [remedyImages, setRemedyImages] = useState<Record<number, string>>({});
  const [loadingRemedies, setLoadingRemedies] = useState<Record<number, boolean>>({});
  const [routineImages, setRoutineImages] = useState<Record<string, string>>({});
  const [loadingRoutines, setLoadingRoutines] = useState<Record<string, boolean>>({});

  const generatedRefs = useRef<Set<string>>(new Set());

  // Auto-generate hairstyle images on mount
  useEffect(() => {
    const generateAllHairstyles = async () => {
      for (const style of recommendations) {
        if (generatedRefs.current.has(style.name)) continue;
        
        generatedRefs.current.add(style.name);
        setLoadingImages(prev => ({ ...prev, [style.name]: true }));
        setLoadingStatus(prev => ({ ...prev, [style.name]: 'Generating look...' }));

        try {
          const imageUrl = await generateVisualisation(userImage, 'hair', style.name, style.description, 'front');
          if (imageUrl) {
            setGeneratedImages(prev => ({ ...prev, [style.name]: imageUrl }));
          }
        } catch (err) {
          console.error(`Failed to generate ${style.name}`, err);
        } finally {
          setLoadingImages(prev => ({ ...prev, [style.name]: false }));
        }
      }
    };

    generateAllHairstyles();
  }, [recommendations, userImage]);

  const handleRegenerate = async (index: number, currentStyle: Hairstyle) => {
    const styleName = currentStyle.name;
    const currentCount = regenCounts[index] || 0;

    setFeedback(prev => {
        const next = {...prev};
        delete next[styleName];
        return next;
    });

    setLoadingImages(prev => ({ ...prev, [styleName]: true }));

    try {
        if (currentCount < 2) {
            // STRATEGY 1: Generate a Variation
            setLoadingStatus(prev => ({ ...prev, [styleName]: 'Refining variation...' }));
            const negativePrompt = " The user disliked the previous generation. Generate a SIGNIFICANTLY DIFFERENT variation of this style. Change the length, texture, or taper height to look different.";
            const imageUrl = await generateVisualisation(userImage, 'hair', styleName, currentStyle.description + negativePrompt, 'front');
            
            if (imageUrl) {
                setGeneratedImages(prev => ({ ...prev, [styleName]: imageUrl }));
                setExtraImages(prev => {
                    const next = {...prev};
                    delete next[styleName];
                    return next;
                });
            }
            setRegenCounts(prev => ({ ...prev, [index]: currentCount + 1 }));

        } else {
            // STRATEGY 2: Replace Hairstyle
            setLoadingStatus(prev => ({ ...prev, [styleName]: 'Consulting for new style...' }));
            const newStyle = await getAlternativeHairstyle(userImage, styleName, result.analysis);
            const newRecommendations = [...recommendations];
            newRecommendations[index] = newStyle;
            setRecommendations(newRecommendations);

            const imageUrl = await generateVisualisation(userImage, 'hair', newStyle.name, newStyle.description, 'front');
            if (imageUrl) {
                 setGeneratedImages(prev => {
                     const next = { ...prev };
                     delete next[styleName];
                     next[newStyle.name] = imageUrl;
                     return next;
                 });
                 setExtraImages(prev => {
                    const next = {...prev};
                    delete next[styleName];
                    return next;
                 });
                 generatedRefs.current.add(newStyle.name);
            }
            setRegenCounts(prev => ({ ...prev, [index]: 0 }));
             setLoadingImages(prev => {
                 const next = { ...prev };
                 delete next[styleName];
                 next[newStyle.name] = false;
                 return next;
             });
             return;
        }
    } catch (err) {
        console.error("Regen failed", err);
    } finally {
        if (currentCount < 2) {
             setLoadingImages(prev => ({ ...prev, [styleName]: false }));
        }
    }
  };

  const handleGenerateExtraView = async (style: Hairstyle, viewType: 'closeup' | 'natural' | 'original') => {
      setLoadingImages(prev => ({ ...prev, [style.name]: true }));
      let status = 'Generating close-up...';
      if (viewType === 'natural') status = 'Setting up natural lighting...';
      if (viewType === 'original') status = 'Matching original photo...';
      
      setLoadingStatus(prev => ({ ...prev, [style.name]: status }));
      
      try {
          const imageUrl = await generateVisualisation(userImage, 'hair', style.name, style.description, viewType);
          if (imageUrl) {
              setExtraImages(prev => ({
                  ...prev,
                  [style.name]: [...(prev[style.name] || []), { url: imageUrl, type: viewType }]
              }));
          }
      } catch (err) {
          console.error(err);
      } finally {
          setLoadingImages(prev => ({ ...prev, [style.name]: false }));
      }
  };

  const handleVisualizeRemedy = async (index: number, remedy: NaturalRemedy) => {
      setLoadingRemedies(prev => ({...prev, [index]: true}));
      try {
          const context = `Using ${remedy.name} to treat ${remedy.targetCondition}. Ingredients: ${remedy.ingredients.join(', ')}.`;
          const imageUrl = await generateVisualisation(userImage, 'remedy', '', '', 'result', context);
          if (imageUrl) {
              setRemedyImages(prev => ({...prev, [index]: imageUrl}));
          }
      } catch(err) {
          console.error(err);
      } finally {
          setLoadingRemedies(prev => ({...prev, [index]: false}));
      }
  }

  const handleVisualizeRoutine = async (type: 'morning' | 'evening', steps: RoutineStep[]) => {
      setLoadingRoutines(prev => ({...prev, [type]: true}));
      try {
          const context = `Followed ${type} skincare routine consisting of: ${steps.map(s => s.product).join(', ')}. Skin looks clear, hydrated and glowing.`;
          const imageUrl = await generateVisualisation(userImage, 'skin', '', '', 'result', context);
          if (imageUrl) {
              setRoutineImages(prev => ({...prev, [type]: imageUrl}));
          }
      } catch(err) {
           console.error(err);
      } finally {
          setLoadingRoutines(prev => ({...prev, [type]: false}));
      }
  }

  const handleShare = async (styleName: string, imageUrl: string) => {
    try {
        if (navigator.share) {
            const res = await fetch(imageUrl);
            const blob = await res.blob();
            const file = new File([blob], "style-scout-look.png", { type: "image/png" });

            await navigator.share({
                title: `My New Look: ${styleName}`,
                text: `Check out this ${styleName} I generated with StyleScout AI!`,
                files: [file]
            });
        } else {
             await navigator.clipboard.writeText(`Check out my new look: ${styleName}!`);
             alert("Link copied to clipboard! (Image sharing not supported on this device)");
        }
    } catch (err) {
        console.error("Share failed", err);
    }
  };

  const handleDownload = (imageUrl: string, filename: string) => {
    const link = document.createElement('a');
    link.href = imageUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const toggleTips = (index: number) => {
      setTipsOpen(prev => ({ ...prev, [index]: !prev[index] }));
  };

  // Helper function to render image action overlay
  const renderImageActions = (styleName: string, imageUrl: string, badgeText: string) => (
      <>
        <div className="absolute top-4 left-4 bg-indigo-500/90 backdrop-blur-md px-3 py-1 rounded-full text-[10px] font-bold text-white border border-indigo-400/30 shadow-lg z-20 pointer-events-none">
            {badgeText}
        </div>
        <div className="absolute top-4 right-4 flex gap-2 z-20 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
             <button 
                onClick={() => handleDownload(imageUrl, `${styleName.replace(/\s+/g, '-').toLowerCase()}.png`)}
                className="p-2 rounded-full bg-black/40 backdrop-blur-md text-white hover:bg-black/60 transition border border-white/20"
                title="Download"
            >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
            </button>
            <button 
                onClick={() => handleShare(styleName, imageUrl)}
                className="p-2 rounded-full bg-black/40 backdrop-blur-md text-white hover:bg-black/60 transition border border-white/20"
                title="Share"
            >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
                </svg>
            </button>
        </div>
      </>
  );

  return (
    <div className="flex flex-col h-full bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200 overflow-hidden transition-colors duration-300">
      {/* Fixed Header */}
      <header className="px-6 py-4 bg-white/90 dark:bg-slate-950/90 backdrop-blur-md z-20 sticky top-0 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center transition-colors duration-300">
        <div>
            <div onClick={onAdminTrigger} className="flex items-center gap-2 cursor-pointer select-none active:opacity-70 transition-opacity">
                <div className="w-2 h-2 rounded-full bg-indigo-600 dark:bg-indigo-500 animate-pulse"></div>
                <h2 className="text-sm font-bold tracking-widest uppercase text-slate-500 dark:text-slate-400">StyleScout Pro</h2>
            </div>
        </div>
        <button onClick={onRetake} className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:text-slate-900 dark:hover:text-white transition uppercase tracking-widest px-3 py-1 bg-indigo-50 dark:bg-indigo-500/10 rounded-full border border-indigo-200 dark:border-indigo-500/20">
            Retake
        </button>
      </header>

      {/* Single Page Scrollable Content */}
      <main className="flex-1 overflow-y-auto no-scrollbar scroll-smooth">
        <div className="p-4 pb-24 space-y-8">
            
            {/* 1. FACE SCAN ANALYSIS */}
            <section className="bg-white dark:bg-slate-900/50 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm transition-colors duration-300">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-6 flex items-center gap-2">
                    <span className="w-1 h-6 bg-blue-500 rounded-full"></span>
                    1. Face Structure & Analysis
                </h3>
                
                <div className="flex items-center gap-4 mb-6">
                    <div className="relative">
                        <div className="w-20 h-20 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center border-4 border-slate-200 dark:border-slate-700 shadow-xl overflow-hidden">
                             <img src={userImage} alt="User" className="w-full h-full object-cover" />
                        </div>
                        <div className="absolute -bottom-2 -right-2 bg-blue-500 text-white p-1 rounded-full border-2 border-white dark:border-slate-900">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" viewBox="0 0 20 20" fill="currentColor">
                                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                            </svg>
                        </div>
                    </div>
                    <div>
                        <div className="text-xs text-slate-500 dark:text-slate-500 uppercase font-bold tracking-widest mb-1">Detected Shape</div>
                        <div className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight">{result.analysis.faceShape}</div>
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                     {['Jawline', 'Cheekbones', 'Forehead', 'Profile'].map((key) => {
                         const k = key.toLowerCase() as keyof typeof result.analysis.faceStructure;
                         return (
                            <div key={key} className="bg-slate-50 dark:bg-slate-950 p-3 rounded-xl border border-slate-200 dark:border-slate-800">
                                <div className="text-[10px] text-slate-500 uppercase font-bold mb-1">{key}</div>
                                <div className="text-sm text-slate-700 dark:text-slate-300 leading-tight">{result.analysis.faceStructure[k]}</div>
                            </div>
                         )
                     })}
                </div>
            </section>

            {/* 2. COLOR ANALYSIS */}
            <section className="border-t border-slate-200 dark:border-slate-800 pt-8 transition-colors duration-300">
                 <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
                    <span className="w-1 h-6 bg-pink-500 rounded-full"></span>
                    2. Seasonal Color Palette
                </h3>
                <div className="flex items-center gap-3 mb-4">
                    <img src={userImage} alt="Skin Tone" className="w-10 h-10 rounded-full object-cover border-2 border-slate-200 dark:border-slate-700" />
                    <p className="text-slate-600 dark:text-slate-400 text-sm">
                        Expertly curated colors for your <span className="text-slate-900 dark:text-white font-bold">{result.analysis.skin.tone}</span> tone.
                    </p>
                </div>
                
                <div className="grid grid-cols-2 gap-3">
                    {result.analysis.skin.clothingColors.map((color, i) => (
                        <div key={i} className="bg-white dark:bg-slate-900 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 flex flex-col shadow-lg hover:shadow-2xl transition">
                            <div className="w-full h-12" style={{ backgroundColor: color.hex }}></div>
                            <div className="p-3">
                                <div className="text-slate-900 dark:text-white font-bold text-sm">{color.name}</div>
                                <div className="text-slate-500 dark:text-slate-500 text-[10px] mt-0.5 leading-snug">{color.reason}</div>
                            </div>
                        </div>
                    ))}
                </div>
             </section>

            {/* 3. GENERATED STYLES */}
            <section className="border-t border-slate-200 dark:border-slate-800 pt-8 transition-colors duration-300">
                <div className="flex items-end justify-between mb-6">
                    <div>
                         <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1 flex items-center gap-2">
                            <span className="w-1 h-6 bg-indigo-500 rounded-full"></span>
                            3. Professional Style Selection
                         </h3>
                         <p className="text-slate-500 dark:text-slate-400 text-xs">Styles mathematically matched to your face.</p>
                    </div>
                </div>

                <div className="space-y-12">
                     {recommendations.map((style, idx) => (
                        <div key={idx} className="group/card relative bg-white dark:bg-slate-900 rounded-3xl overflow-hidden border border-slate-200 dark:border-slate-800 shadow-xl transition-colors duration-300">
                            {/* Header */}
                            <div className="px-6 py-4 flex items-center justify-between bg-slate-50 dark:bg-slate-950/50 border-b border-slate-200 dark:border-slate-800">
                                <div className="flex items-center gap-3">
                                     <span className="text-indigo-600 dark:text-indigo-500 font-mono font-bold text-lg">0{idx + 1}</span>
                                     <div>
                                        <h4 className="text-lg font-bold text-slate-900 dark:text-white leading-tight">{style.name}</h4>
                                        <span className="text-[10px] uppercase font-bold text-slate-500">{style.category}</span>
                                     </div>
                                </div>
                            </div>

                             {/* AI Generated Slot */}
                             <div className="relative aspect-square bg-slate-100 dark:bg-black group-hover/card:shadow-inner transition-all">
                                {generatedImages[style.name] ? (
                                    <div className="relative w-full h-full overflow-hidden">
                                        <div className="flex overflow-x-auto snap-x snap-mandatory no-scrollbar h-full w-full">
                                            {/* Main Image */}
                                            <div className="flex-shrink-0 w-full h-full snap-center relative group">
                                                <img 
                                                    src={generatedImages[style.name]} 
                                                    alt={style.name} 
                                                    className={`w-full h-full object-cover ${feedback[style.name] === 'dislike' ? 'grayscale opacity-50 blur-[2px]' : ''}`} 
                                                />
                                                {renderImageActions(style.name, generatedImages[style.name], "AI PREVIEW")}
                                            </div>
                                            {/* Extra Images */}
                                            {(extraImages[style.name] || []).map((imgObj, imgIdx) => (
                                                <div key={imgIdx} className="flex-shrink-0 w-full h-full snap-center relative border-l border-white/10 group">
                                                    <img src={imgObj.url} alt={`${style.name} variant ${imgIdx}`} className="w-full h-full object-cover" />
                                                    {renderImageActions(style.name, imgObj.url, imgObj.type === 'original' ? 'ORIGINAL PHOTO' : imgObj.type === 'natural' ? 'NATURAL LIGHT' : 'CLOSE UP')}
                                                </div>
                                            ))}
                                        </div>
                                        
                                        {/* Pagination Dots if multiple images */}
                                        {(extraImages[style.name]?.length || 0) > 0 && (
                                            <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-1.5 z-10 pointer-events-none">
                                                <div className="w-1.5 h-1.5 rounded-full bg-white shadow-sm"></div>
                                                {(extraImages[style.name] || []).map((_, dIdx) => (
                                                    <div key={dIdx} className="w-1.5 h-1.5 rounded-full bg-white/50 shadow-sm"></div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                ) : (
                                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-50 dark:bg-slate-950">
                                        {loadingImages[style.name] ? (
                                            <>
                                                <div className="w-10 h-10 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin mb-3"></div>
                                                <span className="text-xs text-slate-500 animate-pulse">{loadingStatus[style.name] || 'Generating look...'}</span>
                                            </>
                                        ) : (
                                            <span className="text-xs text-slate-600">Waiting...</span>
                                        )}
                                    </div>
                                )}
                             </div>

                             <div className="p-6">
                                 <p className="text-slate-700 dark:text-slate-300 text-sm mb-4 leading-relaxed">{style.description}</p>
                                 
                                 <div className="bg-slate-50 dark:bg-slate-950 p-3 rounded-lg border border-slate-200 dark:border-slate-800 mb-6">
                                     <div className="text-[10px] text-slate-500 font-bold uppercase mb-1">Why it works</div>
                                     <div className="text-xs text-indigo-600 dark:text-indigo-300">{style.reasoning}</div>
                                 </div>

                                 {/* Styling Tips Toggle */}
                                 <div className="mb-6">
                                     <button 
                                        onClick={() => toggleTips(idx)}
                                        className="w-full flex items-center justify-between px-4 py-2 bg-slate-50 dark:bg-slate-950 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-800 transition group/btn"
                                     >
                                        <span className="text-xs font-bold text-slate-700 dark:text-slate-300 group-hover/btn:text-slate-900 dark:group-hover/btn:text-white">Styling Guide</span>
                                        {tipsOpen[idx] ? (
                                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
                                            </svg>
                                        ) : (
                                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                            </svg>
                                        )}
                                     </button>

                                     {tipsOpen[idx] && (
                                         <div className="mt-2 p-4 bg-indigo-50 dark:bg-slate-950/50 rounded-lg border border-indigo-200 dark:border-indigo-500/20 animate-in slide-in-from-top-2 fade-in duration-200">
                                            <div className="flex items-start gap-3">
                                                <div className="p-1.5 bg-indigo-100 dark:bg-indigo-500/10 rounded-full text-indigo-600 dark:text-indigo-400 mt-0.5">
                                                     <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                                                    </svg>
                                                </div>
                                                <div>
                                                    <div className="text-xs font-bold text-indigo-700 dark:text-indigo-200 mb-1">Pro Tip</div>
                                                    <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">{style.stylingTips}</p>
                                                </div>
                                            </div>
                                         </div>
                                     )}
                                 </div>

                                 {/* Feedback Controls */}
                                 {generatedImages[style.name] && !loadingImages[style.name] && (
                                     <div className="space-y-3">
                                         <div className="flex items-center justify-between bg-slate-50 dark:bg-slate-800/50 p-2 rounded-xl border border-slate-200 dark:border-slate-700/50">
                                             {feedback[style.name] === 'dislike' ? (
                                                 <button 
                                                    onClick={() => handleRegenerate(idx, style)}
                                                    className="flex-1 flex items-center justify-center gap-2 py-3 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-500 rounded-lg transition animate-in fade-in shadow-lg shadow-indigo-500/20"
                                                 >
                                                     <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                                                         <path fillRule="evenodd" d="M4 2a1 1 0 011 1v2.101a7.002 7.002 0 0111.601 2.566 1 1 0 11-1.885.666A5.002 5.002 0 005.999 7H9a1 1 0 010 2H4a1 1 0 01-1-1V3a1 1 0 011-1zm.008 9.057a1 1 0 011.276.61A5.002 5.002 0 0014.001 13H11a1 1 0 110-2h5a1 1 0 011 1v3.276a1 1 0 01-2 0V13.101a7.002 7.002 0 01-11.601-2.566 1 1 0 01.61-1.276z" clipRule="evenodd" />
                                                     </svg>
                                                     {(regenCounts[idx] || 0) < 2 ? "Try Different Variation" : "Request New Style"}
                                                 </button>
                                             ) : (
                                                 <div className="flex w-full gap-2">
                                                     <button 
                                                        onClick={() => setFeedback(prev => ({...prev, [style.name]: 'dislike'}))}
                                                        className={`flex-1 py-3 rounded-lg flex items-center justify-center gap-2 transition ${feedback[style.name] === 'dislike' ? 'bg-red-500 text-white' : 'bg-slate-200 dark:bg-slate-900 hover:bg-slate-300 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400'}`}
                                                     >
                                                         <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                             <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14H5.236a2 2 0 01-1.789-2.894l3.5-7A2 2 0 018.736 3h4.018a2 2 0 01.485.06l3.76.94m-7 10v5a2 2 0 002 2h.096c.5 0 .905-.405.905-.904 0-.715.211-1.413.608-2.008L17 13V4m-7 10h2m5-10h2a2 2 0 012 2v6a2 2 0 01-2 2h-2.5" />
                                                         </svg>
                                                         <span className="text-xs font-bold">Looks Bad</span>
                                                     </button>
                                                     <button 
                                                        onClick={() => setFeedback(prev => ({...prev, [style.name]: 'like'}))}
                                                        className={`flex-1 py-3 rounded-lg flex items-center justify-center gap-2 transition ${feedback[style.name] === 'like' ? 'bg-green-500 text-white shadow-lg shadow-green-500/20' : 'bg-slate-200 dark:bg-slate-900 hover:bg-slate-300 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400'}`}
                                                     >
                                                         <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                             <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 10h4.764a2 2 0 011.789 2.894l-3.5 7A2 2 0 0115.263 21h-4.018a2 2 0 01-.485-.06l-3.76-.94m-7 10v-5a2 2 0 002-2h.096c.5 0 .905.405.905.904 0 .715-.211 1.412-.608 2.006L7 11v9m7-10h-2M7 20H5a2 2 0 01-2-2v-6a2 2 0 012-2h2.5" />
                                                         </svg>
                                                         <span className="text-xs font-bold">Perfect</span>
                                                     </button>
                                                 </div>
                                             )}
                                         </div>
                                         {/* Generate More Views Buttons */}
                                         <div className="flex gap-2">
                                            <button 
                                                onClick={() => handleGenerateExtraView(style, 'closeup')}
                                                className="flex-1 py-2 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 text-xs font-bold rounded-lg hover:bg-slate-200 dark:hover:bg-slate-800 transition flex items-center justify-center gap-2"
                                            >
                                                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                                </svg>
                                                Close-Up
                                            </button>
                                            <button 
                                                onClick={() => handleGenerateExtraView(style, 'natural')}
                                                className="flex-1 py-2 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 text-xs font-bold rounded-lg hover:bg-slate-200 dark:hover:bg-slate-800 transition flex items-center justify-center gap-2"
                                            >
                                                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
                                                </svg>
                                                Natural
                                            </button>
                                            <button 
                                                onClick={() => handleGenerateExtraView(style, 'original')}
                                                className="flex-1 py-2 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 text-xs font-bold rounded-lg hover:bg-slate-200 dark:hover:bg-slate-800 transition flex items-center justify-center gap-2"
                                            >
                                                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                                                </svg>
                                                Original
                                            </button>
                                         </div>
                                     </div>
                                 )}
                             </div>
                        </div>
                     ))}
                </div>
            </section>

             {/* 4. NATURAL HAIR PROTOCOLS */}
             <section className="border-t border-slate-200 dark:border-slate-800 pt-8 transition-colors duration-300">
                 <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-6 flex items-center gap-2">
                    <span className="w-1 h-6 bg-green-500 rounded-full"></span>
                    4. Feature Enhancement & Remedies
                </h3>
                
                {result.naturalRemedies.map((remedy, idx) => (
                    <RemedyCard 
                        key={idx} 
                        remedy={remedy} 
                        onVisualize={() => handleVisualizeRemedy(idx, remedy)}
                        image={remedyImages[idx]}
                        loading={loadingRemedies[idx]}
                    />
                ))}

                 <div className="mt-4 p-4 bg-slate-100 dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 flex gap-4">
                    <div className="flex-1">
                        <div className="text-slate-500 dark:text-slate-500 text-[10px] font-bold uppercase mb-1">Current Density</div>
                        <div className="text-slate-900 dark:text-white font-medium text-sm">{result.analysis.hairDensity}</div>
                    </div>
                    <div className="w-px bg-slate-200 dark:bg-slate-800"></div>
                    <div className="flex-1">
                        <div className="text-slate-500 dark:text-slate-500 text-[10px] font-bold uppercase mb-1">Hairline Status</div>
                        <div className="text-slate-900 dark:text-white font-medium text-sm">{result.analysis.hairline}</div>
                    </div>
                 </div>
             </section>

             {/* 5. HOMEMADE SKINCARE */}
            <section className="mt-8 border-t border-slate-200 dark:border-slate-800 pt-8 transition-colors duration-300">
                 <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
                    <span className="w-1 h-6 bg-amber-500 rounded-full"></span>
                    5. Homemade Skincare
                </h3>
                <p className="text-slate-600 dark:text-slate-400 text-sm mb-4">Easy kitchen-based remedies for your skin type.</p>
                <div className="space-y-4">
                     <RoutineCard 
                        title="Morning (DIY)" 
                        steps={result.skincare.morning} 
                        colorClass="bg-amber-400"
                        onVisualize={() => handleVisualizeRoutine('morning', result.skincare.morning)}
                        image={routineImages['morning']}
                        loading={loadingRoutines['morning']}
                    />
                    <RoutineCard 
                        title="Evening (DIY)" 
                        steps={result.skincare.evening} 
                        colorClass="bg-purple-500"
                        onVisualize={() => handleVisualizeRoutine('evening', result.skincare.evening)}
                        image={routineImages['evening']}
                        loading={loadingRoutines['evening']}
                    />
                </div>
            </section>

             {/* General Disclaimer */}
             <div className="mt-8 p-4 bg-slate-100 dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 flex items-start gap-3">
                 <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-slate-500 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                 </svg>
                 <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    <strong>Caution:</strong> The images are generated by AI and not the exact outcome of the user. Be Responsible for your own Hairgrooming, we just provide the types you may be interested in.
                 </p>
            </div>

        </div>
      </main>
    </div>
  );
};