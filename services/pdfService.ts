import jsPDF from 'jspdf';
import { type Shot } from '../types';

export interface PdfExportOptions {
    title: string;
    author: string;
    pageSize: string; // e.g., 'a4', 'letter'
    orientation: 'landscape' | 'portrait';
    includeTitlePage: boolean;
    fieldsToInclude: {
        description: boolean;
        detailedDescription: boolean;
        cameraAngle: boolean;
        lighting: boolean;
        timeOfDay: boolean;
        transition: boolean;
    };
    font: 'Helvetica' | 'Times' | 'Courier';
}

const drawCard = (pdf: jsPDF, shot: Shot, x: number, y: number, width: number, height: number, options: PdfExportOptions) => {
    // Card border
    pdf.setDrawColor(200); // A light gray for the border
    pdf.rect(x, y, width, height, 'S');

    // --- Image Section ---
    const imageHeight = width * (9 / 16);
    if (shot.imageData && shot.imageData.startsWith('data:image')) {
        try {
            pdf.addImage(shot.imageData, 'PNG', x, y, width, imageHeight);
        } catch (e) {
            console.error("Error adding image to PDF for shot", shot.shotNumber, e);
            pdf.setFillColor(240, 240, 240); // Light gray fill
            pdf.rect(x, y, width, imageHeight, 'F');
            pdf.setTextColor(150);
            pdf.setFontSize(10);
            pdf.text('Image could not be loaded', x + width / 2, y + imageHeight / 2, { align: 'center' });
        }
    } else {
        // Placeholder for missing/loading/error image
        pdf.setFillColor(240, 240, 240); // Light gray fill
        pdf.rect(x, y, width, imageHeight, 'F');
        pdf.setTextColor(150);
        pdf.setFontSize(10);
        pdf.text('No Image Generated', x + width / 2, y + imageHeight / 2, { align: 'center' });
    }

    // --- Text Section ---
    const textPadding = 10;
    let currentY = y + imageHeight + textPadding * 1.5; // Start of text content
    const textMaxWidth = width - textPadding * 2;
    const fontName = options.font.toLowerCase();

    // Shot Number
    pdf.setTextColor(0, 0, 0);
    pdf.setFontSize(12);
    pdf.setFont(fontName, 'bold');
    pdf.text(`Shot #${shot.shotNumber}`, x + textPadding, currentY);
    currentY += 15;
    
    pdf.setFont(fontName, 'normal');

    // Description
    if (options.fieldsToInclude.description && shot.description) {
        pdf.setFontSize(8);
        pdf.setTextColor(80, 80, 80);
        const descriptionLines = pdf.splitTextToSize(shot.description, textMaxWidth);
        if (currentY + (descriptionLines.length * 9) < y + height - 20){
            pdf.text(descriptionLines, x + textPadding, currentY);
            currentY += descriptionLines.length * 9 + 5;
        }
    }
    
    // Detailed Description
    if (options.fieldsToInclude.detailedDescription && shot.detailedDescription) {
        pdf.setTextColor(120, 120, 120);
        pdf.setFontSize(7);
        const detailedLines = pdf.splitTextToSize(shot.detailedDescription, textMaxWidth);
        if (currentY + (detailedLines.length * 8) < y + height - 20) {
             pdf.text(detailedLines, x + textPadding, currentY);
             currentY += detailedLines.length * 8;
        }
    }

    const detailsParts = [];
    if (options.fieldsToInclude.cameraAngle) detailsParts.push(`Camera: ${shot.cameraAngle}`);
    if (options.fieldsToInclude.lighting) detailsParts.push(`Lighting: ${shot.lighting}`);
    if (options.fieldsToInclude.timeOfDay) detailsParts.push(`Time: ${shot.timeOfDay}`);
    const details = detailsParts.join(' | ');
    
    // Details - position at bottom of card for consistency
    let detailsY = y + height - (options.fieldsToInclude.transition && shot.transition ? 30 : 10);
    
    if (details) {
        pdf.setFontSize(7);
        pdf.setTextColor(100, 100, 100);
        pdf.text(details, x + textPadding, detailsY);
    }
    
    // Transition - centered at the very bottom
    if (options.fieldsToInclude.transition && shot.transition && shot.transition.trim() !== '') {
        pdf.setFont(fontName, 'bold');
        pdf.setFontSize(9);
        pdf.setTextColor(0, 150, 200);
        pdf.text(shot.transition, x + width / 2, y + height - 10, { align: 'center' });
    }
};


export const exportStoryboardToPDF = async (storyboard: Shot[] | null, options: PdfExportOptions): Promise<void> => {
  if (!storyboard || storyboard.length === 0) {
    alert('No storyboard data to export.');
    return;
  }
  
  const tempMessage = document.createElement('div');
  tempMessage.innerText = 'Preparing high-quality PDF, please wait...';
  tempMessage.className = 'fixed top-5 right-5 bg-cyan-600 text-white p-4 rounded-lg shadow-lg z-50 animate-pulse';
  document.body.appendChild(tempMessage);

  try {
    const pdf = new jsPDF({
      orientation: options.orientation,
      unit: 'pt',
      format: options.pageSize
    });
    
    const fontName = options.font.toLowerCase();

    if (options.includeTitlePage && options.title) {
      const { width: pageWidth, height: pageHeight } = pdf.internal.pageSize;
      pdf.setFont(fontName, 'bold');
      pdf.setFontSize(40);
      pdf.setTextColor(0, 0, 0);
      pdf.text(options.title, pageWidth / 2, pageHeight / 3, { align: 'center' });
      
      pdf.setFont(fontName, 'normal');
      if (options.author) {
          pdf.setFontSize(20);
          pdf.setTextColor(100, 100, 100);
          pdf.text(`By: ${options.author}`, pageWidth / 2, pageHeight / 2, { align: 'center' });
      }
      pdf.addPage();
    }
    
    // Layout variables
    const margin = 40;
    const padding = 20; // Padding between cards
    const { width: pageWidth, height: pageHeight } = pdf.internal.pageSize;
    const contentWidth = pageWidth - margin * 2;
    const contentHeight = pageHeight - margin * 2;
    
    let cardsPerPage, cardWidth, cardHeight, cols, rows;

    if (options.orientation === 'landscape') {
        cols = 2;
        rows = 2;
        cardWidth = (contentWidth - padding * (cols - 1)) / cols;
        cardHeight = (contentHeight - padding * (rows - 1)) / rows;
    } else { // portrait
        cols = 1;
        rows = 3;
        cardWidth = contentWidth;
        cardHeight = (contentHeight - padding * (rows - 1)) / rows;
    }
    cardsPerPage = cols * rows;

    let cardIndex = 0;
    for (const shot of storyboard) {
        const pageCardIndex = cardIndex % cardsPerPage;
        
        if (cardIndex > 0 && pageCardIndex === 0) {
            pdf.addPage();
        }

        const col = pageCardIndex % cols;
        const row = Math.floor(pageCardIndex / cols);

        const x = margin + col * (cardWidth + padding);
        const y = margin + row * (cardHeight + padding);

        drawCard(pdf, shot, x, y, cardWidth, cardHeight, options);
        
        cardIndex++;
    }
    
    pdf.save(`${options.title.replace(/\s+/g, '_').toLowerCase() || 'storyboard'}.pdf`);

  } catch (error) {
    console.error('Error generating PDF:', error);
    alert('An error occurred while generating the PDF. Please check the console for details.');
  } finally {
      document.body.removeChild(tempMessage);
  }
};