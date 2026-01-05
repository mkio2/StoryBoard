import React from 'react';
import { SparklesIcon } from './icons/SparklesIcon';
import { FilePlusIcon } from './icons/FilePlusIcon';

interface ScriptInputProps {
  script: string;
  setScript: (script: string) => void;
  artStyle: string;
  setArtStyle: (style: string) => void;
  onGenerate: () => void;
  isLoading: boolean;
  onNewProject: () => void;
}

const ScriptInput: React.FC<ScriptInputProps> = ({ script, setScript, artStyle, setArtStyle, onGenerate, isLoading, onNewProject }) => {
  const inputStyle = "w-full p-4 bg-gray-900 border border-gray-600 rounded-lg text-gray-200 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition duration-300";
  
  return (
    <div className="w-full max-w-4xl bg-gray-800/50 border border-gray-700 rounded-xl p-6 shadow-2xl backdrop-blur-sm">
      <div className="flex justify-end mb-2">
        <button
          onClick={onNewProject}
          disabled={isLoading}
          className="flex items-center gap-2 text-sm text-gray-400 hover:text-cyan-400 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          title="Start a new project (clears current work)"
        >
          <FilePlusIcon className="w-4 h-4" />
          New Project
        </button>
      </div>
      <textarea
        value={script}
        onChange={(e) => setScript(e.target.value)}
        placeholder="الصق نص السيناريو هنا... Paste your film script here..."
        className={`${inputStyle} h-64 resize-none`}
        disabled={isLoading}
        dir="auto"
      />
      <div className="mt-4">
        <label htmlFor="art-style" className="block mb-2 text-sm font-medium text-gray-400">Artistic Style (Optional)</label>
        <input
          id="art-style"
          type="text"
          value={artStyle}
          onChange={(e) => setArtStyle(e.target.value)}
          placeholder="e.g., Film Noir, Anime, Pixar Animation, Cyberpunk..."
          className={inputStyle}
          disabled={isLoading}
        />
      </div>
      <button
        onClick={onGenerate}
        disabled={isLoading || !script.trim()}
        className="mt-6 w-full flex items-center justify-center gap-3 px-6 py-4 bg-gradient-to-r from-cyan-500 to-purple-600 text-white font-bold text-lg rounded-lg shadow-lg hover:shadow-cyan-500/50 transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:shadow-none disabled:hover:scale-100"
      >
        <SparklesIcon className="w-6 h-6" />
        {isLoading ? 'Generating...' : 'Generate Storyboard'}
      </button>
    </div>
  );
};

export default ScriptInput;