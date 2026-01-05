
import React from 'react';
import { type Shot } from '../types';
import StoryboardCard from './StoryboardCard';

interface StoryboardDisplayProps {
  storyboard: Shot[];
  updateShot: (index: number, updatedShot: Shot) => void;
  deleteShot: (index: number) => void;
  refineShot: (index: number, instructions: string) => void;
  generateDetails: (index: number) => void;
  generateImage: (index: number) => void;
  onEditImage: (index: number) => void;
  draggedIndex: number | null;
  setDraggedIndex: (index: number | null) => void;
  onDrop: (index: number) => void;
}

const StoryboardDisplay: React.FC<StoryboardDisplayProps> = ({ 
  storyboard, 
  updateShot, 
  deleteShot, 
  refineShot,
  generateDetails,
  generateImage, 
  onEditImage, 
  draggedIndex, 
  setDraggedIndex, 
  onDrop 
}) => {
  return (
    <div className="w-full max-w-6xl mt-8 p-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {storyboard.map((shot, index) => (
          <StoryboardCard
            key={index}
            shot={shot}
            index={index}
            updateShot={updateShot}
            deleteShot={deleteShot}
            refineShot={refineShot}
            generateDetails={generateDetails}
            generateImage={generateImage}
            onEditImage={onEditImage}
            isDragged={draggedIndex === index}
            onDragStart={() => setDraggedIndex(index)}
            onDragEnd={() => setDraggedIndex(null)}
            onDrop={() => onDrop(index)}
            isLastShot={index === storyboard.length - 1}
          />
        ))}
      </div>
    </div>
  );
};

export default StoryboardDisplay;
