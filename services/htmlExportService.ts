
import { Shot } from '../types';

export const exportStoryboardToHTML = (storyboard: Shot[], title: string = 'My Storyboard') => {
  const shotsHtml = storyboard.map(shot => {
    const hasImage = shot.imageData && shot.imageData.startsWith('data:image');
    
    return `
      <div class="shot-card bg-slate-800 rounded-xl overflow-hidden shadow-xl border border-slate-700 flex flex-col">
        <div class="bg-slate-900 px-4 py-2 border-b border-slate-700 flex justify-between items-center">
          <span class="text-white font-bold">SHOT #${shot.shotNumber}</span>
          <span class="text-xs text-slate-500 uppercase tracking-widest">${shot.transition || 'CUT TO:'}</span>
        </div>
        
        <div class="aspect-video bg-black flex items-center justify-center">
          ${hasImage 
            ? `<img src="${shot.imageData}" alt="Shot ${shot.shotNumber}" class="w-full h-full object-cover">` 
            : `<div class="text-slate-600 text-sm italic">Image not available</div>`
          }
        </div>
        
        <div class="p-5 flex-grow space-y-4">
          <div>
            <h4 class="text-xs font-bold text-cyan-400 uppercase tracking-wider mb-1">Description</h4>
            <p class="text-slate-200 text-sm leading-relaxed">${shot.description}</p>
          </div>
          
          ${shot.detailedDescription ? `
            <div class="bg-slate-900/50 p-3 rounded border border-slate-700/50">
              <h4 class="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Detailed Scene</h4>
              <p class="text-slate-300 text-xs leading-relaxed italic">${shot.detailedDescription}</p>
            </div>
          ` : ''}
          
          <div class="grid grid-cols-1 gap-2 pt-2 border-t border-slate-700/50">
            <div class="flex items-center gap-2 text-xs">
              <span class="text-slate-500 font-semibold">Camera:</span>
              <span class="text-slate-300">${shot.cameraAngle}</span>
            </div>
            <div class="flex items-center gap-2 text-xs">
              <span class="text-slate-500 font-semibold">Lighting:</span>
              <span class="text-slate-300">${shot.lighting}</span>
            </div>
            <div class="flex items-center gap-2 text-xs">
              <span class="text-slate-500 font-semibold">Time:</span>
              <span class="text-slate-300">${shot.timeOfDay}</span>
            </div>
          </div>
        </div>
      </div>
    `;
  }).join('');

  const fullHtml = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${title} - AI Storyboard</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
    <style>
        body { font-family: 'Inter', sans-serif; }
        @media print {
            .no-print { display: none; }
            .shot-card { break-inside: avoid; page-break-inside: avoid; border: 1px solid #ddd !important; }
            body { background: white !important; color: black !important; }
            .bg-slate-800, .bg-slate-900 { background: white !important; }
            .text-slate-200, .text-slate-300 { color: #333 !important; }
        }
    </style>
</head>
<body class="bg-slate-950 text-slate-100 min-h-screen p-8">
    <header class="max-w-6xl mx-auto mb-12 flex flex-col md:flex-row justify-between items-end gap-4 border-b border-slate-800 pb-8">
        <div>
            <h1 class="text-4xl font-bold bg-gradient-to-r from-cyan-400 to-purple-500 text-transparent bg-clip-text">${title}</h1>
            <p class="text-slate-500 mt-2">Generated via AI StoryBoard Director</p>
        </div>
        <div class="no-print">
            <button onclick="window.print()" class="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded border border-slate-700 transition">
                Print to PDF
            </button>
        </div>
    </header>

    <main class="max-w-6xl mx-auto">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
            ${shotsHtml}
        </div>
    </main>

    <footer class="max-w-6xl mx-auto mt-20 pt-8 border-t border-slate-800 text-center text-slate-600 text-sm">
        <p>&copy; ${new Date().getFullYear()} AI Storyboard Project. Created with StoryBoard AI.</p>
    </footer>
</body>
</html>
  `;

  const blob = new Blob([fullHtml], { type: 'text/html' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${title.replace(/\s+/g, '_').toLowerCase()}.html`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};
