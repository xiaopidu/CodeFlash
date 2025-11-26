import { GoogleGenAI, Type } from "@google/genai";
import { SupportedLanguage, Flashcard, CardType } from "../types";

// Initialize Gemini Client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateFlashcards = async (
  language: SupportedLanguage,
  topic: string,
  count: number = 5
): Promise<Flashcard[]> => {
  try {
    const prompt = `
      生成 ${count} 个用于学习 ${language} 的高挑战性闪卡。
      主题是 "${topic}"。
      
      请包含以下类型的混合：
      1. 概念问答题 (${CardType.QA})
      2. 代码输出预测 (${CardType.CODE_PREDICT})
      3. 判断题 (${CardType.BOOLEAN})

      要求：
      - **必须使用中文**生成所有问题、答案和解释。
      - 解释部分要详细，对初学者到中级开发者有帮助。
      - 对于 '${CardType.CODE_PREDICT}' 类型，必须在 'codeSnippet' 字段中提供简短的代码片段。
    `;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              type: {
                type: Type.STRING,
                enum: [CardType.QA, CardType.BOOLEAN, CardType.CODE_PREDICT],
              },
              question: { type: Type.STRING },
              codeSnippet: { type: Type.STRING },
              answer: { type: Type.STRING },
              explanation: { type: Type.STRING },
              topic: { type: Type.STRING },
            },
            required: ["type", "question", "answer", "explanation", "topic"],
          },
        },
      },
    });

    const rawData = response.text ? JSON.parse(response.text) : [];

    // Map to ensure we match our internal interface and add IDs
    return rawData.map((item: any) => ({
      ...item,
      id: Math.random().toString(36).substring(2, 9),
      language: language,
    }));

  } catch (error) {
    console.error("Failed to generate flashcards:", error);
    // Fallback data in case of API failure to prevent app crash
    return [
      {
        id: "fallback-1",
        type: CardType.QA,
        question: "API 错误。请检查控制台。",
        answer: "请确保你的 API Key 有效。",
        explanation: "连接 Gemini 服务失败。",
        topic: "系统",
        language: language
      }
    ];
  }
};