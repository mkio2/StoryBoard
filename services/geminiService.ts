
import { GoogleGenAI, Type } from "@google/genai";
import { type Shot } from '../types';

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const shotProperties = {
  shotNumber: {
    type: Type.INTEGER,
    description: 'The sequential number of the shot.'
  },
  description: {
    type: Type.STRING,
    description: 'A brief description of the action, characters, and setting in this shot.'
  },
  imagePrompt: {
    type: Type.STRING,
    description: 'A detailed, vivid prompt for an AI image generator. Should include character actions, emotions, setting details, colors, and overall mood.'
  },
  cameraAngle: {
    type: Type.STRING,
    description: 'The camera angle for the shot (e.g., "Close-up", "Long Shot").'
  },
  lighting: {
    type: Type.STRING,
    description: 'The lighting style (e.g., "High-key", "Natural Light").'
  },
  timeOfDay: {
    type: Type.STRING,
    description: 'The time of day (e.g., "DAY", "NIGHT").'
  },
  transition: {
    type: Type.STRING,
    description: 'The cinematic transition (e.g., "CUT TO:").'
  }
};

const storyboardSchema = {
  type: Type.ARRAY,
  items: {
    type: Type.OBJECT,
    properties: shotProperties,
    required: ['shotNumber', 'description', 'imagePrompt', 'cameraAngle', 'lighting', 'timeOfDay']
  }
};

const singleShotSchema = {
  type: Type.OBJECT,
  properties: shotProperties,
  required: ['shotNumber', 'description', 'imagePrompt', 'cameraAngle', 'lighting', 'timeOfDay']
};

export const generateStoryboardData = async (script: string, artStyle: string): Promise<Shot[]> => {
  let systemInstruction = `You are a professional film director and cinematographer. Analyze the provided script and break it down into a series of distinct storyboard shots. The output must be a valid JSON array. The script might be in English or Arabic, understand it and generate the output in English.`;

  if (artStyle && artStyle.trim() !== '') {
      systemInstruction += `\n\n**ART STYLE**: Infuse every "imagePrompt" with the style: "${artStyle}".`;
  }

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: script,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: storyboardSchema,
      },
    });

    const parsedData = JSON.parse(response.text || '[]');
    return parsedData.map((item: any, index: number) => ({
        ...item,
        shotNumber: item.shotNumber || index + 1,
        detailedDescription: '',
    }));
  } catch (error) {
    console.error("Error generating storyboard data:", error);
    throw new Error("Failed to process the script.");
  }
};

export const refineShot = async (script: string, currentShot: Shot, instructions: string): Promise<Shot> => {
  const systemInstruction = `You are a film specialist. Refine the following storyboard shot based on the user's instructions and the original script context. Keep the response in JSON format.`;
  const prompt = `Script context: ${script}\n\nCurrent Shot Data: ${JSON.stringify(currentShot)}\n\nRefinement Instructions: ${instructions}`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: singleShotSchema,
      },
    });
    return { ...JSON.parse(response.text || '{}'), imageData: currentShot.imageData };
  } catch (error) {
    console.error("Error refining shot:", error);
    throw new Error("Failed to refine shot.");
  }
};

export const generateImage = async (prompt: string): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: { parts: [{ text: prompt }] },
      config: {
        imageConfig: { aspectRatio: "16:9" }
      }
    });

    const part = response.candidates?.[0]?.content?.parts.find(p => p.inlineData);
    if (part?.inlineData) {
      return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
    }
    throw new Error("No image generated.");
  } catch (error) {
    console.error("Error generating image:", error);
    throw new Error("Failed to generate image.");
  }
};

export const generateDetailedDescription = async (script: string, shot: Shot): Promise<string> => {
  const systemInstruction = `Expand the shot description into a rich paragraph for a shooting script. Output only the description text.`;
  const contents = `Context: ${script}\nShot: ${shot.description}\nPrompt: ${shot.imagePrompt}`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents,
      config: { systemInstruction },
    });
    return response.text.trim();
  } catch (error) {
    console.error("Error generating detailed description:", error);
    return "Could not generate description.";
  }
};
