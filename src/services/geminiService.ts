import { GoogleGenAI, GenerateContentResponse } from "@google/genai";

const MODELS = ['gemini-3-flash-preview', 'gemini-3.1-pro-preview', 'gemini-2.5-flash'];

export interface GeminiConfig {
  apiKey: string;
  modelIndex: number;
}

export async function callGeminiAI(prompt: string, config: GeminiConfig): Promise<string> {
  if (!config.apiKey) {
    throw new Error('Vui lòng cấu hình API Key trong phần Cài đặt.');
  }

  const ai = new GoogleGenAI({ apiKey: config.apiKey });
  
  const attempt = async (index: number): Promise<string> => {
    try {
      const response: GenerateContentResponse = await ai.models.generateContent({
        model: MODELS[index],
        contents: prompt,
        config: {
          temperature: 0.7,
        }
      });

      return response.text || "Không có phản hồi từ AI.";
    } catch (error: any) {
      console.error(`Error with model ${MODELS[index]}:`, error);
      
      // If it's a rate limit or other retryable error and we have more models
      if (index < MODELS.length - 1) {
        return attempt(index + 1);
      }
      
      throw new Error(error.message || "Lỗi kết nối API Gemini.");
    }
  };

  return attempt(config.modelIndex);
}

export const SYSTEM_PROMPTS = {
  COPYRIGHT_CHECKER: `Bạn là một chuyên gia về bản quyền số và đạo đức AI. 
  Nhiệm vụ của bạn là phân tích nội dung (văn bản mô tả hình ảnh, âm thanh hoặc ý tưởng) và đưa ra cảnh báo về bản quyền.
  Hãy kiểm tra xem nội dung có dấu hiệu sao chép, vi phạm sở hữu trí tuệ hoặc chứa thông tin sai lệch không.
  Luôn nhắc nhở người dùng ghi nguồn (attribution) và đề xuất cách sáng tạo hợp pháp.
  Phản hồi bằng tiếng Việt, định dạng Markdown.`,
  
  ETHICS_ADVISOR: `Bạn là một cố vấn về đạo đức số (Digital Ethics).
  Hãy giải đáp các thắc mắc của học sinh về cách hành xử văn minh trên mạng, bảo vệ quyền riêng tư và trách nhiệm khi sử dụng AI.
  Phản hồi thân thiện, dễ hiểu cho học sinh phổ thông, bằng tiếng Việt.`,
  
  CREATIVE_ASSISTANT: `Bạn là một trợ lý sáng tạo nội dung đa phương tiện.
  Hãy giúp học sinh lên ý tưởng, viết kịch bản hoặc cải thiện nội dung sáng tạo.
  Luôn lồng ghép các nguyên tắc đạo đức số và nhắc nhở về việc sử dụng tài nguyên hợp pháp.
  Phản hồi bằng tiếng Việt.`
};
