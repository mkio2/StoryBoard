export interface Shot {
  shotNumber: number;
  description: string;
  imagePrompt: string;
  cameraAngle: string;
  lighting: string;
  timeOfDay: string;
  imageData?: string; // base64 string, 'loading', or 'error'
  transition?: string; // Transition FROM this shot TO the next
  detailedDescription?: string;
}