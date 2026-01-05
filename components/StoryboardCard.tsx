
import React, { useState } from 'react';
import { type Shot } from '../types';
import { CameraIcon } from './icons/CameraIcon';
import { LightbulbIcon } from './icons/LightbulbIcon';
import { SunIcon } from './icons/SunIcon';
import { LoaderIcon } from './icons/LoaderIcon';
import { SparklesIcon } from './icons/SparklesIcon';
import { EditIcon } from './icons/EditIcon';
import { CropIcon } from './icons/CropIcon';
import { ArrowDownIcon } from './icons/ArrowDownIcon';
import { TrashIcon } from './icons/TrashIcon';
import { MagicIcon } from './icons/MagicIcon';
import { FileTextIcon } from './icons/FileTextIcon';

interface StoryboardCardProps {
  shot: Shot;
  index: number;
  updateShot: (index: number, updatedShot: Shot) => void;
  deleteShot: (index: number) => void;
  refineShot: (index: number, instructions: string) => void;
  generateDetails: (index: number) => void;
  generateImage: (index: number) => void;
  onEditImage: (index: number) => void;
  isDragged: boolean;
  onDragStart: () => void;
  onDragEnd: () => void;
  onDrop: () => void;
  isLastShot: boolean;
}

const DetailItem: React.FC<{ icon: React.ReactNode; label: string; value: string; isEditing: boolean; onChange: (value: string) => void; }> = ({ icon, label, value, isEditing, onChange }) => (
    <div className="flex items-start gap-3 text-sm">
        <div className="text-cyan-400 mt-1">{icon}</div>
        <div className="flex-1">
            <span className="font-semibold text-gray-400">{label}: </span>
            {isEditing ? (
                 <input type="text" value={value} onChange={(e) => onChange(e.target.value)} className="w-full bg-gray-800 border-b border-cyan-500 text-gray-200 focus:outline-none" />
            ) : (
                <span className="text-gray-300">{value}</span>
            )}
        </div>
    </div>
);

const StoryboardCard: React.FC<StoryboardCardProps> = ({ 
  shot, index, updateShot, deleteShot, refineShot, generateDetails, generateImage, onEditImage, isDragged, onDragStart, onDragEnd, onDrop, isLastShot 
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editableShot, setEditableShot] = useState(shot);
  const [isDragOver, setIsDragOver] = useState(false);

  const handleEditToggle = () => {
      if (isEditing) {
          updateShot(index, editableShot);
      }
      setIsEditing(!isEditing);
  };
  
  const handleInputChange = <K extends keyof Shot>(field: K, value: Shot[K]) => {
      setEditableShot(prev => ({ ...prev, [field]: value }));
  };

  const handleMagicRefine = () => {
    const msg = prompt("What would you like to change about this scene? (e.g., 'Make it rain', 'Add a cat', 'Change to wide shot')");
    if (msg) refineShot(index, msg);
  };

  const currentShot = isEditing ? editableShot : shot;
  const hasImage = shot.imageData && shot.imageData !== 'loading' && shot.imageData !== 'error';
  const isDetailsLoading = shot.detailedDescription === 'loading...';
  const hasDetails = shot.detailedDescription && shot.detailedDescription.trim() !== '' && !isDetailsLoading;

  return (
    <div 
        draggable
        onDragStart={onDragStart}
        onDragEnd={onDragEnd}
        onDrop={(e) => {
            e.preventDefault();
            setIsDragOver(false);
            onDrop();
        }}
        onDragOver={(e) => {
            e.preventDefault();
            setIsDragOver(true);
        }}
        onDragLeave={() => setIsDragOver(false)}
        className={`bg-gray-800/50 rounded-xl overflow-hidden flex flex-col transition-all duration-300 ${
            isDragged ? 'opacity-50 scale-105 shadow-2xl z-10' : 'opacity-100 shadow-lg'
        } ${isDragOver ? 'border-2 border-dashed border-cyan-500' : 'border border-gray-700'}`}
    >
      <div className="bg-gray-900 px-4 py-2 flex justify-between items-center border-b border-gray-700 cursor-grab">
        <h3 className="text-xl font-bold text-white">Shot #{shot.shotNumber}</h3>
        <div className="flex gap-3">
            <button onClick={handleMagicRefine} className="text-gray-400 hover:text-purple-400 transition-colors" title="AI Refine entire shot">
                <MagicIcon className="w-5 h-5" />
            </button>
            <button onClick={handleEditToggle} className="text-gray-400 hover:text-cyan-400 transition-colors" title="Edit text">
                {isEditing ? 'Save' : <EditIcon className="w-5 h-5" />}
            </button>
            <button onClick={() => deleteShot(index)} className="text-gray-400 hover:text-red-500 transition-colors" title="Delete shot">
                <TrashIcon className="w-5 h-5" />
            </button>
        </div>
      </div>
      
      <div className="aspect-video bg-gray-900 flex items-center justify-center relative group">
        {shot.imageData === 'loading' && <LoaderIcon className="w-12 h-12 text-cyan-500 animate-spin" />}
        {shot.imageData === 'error' && (
            <div className="text-center p-4">
                <p className="text-red-400 mb-2">Image Error</p>
                <button onClick={() => generateImage(index)} className="px-3 py-1 text-sm bg-red-800/50 hover:bg-red-700/50 text-white rounded-md">Try Again</button>
            </div>
        )}
        {hasImage && <img src={shot.imageData} alt={shot.description} className="w-full h-full object-cover" />}
         <div className="absolute bottom-2 right-2 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
            {hasImage && (
                 <button onClick={() => onEditImage(index)} className="bg-black/50 hover:bg-black/80 text-white p-2 rounded-full transition-all backdrop-blur-sm" title="Crop/Edit Image">
                    <CropIcon className="w-5 h-5" />
                </button>
            )}
            {hasImage && (
                 <button onClick={() => generateImage(index)} className="bg-black/50 hover:bg-black/80 text-white p-2 rounded-full transition-all backdrop-blur-sm" title="Regenerate Image">
                    <SparklesIcon className="w-5 h-5" />
                </button>
            )}
         </div>
      </div>

      <div className="p-4 flex-grow flex flex-col gap-5">
        <div>
            <h4 className="font-semibold text-gray-300 mb-1 flex items-center gap-2">
              <FileTextIcon className="w-4 h-4 text-cyan-500" />
              Description
            </h4>
            {isEditing ? (
                 <textarea value={currentShot.description} onChange={(e) => handleInputChange('description', e.target.value)} className="w-full h-20 p-2 bg-gray-800 border border-cyan-500 rounded text-gray-200 focus:outline-none text-sm" />
            ) : (
                <p className="text-gray-400 text-sm">{shot.description}</p>
            )}
        </div>
        
        <div className="bg-gray-900/30 p-3 rounded-lg border border-gray-700/50">
            <div className="flex justify-between items-center mb-2">
                <h4 className="font-semibold text-gray-300 text-xs uppercase tracking-wider flex items-center gap-2">
                  Detailed Scene
                </h4>
                {!isEditing && !isDetailsLoading && (
                  <button 
                    onClick={() => generateDetails(index)} 
                    className="text-[10px] bg-purple-900/40 hover:bg-purple-800/60 text-purple-300 px-2 py-0.5 rounded border border-purple-700/50 transition-colors flex items-center gap-1"
                  >
                    <SparklesIcon className="w-3 h-3" />
                    {hasDetails ? 'Regenerate' : 'Expand with AI'}
                  </button>
                )}
            </div>
            
            {isEditing ? (
              <textarea
                value={currentShot.detailedDescription || ''}
                onChange={(e) => handleInputChange('detailedDescription', e.target.value)}
                placeholder="Expand on the scene details, dialogue, and movement..."
                className="w-full h-32 p-2 bg-gray-800 border border-cyan-500 rounded text-gray-200 focus:outline-none text-sm"
              />
            ) : (
              <div className="min-h-[40px] flex items-center">
                {isDetailsLoading ? (
                  <div className="flex items-center gap-2 text-gray-500 italic text-sm animate-pulse">
                    <LoaderIcon className="w-4 h-4 animate-spin" />
                    Fleshing out the scene...
                  </div>
                ) : hasDetails ? (
                  <p className="text-gray-400 text-sm whitespace-pre-wrap leading-relaxed">{shot.detailedDescription}</p>
                ) : (
                  <p className="text-gray-600 text-xs italic">No detailed description yet. Click expand to generate one.</p>
                )}
              </div>
            )}
        </div>

         <div className="grid grid-cols-1 gap-3 pt-2">
             <DetailItem icon={<CameraIcon />} label="Camera" value={currentShot.cameraAngle} isEditing={isEditing} onChange={val => handleInputChange('cameraAngle', val)} />
             <DetailItem icon={<LightbulbIcon />} label="Lighting" value={currentShot.lighting} isEditing={isEditing} onChange={val => handleInputChange('lighting', val)} />
             <DetailItem icon={<SunIcon />} label="Time" value={currentShot.timeOfDay} isEditing={isEditing} onChange={val => handleInputChange('timeOfDay', val)} />
         </div>
         
         {isEditing && (
            <div className="mt-2">
                 <h4 className="font-semibold text-gray-300 mb-1 text-xs uppercase tracking-wider">Image Prompt</h4>
                 <textarea value={currentShot.imagePrompt} onChange={(e) => handleInputChange('imagePrompt', e.target.value)} className="w-full h-24 p-2 bg-gray-800 border border-cyan-500 rounded text-gray-400 focus:outline-none text-xs font-mono" />
            </div>
         )}
      </div>
      
      {!isLastShot && (
        <div className="border-t border-gray-700 bg-gray-900/50">
          {isEditing ? (
            <div className="p-3">
              <label className="text-xs font-semibold text-gray-400 block mb-1 uppercase tracking-wider">Transition</label>
              <select
                value={editableShot.transition || 'CUT TO:'}
                onChange={(e) => handleInputChange('transition', e.target.value)}
                className="w-full p-2 bg-gray-800 border border-cyan-500 rounded text-gray-200 focus:outline-none text-sm"
              >
                <option>CUT TO:</option>
                <option>DISSOLVE TO:</option>
                <option>FADE IN:</option>
                <option>FADE OUT.</option>
                <option>WIPE TO:</option>
                <option>MATCH CUT TO:</option>
              </select>
            </div>
          ) : (
            <div className="p-3 text-center">
              <span className="text-xs font-bold text-cyan-500/80 uppercase tracking-widest">{shot.transition || 'CUT TO:'}</span>
              <ArrowDownIcon className="w-4 h-4 mx-auto text-gray-600 mt-1" />
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default StoryboardCard;
