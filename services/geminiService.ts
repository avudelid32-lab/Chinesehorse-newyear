
import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResult, PromptItem } from "../types";

const MODEL_TEXT = 'gemini-3-flash-preview';
const MODEL_IMAGE = 'gemini-2.5-flash-image';

export class GeminiService {
  private ai: GoogleGenAI;

  constructor() {
    this.ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  }

  async generateTenPrompts(): Promise<PromptItem[]> {
    const prompt = `为2026年农历马年设计10个独特的红包封面创意提示词。
    要求：
    1. 涵盖多种风格（如：国风水墨、赛博朋克、Q版萌系、极简线条、敦煌壁画、3D盲盒等）。
    2. 色彩必须包含喜庆的正红色与尊贵的金色。
    3. 每个创意包含：标题、中文提示词、对应英文提示词。
    4. 提示词要详细，描述构图、光影和元素。
    请以JSON数组格式返回。`;

    const response = await this.ai.models.generateContent({
      model: MODEL_TEXT,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              title: { type: Type.STRING },
              chinese: { type: Type.STRING },
              english: { type: Type.STRING },
              style: { type: Type.STRING },
              tags: { type: Type.ARRAY, items: { type: Type.STRING } },
            },
            required: ["id", "title", "chinese", "english", "style", "tags"],
          },
        },
      },
    });

    try {
      return JSON.parse(response.text || "[]");
    } catch (e) {
      console.error("Failed to parse Gemini response", e);
      return [];
    }
  }

  async extendUserPrompt(userPrompt: string): Promise<PromptItem[]> {
    const prompt = `基于用户的创意点：“${userPrompt}”，为2026年农历马年红包封面延展出10个更具体、更具设计感的创意提示词。
    要求：
    1. 核心主题必须紧贴“${userPrompt}”并融合2026马年元素。
    2. 视觉风格要多样化（如：现代插画、宫廷风、极简、超现实、剪纸艺术等）。
    3. 整体氛围必须喜庆（红金配色为主）。
    4. 每个创意包含：标题、中文详细提示词、对应英文详细提示词。
    请以JSON数组格式返回。`;

    const response = await this.ai.models.generateContent({
      model: MODEL_TEXT,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              title: { type: Type.STRING },
              chinese: { type: Type.STRING },
              english: { type: Type.STRING },
              style: { type: Type.STRING },
              tags: { type: Type.ARRAY, items: { type: Type.STRING } },
            },
            required: ["id", "title", "chinese", "english", "style", "tags"],
          },
        },
      },
    });

    try {
      return JSON.parse(response.text || "[]");
    } catch (e) {
      console.error("Failed to parse Gemini response", e);
      return [];
    }
  }

  async analyzeImageAndExtend(base64Image: string, mimeType: string): Promise<AnalysisResult> {
    const prompt = `分析这张图片，这是一张关于新年的红包封面或相关创意图。
    任务：
    1. 给出这张图的倒推提示词（Reverse Prompt），描述其核心元素、构图和风格。
    2. 提取出核心创意关键词（5-8个）。
    3. 基于这张图的风格和2026马年主题，延展出10个新的创意提示词。
    
    延展提示词要求：
    - 针对2026马年。
    - 保持喜庆和过年氛围。
    - 包含中文和英文版本。
    
    请严格按照以下JSON格式返回：
    {
      "reversePrompt": "...",
      "keywords": ["...", "..."],
      "extendedPrompts": [
        { "id": "1", "title": "...", "chinese": "...", "english": "...", "style": "...", "tags": ["..."] }
      ]
    }`;

    const imagePart = {
      inlineData: {
        data: base64Image,
        mimeType: mimeType,
      },
    };

    const response = await this.ai.models.generateContent({
      model: MODEL_TEXT,
      contents: { parts: [imagePart, { text: prompt }] },
      config: {
        responseMimeType: "application/json",
      },
    });

    try {
      return JSON.parse(response.text || "{}");
    } catch (e) {
      console.error("Failed to analyze image", e);
      throw e;
    }
  }

  async generateImagePreview(prompt: string): Promise<string> {
    const response = await this.ai.models.generateContent({
      model: MODEL_IMAGE,
      contents: {
        parts: [{ text: `A high-quality 2026 Chinese New Year Red Packet cover design featuring the Year of the Horse theme, festive red and gold colors, traditional motifs, professional digital art, 8k resolution. Specific details: ${prompt}` }]
      },
    });

    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    return '';
  }
}
