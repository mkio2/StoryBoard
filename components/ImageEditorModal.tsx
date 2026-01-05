import React, { useState, useRef, useEffect, useCallback } from 'react';
import { XIcon } from './icons/XIcon';
import { RotateCcwIcon } from './icons/RotateCcwIcon';
import { RotateCwIcon } from './icons/RotateCwIcon';
import { ZoomInIcon } from './icons/ZoomInIcon';
import { ZoomOutIcon } from './icons/ZoomOutIcon';

interface ImageEditorModalProps {
    isOpen: boolean;
    onClose: () => void;
    imageData: string;
    onSave: (newImageData: string) => void;
}

const ImageEditorModal: React.FC<ImageEditorModalProps> = ({ isOpen, onClose, imageData, onSave }) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const imageRef = useRef<HTMLImageElement | null>(null);
    const [rotation, setRotation] = useState(0);
    const [zoom, setZoom] = useState(1);
    const [offset, setOffset] = useState({ x: 0, y: 0 });
    const [isDragging, setIsDragging] = useState(false);
    const lastMousePosition = useRef({ x: 0, y: 0 });

    const drawCanvas = useCallback(() => {
        const canvas = canvasRef.current;
        const ctx = canvas?.getContext('2d');
        const image = imageRef.current;
        if (!canvas || !ctx || !image) return;

        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = '#1f2937'; // bg-gray-800
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.save();
        ctx.translate(canvas.width / 2, canvas.height / 2);
        ctx.rotate((rotation * Math.PI) / 180);
        ctx.scale(zoom, zoom);
        ctx.translate(offset.x, offset.y);
        ctx.drawImage(image, -image.width / 2, -image.height / 2);
        ctx.restore();
    }, [rotation, zoom, offset]);

    useEffect(() => {
        if (!isOpen) return;

        const image = new Image();
        image.src = imageData;
        image.onload = () => {
            imageRef.current = image;
            setRotation(0);
            setZoom(1);
            setOffset({ x: 0, y: 0 });
            drawCanvas();
        };
    }, [isOpen, imageData, drawCanvas]);

    useEffect(() => {
        drawCanvas();
    }, [drawCanvas]);

    const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
        setIsDragging(true);
        lastMousePosition.current = { x: e.clientX, y: e.clientY };
    };

    const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
        if (!isDragging) return;
        const dx = (e.clientX - lastMousePosition.current.x) / zoom;
        const dy = (e.clientY - lastMousePosition.current.y) / zoom;
        lastMousePosition.current = { x: e.clientX, y: e.clientY };

        const angleRad = (rotation * Math.PI) / 180;
        const cos = Math.cos(angleRad);
        const sin = Math.sin(angleRad);

        setOffset(prev => ({
            x: prev.x + (dx * cos + dy * sin),
            y: prev.y + (dy * cos - dx * sin),
        }));
    };

    const handleMouseUpOrLeave = () => {
        setIsDragging(false);
    };

    const handleWheel = (e: React.WheelEvent<HTMLCanvasElement>) => {
        e.preventDefault();
        const scaleAmount = 1.1;
        if (e.deltaY < 0) {
            setZoom(prev => Math.min(prev * scaleAmount, 5));
        } else {
            setZoom(prev => Math.max(prev / scaleAmount, 0.2));
        }
    };

    const handleSave = () => {
        const canvas = canvasRef.current;
        if (canvas) {
            onSave(canvas.toDataURL('image/png'));
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={onClose}>
            <div className="bg-gray-800 border border-gray-700 rounded-xl shadow-2xl w-full max-w-3xl flex flex-col" onClick={(e) => e.stopPropagation()}>
                <div className="flex justify-between items-center p-4 border-b border-gray-700">
                    <h2 className="text-xl font-bold text-white">Image Editor</h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-white transition"><XIcon /></button>
                </div>
                <div className="p-4 bg-gray-900">
                    <canvas
                        ref={canvasRef}
                        width={896}
                        height={504}
                        className="w-full aspect-video rounded-md cursor-grab active:cursor-grabbing"
                        onMouseDown={handleMouseDown}
                        onMouseMove={handleMouseMove}
                        onMouseUp={handleMouseUpOrLeave}
                        onMouseLeave={handleMouseUpOrLeave}
                        onWheel={handleWheel}
                    />
                </div>
                <div className="p-4 flex flex-wrap justify-center items-center gap-4 border-t border-gray-700">
                    <button onClick={() => setRotation(prev => (prev - 90) % 360)} className="flex items-center gap-2 p-2 bg-gray-700 hover:bg-cyan-600 rounded-md transition"><RotateCcwIcon /> Rotate Left</button>
                    <button onClick={() => setRotation(prev => (prev + 90) % 360)} className="flex items-center gap-2 p-2 bg-gray-700 hover:bg-cyan-600 rounded-md transition"><RotateCwIcon /> Rotate Right</button>
                    <button onClick={() => setZoom(prev => Math.min(prev * 1.2, 5))} className="flex items-center gap-2 p-2 bg-gray-700 hover:bg-cyan-600 rounded-md transition"><ZoomInIcon /> Zoom In</button>
                    <button onClick={() => setZoom(prev => Math.max(prev / 1.2, 0.2))} className="flex items-center gap-2 p-2 bg-gray-700 hover:bg-cyan-600 rounded-md transition"><ZoomOutIcon /> Zoom Out</button>
                </div>
                <div className="p-4 border-t border-gray-700 flex justify-end">
                    <button onClick={handleSave} className="px-6 py-2 bg-gradient-to-r from-cyan-500 to-purple-600 text-white font-bold rounded-lg shadow-lg hover:shadow-cyan-500/50 transition-all transform hover:scale-105">Save Changes</button>
                </div>
            </div>
        </div>
    );
};

export default ImageEditorModal;