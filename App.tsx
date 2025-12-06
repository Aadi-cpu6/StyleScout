import React, { useState, useEffect } from 'react';
import { CameraView } from './components/CameraView';
import { ResultsView } from './components/ResultsView';
import { analyzeFaceAndGetHairstyles } from './services/geminiService';
import { AppState, AnalysisResult, AdminEntry } from './types';

const ADMIN_KEY = "MY_SECRET_KEY"; 

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.IDLE);
  const [capturedImage, setCapturedImage] = useState<string>('');
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [darkMode, setDarkMode] = useState<boolean>(true);

  // Admin State
  const [logoClicks, setLogoClicks] = useState(0);
  const [showAdminPanel, setShowAdminPanel] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [passwordInput, setPasswordInput] = useState('');
  const [loginError, setLoginError] = useState('');
  const [adminData, setAdminData] = useState<AdminEntry[]>([]);

  // Load Admin Data
  useEffect(() => {
    const storedData = localStorage.getItem('stylescout_users');
    if (storedData) {
      setAdminData(JSON.parse(storedData));
    }
  }, []);

  // Monitor Logo Clicks for Admin Trigger with Timeout Reset
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    
    // Reset count if user stops clicking for 2 seconds
    if (logoClicks > 0 && logoClicks < 5) {
        timer = setTimeout(() => {
            setLogoClicks(0);
        }, 2000);
    }

    if (logoClicks >= 5) {
      setShowLoginModal(true);
      setLogoClicks(0);
    }

    return () => clearTimeout(timer);
  }, [logoClicks]);

  const handleAdminLogin = (e: React.FormEvent) => {
      e.preventDefault();
      if (passwordInput === ADMIN_KEY) {
          setShowAdminPanel(true);
          setShowLoginModal(false);
          setPasswordInput('');
          setLoginError('');
      } else {
          setLoginError('Invalid Access Key');
          setPasswordInput('');
      }
  };

  const closeLoginModal = () => {
      setShowLoginModal(false);
      setPasswordInput('');
      setLoginError('');
  };

  const toggleTheme = () => {
    setDarkMode(!darkMode);
  };

  const handleStart = () => {
    setAppState(AppState.CAMERA);
  };

  const handleLogoClick = () => {
    setLogoClicks(prev => prev + 1);
  };

  const trackUser = (imageSrc: string) => {
    const newEntry: AdminEntry = {
      id: crypto.randomUUID(),
      timestamp: Date.now(),
      originalImage: imageSrc
    };
    const updatedData = [...adminData, newEntry];
    setAdminData(updatedData);
    localStorage.setItem('stylescout_users', JSON.stringify(updatedData));
  };

  const handleCapture = async (imageSrc: string) => {
    setCapturedImage(imageSrc);
    setAppState(AppState.PROCESSING);
    
    // Log user data
    trackUser(imageSrc);

    try {
      const result = await analyzeFaceAndGetHairstyles(imageSrc);
      setAnalysisResult(result);
      setAppState(AppState.RESULTS);
    } catch (error: any) {
      console.error(error);
      setErrorMessage(error.message || "We couldn't analyze the image. Please try again with better lighting.");
      setAppState(AppState.ERROR);
    }
  };

  const handleRetake = () => {
    setCapturedImage('');
    setAnalysisResult(null);
    setErrorMessage('');
    setAppState(AppState.CAMERA);
  };

  const handleBackToHome = () => {
    setAppState(AppState.IDLE);
    setCapturedImage('');
    setAnalysisResult(null);
  };

  // 0. ADMIN LOGIN MODAL (Overlay)
  const renderLoginModal = () => {
      if (!showLoginModal) return null;
      return (
          <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in duration-200">
              <div className="bg-white dark:bg-slate-900 w-full max-w-sm rounded-2xl p-6 shadow-2xl border border-slate-200 dark:border-slate-800 transform transition-all scale-100">
                  <div className="flex justify-between items-center mb-4">
                      <h3 className="text-lg font-bold text-slate-900 dark:text-white">Admin Access</h3>
                      <button onClick={closeLoginModal} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                              <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                          </svg>
                      </button>
                  </div>
                  <form onSubmit={handleAdminLogin}>
                      <div className="mb-4">
                          <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Access Key</label>
                          <input 
                              type="password" 
                              value={passwordInput}
                              onChange={(e) => setPasswordInput(e.target.value)}
                              className="w-full px-4 py-2 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-900 dark:text-white"
                              placeholder="Enter key..."
                              autoFocus
                          />
                          {loginError && <p className="text-red-500 text-xs mt-1 font-bold">{loginError}</p>}
                      </div>
                      <div className="flex gap-2">
                          <button type="button" onClick={closeLoginModal} className="flex-1 py-2 rounded-lg font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition">Cancel</button>
                          <button type="submit" className="flex-1 py-2 rounded-lg font-bold text-white bg-indigo-600 hover:bg-indigo-700 transition">Unlock</button>
                      </div>
                  </form>
              </div>
          </div>
      );
  };

  // ADMIN PANEL VIEW
  if (showAdminPanel) {
    return (
      <div className={`${darkMode ? 'dark' : ''} w-full h-full min-h-screen bg-slate-50 dark:bg-slate-950 p-4 overflow-auto`}>
        <div className="max-w-4xl mx-auto">
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Admin Dashboard</h1>
            <button 
              onClick={() => setShowAdminPanel(false)}
              className="px-4 py-2 bg-slate-200 dark:bg-slate-800 rounded-lg text-sm font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-300 dark:hover:bg-slate-700 transition"
            >
              Exit
            </button>
          </div>

          <div className="bg-white dark:bg-slate-900 p-6 rounded-xl border border-slate-200 dark:border-slate-800 mb-6 shadow-lg">
            <h2 className="text-slate-500 uppercase text-xs font-bold mb-1">Total Users Scanned</h2>
            <p className="text-4xl font-bold text-indigo-600 dark:text-indigo-400">{adminData.length}</p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {adminData.map((entry) => (
              <div key={entry.id} className="bg-white dark:bg-slate-900 rounded-lg overflow-hidden border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition">
                <div className="aspect-square relative group">
                  <img src={entry.originalImage} alt="User" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition flex items-center justify-center">
                      <span className="text-white text-xs font-bold">ID: {entry.id.slice(0,4)}</span>
                  </div>
                </div>
                <div className="p-3 bg-slate-50 dark:bg-slate-900">
                  <p className="text-[10px] text-slate-500 font-mono font-bold uppercase mb-1">Captured</p>
                  <p className="text-xs text-slate-700 dark:text-slate-300">
                    {new Date(entry.timestamp).toLocaleDateString()}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {new Date(entry.timestamp).toLocaleTimeString()}
                  </p>
                </div>
              </div>
            ))}
            {adminData.length === 0 && (
                <div className="col-span-full py-12 text-center text-slate-500">
                    No users scanned yet.
                </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`${darkMode ? 'dark' : ''} w-full h-full`}>
      {renderLoginModal()}
      
      <div className="w-full h-screen bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200 md:max-w-md md:mx-auto md:shadow-2xl md:h-[90vh] md:mt-[5vh] md:rounded-3xl overflow-hidden relative border-slate-200 dark:border-slate-800 md:border transition-colors duration-300">
        
        {/* Theme Toggle - Absolute positioning to float over UI */}
        <button 
          onClick={toggleTheme}
          className="absolute top-4 right-4 z-50 p-2 rounded-full bg-white/10 backdrop-blur-md border border-slate-200/20 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:bg-white/20 transition shadow-lg"
          aria-label="Toggle Dark Mode"
        >
          {darkMode ? (
             <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
             </svg>
          ) : (
             <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
             </svg>
          )}
        </button>

        {/* 1. IDLE / HOME SCREEN */}
        {appState === AppState.IDLE && (
          <div className="flex flex-col h-full relative">
            <div className="absolute inset-0 z-0">
               <img 
                  src="https://images.unsplash.com/photo-1560066984-138dadb4c035?q=80&w=2574&auto=format&fit=crop" 
                  alt="Background" 
                  className="w-full h-full object-cover opacity-60 mix-blend-overlay"
               />
               <div className="absolute inset-0 bg-gradient-to-t from-slate-50 via-slate-50/80 to-transparent dark:from-slate-950 dark:via-slate-950/80"></div>
            </div>
            
            <div className="relative z-10 flex flex-col justify-end h-full p-8 pb-12">
              <div className="mb-8">
                 <button onClick={handleLogoClick} className="flex items-center gap-2 mb-6 group cursor-default focus:outline-none select-none active:scale-95 transition-transform">
                     <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center shadow-lg">
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-white" viewBox="0 0 20 20" fill="currentColor">
                               <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM7 9a1 1 0 000 2h6a1 1 0 100-2H7z" clipRule="evenodd" />
                          </svg>
                     </div>
                     <span className="text-sm font-bold tracking-widest uppercase text-slate-500 dark:text-slate-400">StyleScout Pro</span>
                 </button>
                 <h1 className="text-4xl font-bold text-slate-900 dark:text-white mb-4 tracking-tight leading-tight">
                   Personal<br/>
                   <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600 dark:from-indigo-400 dark:to-purple-400">Stylist & Grooming Expert</span>
                 </h1>
                 <p className="text-slate-600 dark:text-slate-400 text-lg leading-relaxed">
                   Professional analysis of your face structure to find your perfect hairstyle, colors, and care routine.
                 </p>
              </div>
              
              <button
                onClick={handleStart}
                className="w-full py-4 bg-slate-900 dark:bg-white text-white dark:text-slate-950 rounded-2xl font-bold text-lg shadow-xl shadow-indigo-500/10 hover:bg-slate-800 dark:hover:bg-slate-200 active:scale-95 transition-all flex items-center justify-center gap-2"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M4 5a2 2 0 00-2 2v8a2 2 0 002 2h12a2 2 0 002-2V7a2 2 0 00-2-2h-1.586a1 1 0 01-.707-.293l-1.121-1.121A2 2 0 0011.172 2H8.828a2 2 0 00-1.414.586L6.293 4.707A1 1 0 015.586 5H4zm6 9a3 3 0 100-6 3 3 0 000 6z" clipRule="evenodd" />
                </svg>
                Start Consultation
              </button>
            </div>
          </div>
        )}

        {/* 2. CAMERA SCREEN */}
        {appState === AppState.CAMERA && (
          <CameraView onCapture={handleCapture} onCancel={handleBackToHome} />
        )}

        {/* 3. PROCESSING SCREEN */}
        {appState === AppState.PROCESSING && (
          <div className="w-full h-full flex flex-col items-center justify-center bg-slate-50 dark:bg-slate-950 p-8 text-center relative overflow-hidden transition-colors">
            {/* Background blurred image */}
            <div className="absolute inset-0 opacity-20 blur-2xl scale-125">
              <img src={capturedImage} alt="processing" className="w-full h-full object-cover grayscale" />
            </div>
            
            <div className="relative z-10 bg-white/70 dark:bg-slate-900/50 backdrop-blur-xl p-8 rounded-3xl border border-slate-200 dark:border-white/5 shadow-2xl">
              <div className="relative w-24 h-24 mx-auto mb-8">
                <div className="absolute inset-0 border-t-4 border-indigo-500 rounded-full animate-spin"></div>
                <div className="absolute inset-3 border-r-4 border-purple-500 rounded-full animate-spin animation-delay-200"></div>
                <div className="absolute inset-6 border-b-4 border-indigo-300 rounded-full animate-spin animation-delay-500"></div>
              </div>
              
              <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Analyzing Features</h3>
              <div className="space-y-2 mt-4">
                  <p className="text-slate-600 dark:text-slate-400 text-sm animate-pulse">Measuring facial ratios...</p>
                  <p className="text-slate-600 dark:text-slate-400 text-sm animate-pulse animation-delay-300">Determining skin undertone...</p>
                  <p className="text-slate-600 dark:text-slate-400 text-sm animate-pulse animation-delay-700">Curating professional styles...</p>
              </div>
            </div>
          </div>
        )}

        {/* 4. RESULTS SCREEN */}
        {appState === AppState.RESULTS && analysisResult && (
          <ResultsView 
            result={analysisResult} 
            userImage={capturedImage} 
            onRetake={handleRetake} 
            onAdminTrigger={handleLogoClick}
          />
        )}

        {/* 5. ERROR SCREEN */}
        {appState === AppState.ERROR && (
          <div className="w-full h-full flex flex-col items-center justify-center bg-slate-50 dark:bg-slate-950 p-8 text-center transition-colors">
              <div className="w-20 h-20 bg-red-100 dark:bg-red-900/20 rounded-full flex items-center justify-center mb-6">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
              </div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Analysis Failed</h3>
            <p className="text-slate-600 dark:text-slate-400 mb-8">{errorMessage}</p>
            <button 
              onClick={handleRetake}
              className="px-8 py-3 bg-slate-900 dark:bg-white text-white dark:text-slate-950 rounded-xl font-bold shadow-lg hover:bg-slate-800 dark:hover:bg-slate-200 transition"
            >
              Try Again
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default App;