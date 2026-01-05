import React, { useState, useCallback, useEffect } from 'react';
import { generateStoryboardData, generateImage, generateDetailedDescription, refineShot } from './services/geminiService';
import { exportStoryboardToPDF, PdfExportOptions } from './services/pdfService';
import { exportStoryboardToHTML } from './services/htmlExportService';
import { type Shot } from './types';
import ScriptInput from './components/ScriptInput';
import StoryboardDisplay from './components/StoryboardDisplay';
import { SparklesIcon } from './components/icons/SparklesIcon';
import PdfExportModal from './components/PdfExportModal';
import ImageEditorModal from './components/ImageEditorModal';

const App: React.FC = () => {
  const [script, setScript] = useState<string>('');
  const [artStyle, setArtStyle] = useState<string>('');
  const [storyboard, setStoryboard] = useState<Shot[] | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [loadingMessage, setLoadingMessage] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [isPdfModalOpen, setIsPdfModalOpen] = useState<boolean>(false);
  const [editingImage, setEditingImage] = useState<{ index: number; data: string } | null>(null);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [needsApiKey, setNeedsApiKey] = useState<boolean>(false);

  // Check if API key selection is needed for this environment
  useEffect(() => {
    const checkKey = async () => {
      if (window.aistudio && typeof window.aistudio.hasSelectedApiKey === 'function') {
        const hasKey = await window.aistudio.hasSelectedApiKey();
        setNeedsApiKey(!hasKey);
      }
    };
    checkKey();
  }, []);

  const handleOpenKeySelection = async () => {
    if (window.aistudio && typeof window.aistudio.openSelectKey === 'function') {
      await window.aistudio.openSelectKey();
      setNeedsApiKey(false);
    }
  };

  useEffect(() => {
    try {
      const savedState = localStorage.getItem('storyboardProject');
      if (savedState) {
        const { script, artStyle, storyboard } = JSON.parse(savedState);
        setScript(script || '');
        setArtStyle(artStyle || '');
        setStoryboard(storyboard || null);
      }
    } catch (e) {
      console.error("Failed to load state", e);
    }
  }, []);

  useEffect(() => {
    try {
      const stateToSave = JSON.stringify({ script, artStyle, storyboard });
      localStorage.setItem('storyboardProject', stateToSave);
    } catch (e) {
      console.error("Failed to save state", e);
    }
  }, [script, artStyle, storyboard]);

  const handleNewProject = () => {
    setScript('');
    setArtStyle('');
    setStoryboard(null);
    setError(null);
    localStorage.removeItem('storyboardProject');
  };

  const handleGenerate = useCallback(async () => {
    if (!script.trim()) {
      setError('Please enter a script.');
      return;
    }

    if (needsApiKey) {
      handleOpenKeySelection();
      return;
    }

    setIsLoading(true);
    setError(null);
    setStoryboard(null);

    try {
      setLoadingMessage('Analyzing script...');
      const initialShots = await generateStoryboardData(script, artStyle);
      setStoryboard(initialShots);

      let currentStoryboard = [...initialShots];
      for (let i = 0; i < initialShots.length; i++) {
        setLoadingMessage(`Generating image ${i + 1} of ${initialShots.length}...`);
        currentStoryboard[i] = { ...currentStoryboard[i], imageData: 'loading' };
        setStoryboard([...currentStoryboard]);

        try {
          const imageData = await generateImage(currentStoryboard[i].imagePrompt);
          currentStoryboard[i] = { ...currentStoryboard[i], imageData };
        } catch (err) {
          console.error("Image gen failed", err);
          currentStoryboard[i] = { ...currentStoryboard[i], imageData: 'error' };
        }
        setStoryboard([...currentStoryboard]);
      }
    } catch (err: any) {
      console.error("Generation error", err);
      if (err.message?.includes("Requested entity was not found")) {
        setNeedsApiKey(true);
        setError('API Key configuration error. Please reconnect.');
      } else {
        setError('Error occurred during generation. Please check your script and try again.');
      }
    } finally {
      setIsLoading(false);
      setLoadingMessage('');
    }
  }, [script, artStyle, needsApiKey]);

  const addShot = useCallback(() => {
    setStoryboard(prev => {
      const newShots = prev ? [...prev] : [];
      const newNum = newShots.length + 1;
      const newShot: Shot = {
        shotNumber: newNum,
        description: 'New scene description...',
        imagePrompt: 'Cinematic scene...',
        cameraAngle: 'Medium Shot',
        lighting: 'Natural',
        timeOfDay: 'DAY',
        transition: 'CUT TO:',
        detailedDescription: ''
      };
      return [...newShots, newShot];
    });
  }, []);

  const deleteShot = useCallback((index: number) => {
    setStoryboard(prev => {
      if (!prev) return null;
      const filtered = prev.filter((_, i) => i !== index);
      return filtered.map((shot, i) => ({ ...shot, shotNumber: i + 1 }));
    });
  }, []);

  const handleRefineShot = useCallback(async (index: number, instructions: string) => {
    if (!storyboard) return;
    const shotToRefine = storyboard[index];
    
    setStoryboard(prev => {
      if (!prev) return null;
      const next = [...prev];
      next[index] = { ...next[index], imageData: 'loading' };
      return next;
    });

    try {
      const refined = await refineShot(script, shotToRefine, instructions);
      const newImageData = await generateImage(refined.imagePrompt);
      const detailed = await generateDetailedDescription(script, refined);
      
      setStoryboard(prev => {
        if (!prev) return null;
        const next = [...prev];
        next[index] = { ...refined, imageData: newImageData, detailedDescription: detailed };
        return next;
      });
    } catch (err) {
      console.error(err);
      setStoryboard(prev => {
        if (!prev) return null;
        const next = [...prev];
        next[index] = { ...next[index], imageData: 'error' };
        return next;
      });
    }
  }, [storyboard, script]);

  const handleGenerateDetails = useCallback(async (index: number) => {
    if (!storyboard) return;
    const shot = storyboard[index];
    
    setStoryboard(prev => {
      if (!prev) return null;
      const next = [...prev];
      next[index] = { ...next[index], detailedDescription: 'loading...' };
      return next;
    });

    try {
      const detailed = await generateDetailedDescription(script, shot);
      setStoryboard(prev => {
        if (!prev) return null;
        const next = [...prev];
        next[index] = { ...next[index], detailedDescription: detailed };
        return next;
      });
    } catch (err) {
      console.error(err);
      setStoryboard(prev => {
        if (!prev) return null;
        const next = [...prev];
        next[index] = { ...next[index], detailedDescription: 'Error generating details.' };
        return next;
      });
    }
  }, [storyboard, script]);

  const updateShot = useCallback((index: number, updatedShot: Shot) => {
    setStoryboard(prev => {
      if (!prev) return null;
      const newStoryboard = [...prev];
      newStoryboard[index] = updatedShot;
      return newStoryboard;
    });
  }, []);

  const generateImageForShot = useCallback(async (index: number) => {
    const shot = storyboard?.[index];
    if (!shot) return;
    setStoryboard(prev => {
        if (!prev) return prev;
        const next = [...prev];
        next[index] = { ...next[index], imageData: 'loading' };
        return next;
    });
    try {
        const imageData = await generateImage(shot.imagePrompt);
        setStoryboard(prev => {
            if (!prev) return prev;
            const next = [...prev];
            next[index] = { ...next[index], imageData };
            return next;
        });
    } catch (err) {
        setStoryboard(prev => {
            if (!prev) return prev;
            const next = [...prev];
            next[index] = { ...next[index], imageData: 'error' };
            return next;
        });
    }
  }, [storyboard]);

  const handleExport = async (options: PdfExportOptions) => {
    setIsPdfModalOpen(false);
    await exportStoryboardToPDF(storyboard, options);
  };

  const handleExportHTML = async () => {
    if (!storyboard) return;
    const projectTitle = prompt("Enter project title for HTML export:", "My Storyboard") || "My Storyboard";
    exportStoryboardToHTML(storyboard, projectTitle);
  };

  const handleOpenImageEditor = (index: number) => {
    if (storyboard && typeof storyboard[index].imageData === 'string') {
      setEditingImage({ index, data: storyboard[index].imageData as string });
    }
  };

  const handleSaveEditedImage = (newImageData: string) => {
    if (editingImage !== null) {
      const shotToUpdate = storyboard?.[editingImage.index];
      if (shotToUpdate) {
        updateShot(editingImage.index, { ...shotToUpdate, imageData: newImageData });
      }
    }
    setEditingImage(null);
  };

  const handleDrop = (dropIndex: number) => {
    if (draggedIndex === null || draggedIndex === dropIndex || !storyboard) return;
    const newStoryboard = [...storyboard];
    const [draggedItem] = newStoryboard.splice(draggedIndex, 1);
    newStoryboard.splice(dropIndex, 0, draggedItem);
    setStoryboard(newStoryboard.map((s, i) => ({ ...s, shotNumber: i + 1 })));
  };

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 flex flex-col items-center p-4 sm:p-8">
      <header className="w-full max-w-6xl text-center mb-8">
        <h1 className="text-4xl sm:text-5xl font-bold tracking-tight bg-gradient-to-r from-cyan-400 to-purple-500 text-transparent bg-clip-text mb-2">
            StoryBoard AI
        </h1>
        <p className="text-lg text-gray-400">حوّل أفكارك إلى مشاهد حية. Scenes built shot by shot.</p>
      </header>
      
      <main className="w-full max-w-6xl flex flex-col items-center">
        {needsApiKey && (
          <div className="w-full max-w-4xl mb-8 p-6 bg-yellow-900/20 border border-yellow-700/50 rounded-xl text-center">
            <h2 className="text-xl font-bold text-yellow-500 mb-2">API Key Required</h2>
            <p className="text-gray-300 mb-4">To use high-quality cinematic generation, please connect your Gemini API key.</p>
            <button
              onClick={handleOpenKeySelection}
              className="px-8 py-3 bg-yellow-600 hover:bg-yellow-500 text-white font-bold rounded-lg shadow-lg transition-all"
            >
              Connect to Gemini
            </button>
            <p className="mt-4 text-xs text-gray-500">
              Note: You need a paid project key from <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" className="underline">Google Cloud</a> for Pro models.
            </p>
          </div>
        )}

        {!storyboard && (
          <ScriptInput 
            script={script}
            setScript={setScript}
            artStyle={artStyle}
            setArtStyle={setArtStyle}
            onGenerate={handleGenerate}
            isLoading={isLoading}
            onNewProject={handleNewProject}
          />
        )}

        {error && <div className="mt-6 w-full max-w-4xl bg-red-900/50 border border-red-700 text-red-300 p-4 rounded-lg text-center">{error}</div>}

        {isLoading && (
          <div className="mt-8 text-center">
            <div className="flex items-center justify-center gap-3">
              <SparklesIcon className="w-6 h-6 animate-pulse text-cyan-400" />
              <p className="text-xl text-gray-300">{loadingMessage}</p>
            </div>
            <div className="w-64 h-2 bg-gray-700 rounded-full overflow-hidden mt-4 mx-auto">
              <div className="h-2 bg-gradient-to-r from-cyan-500 to-purple-600 animate-pulse" style={{width: '100%'}}></div>
            </div>
          </div>
        )}

        {storyboard && (
          <>
            <div className="flex flex-wrap gap-4 mt-4 justify-center">
              <button
                onClick={() => setIsPdfModalOpen(true)}
                className="flex items-center justify-center gap-2 px-6 py-3 bg-cyan-600 hover:bg-cyan-700 text-white font-semibold rounded-lg shadow-md transition-all transform hover:scale-105"
              >
                Export PDF
              </button>
              <button
                onClick={handleExportHTML}
                className="flex items-center justify-center gap-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg shadow-md transition-all transform hover:scale-105"
              >
                Export HTML
              </button>
              <button
                onClick={addShot}
                className="flex items-center justify-center gap-2 px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white font-semibold rounded-lg shadow-md transition-all transform hover:scale-105"
              >
                + Add Scene
              </button>
              <button
                onClick={handleNewProject}
                className="flex items-center justify-center gap-2 px-6 py-3 bg-gray-700 hover:bg-gray-600 text-white font-semibold rounded-lg shadow-md transition-all transform hover:scale-105"
              >
                New Project
              </button>
            </div>

            {isPdfModalOpen && <PdfExportModal isOpen={isPdfModalOpen} onClose={() => setIsPdfModalOpen(false)} onExport={handleExport} />}
            {editingImage && <ImageEditorModal isOpen={!!editingImage} onClose={() => setEditingImage(null)} imageData={editingImage.data} onSave={handleSaveEditedImage} />}
            
            <StoryboardDisplay 
              storyboard={storyboard}
              updateShot={updateShot}
              deleteShot={deleteShot}
              refineShot={handleRefineShot}
              generateDetails={handleGenerateDetails}
              generateImage={generateImageForShot}
              onEditImage={handleOpenImageEditor}
              draggedIndex={draggedIndex}
              setDraggedIndex={setDraggedIndex}
              onDrop={handleDrop}
            />
          </>
        )}
      </main>
    </div>
  );
};

export default App;