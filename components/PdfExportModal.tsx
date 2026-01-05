import React, { useState } from 'react';
import { XIcon } from './icons/XIcon';
import type { PdfExportOptions } from '../services/pdfService';

interface PdfExportModalProps {
    isOpen: boolean;
    onClose: () => void;
    onExport: (options: PdfExportOptions) => void;
}

const fieldOptions: { id: keyof PdfExportOptions['fieldsToInclude']; label: string }[] = [
    { id: 'description', label: 'Description' },
    { id: 'detailedDescription', label: 'Detailed Description' },
    { id: 'cameraAngle', label: 'Camera Angle' },
    { id: 'lighting', label: 'Lighting' },
    { id: 'timeOfDay', label: 'Time of Day' },
    { id: 'transition', label: 'Transition' },
];

const PdfExportModal: React.FC<PdfExportModalProps> = ({ isOpen, onClose, onExport }) => {
    const [title, setTitle] = useState('My Storyboard');
    const [author, setAuthor] = useState('');
    const [pageSize, setPageSize] = useState('a4');
    const [orientation, setOrientation] = useState<'landscape' | 'portrait'>('landscape');
    const [includeTitlePage, setIncludeTitlePage] = useState(true);
    const [font, setFont] = useState<'Helvetica' | 'Times' | 'Courier'>('Helvetica');
    const [fieldsToInclude, setFieldsToInclude] = useState<PdfExportOptions['fieldsToInclude']>({
        description: true,
        detailedDescription: true,
        cameraAngle: true,
        lighting: true,
        timeOfDay: true,
        transition: true,
    });

    if (!isOpen) return null;

    const handleFieldChange = (field: keyof PdfExportOptions['fieldsToInclude']) => {
        setFieldsToInclude(prev => ({ ...prev, [field]: !prev[field] }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onExport({ title, author, pageSize, orientation, includeTitlePage, fieldsToInclude, font });
    };
    
    const inputStyle = "w-full p-2 bg-gray-700 border border-gray-600 rounded-md text-gray-200 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition";
    const labelStyle = "block mb-1 text-sm font-medium text-gray-400";
    const checkboxStyle = "h-4 w-4 rounded bg-gray-700 border-gray-600 text-cyan-500 focus:ring-cyan-600";

    return (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
          onClick={onClose}
        >
            <div 
              className="bg-gray-800 border border-gray-700 rounded-xl shadow-2xl w-full max-w-md"
              onClick={(e) => e.stopPropagation()}
            >
                <div className="flex justify-between items-center p-4 border-b border-gray-700">
                    <h2 className="text-xl font-bold text-white">PDF Export Options</h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-white transition">
                        <XIcon />
                    </button>
                </div>
                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                    <fieldset>
                         <legend className="text-lg font-semibold text-white mb-2">Document Info</legend>
                        <div className="space-y-4">
                            <div>
                                <label htmlFor="title" className={labelStyle}>Project Title</label>
                                <input type="text" id="title" value={title} onChange={(e) => setTitle(e.target.value)} className={inputStyle} required />
                            </div>
                            <div>
                                <label htmlFor="author" className={labelStyle}>Author / Director</label>
                                <input type="text" id="author" value={author} onChange={(e) => setAuthor(e.target.value)} className={inputStyle} placeholder="Optional"/>
                            </div>
                             <div className="flex items-center gap-2 pt-2">
                                <input type="checkbox" id="titlePage" checked={includeTitlePage} onChange={(e) => setIncludeTitlePage(e.target.checked)} className={checkboxStyle}/>
                                <label htmlFor="titlePage" className="text-sm text-gray-300">Include Title Page</label>
                            </div>
                        </div>
                    </fieldset>
                     <fieldset>
                         <legend className="text-lg font-semibold text-white mb-2 pt-2">Layout & Style</legend>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label htmlFor="pageSize" className={labelStyle}>Page Size</label>
                                <select id="pageSize" value={pageSize} onChange={(e) => setPageSize(e.target.value)} className={inputStyle}>
                                    <option value="a4">A4</option>
                                    <option value="letter">Letter</option>
                                </select>
                            </div>
                             <div>
                                <label htmlFor="orientation" className={labelStyle}>Orientation</label>
                                <select id="orientation" value={orientation} onChange={(e) => setOrientation(e.target.value as 'landscape' | 'portrait')} className={inputStyle}>
                                    <option value="landscape">Landscape</option>
                                    <option value="portrait">Portrait</option>
                                </select>
                            </div>
                            <div className="col-span-2">
                                <label htmlFor="font" className={labelStyle}>Font</label>
                                <select id="font" value={font} onChange={(e) => setFont(e.target.value as 'Helvetica' | 'Times' | 'Courier')} className={inputStyle}>
                                    <option value="Helvetica">Helvetica (Sans-Serif)</option>
                                    <option value="Times">Times New Roman (Serif)</option>
                                    <option value="Courier">Courier (Monospace)</option>
                                </select>
                            </div>
                        </div>
                    </fieldset>

                    <fieldset>
                        <legend className="text-lg font-semibold text-white mb-2 pt-2">Fields to Include</legend>
                        <div className="grid grid-cols-2 gap-x-4 gap-y-2">
                            {fieldOptions.map(({ id, label }) => (
                                <div className="flex items-center gap-2" key={id}>
                                    <input
                                        type="checkbox"
                                        id={`field-${id}`}
                                        checked={fieldsToInclude[id]}
                                        onChange={() => handleFieldChange(id)}
                                        className={checkboxStyle}
                                    />
                                    <label htmlFor={`field-${id}`} className="text-sm text-gray-300">{label}</label>
                                </div>
                            ))}
                        </div>
                    </fieldset>
                    
                    <div className="pt-4">
                         <button
                            type="submit"
                            className="w-full px-6 py-3 bg-gradient-to-r from-cyan-500 to-purple-600 text-white font-bold rounded-lg shadow-lg hover:shadow-cyan-500/50 transition-all transform hover:scale-105"
                          >
                            Generate PDF
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default PdfExportModal;