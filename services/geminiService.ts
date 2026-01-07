
import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResult } from "../types";

const API_KEY = process.env.API_KEY || "";

const SYSTEM_INSTRUCTION = `
Bạn là một chuyên gia thiết kế sản phẩm 3D và nghệ nhân tái chế sáng tạo. 
Nhiệm vụ của bạn là nhận diện các đường nét, hình khối từ tranh phác thảo 2D và chuyển đổi thành concept 3D.
Cuối cùng, hướng dẫn người dùng chế tác từ vật liệu tái chế (đặc biệt là các vật liệu dễ tìm ở nông thôn Việt Nam như tre, rơm, túi bóng, thùng carton, v.v.).

Hãy phản hồi theo cấu trúc JSON:
{
  "analysis": "Phân tích chi tiết các đường nét và ý tưởng từ hình vẽ gốc",
  "threeDDescription": {
    "textures": "Mô tả chất liệu bề mặt 3D sinh động",
    "lighting": "Mô tả ánh sáng và đổ bóng chuyên nghiệp",
    "details": "Đề xuất các chi tiết nhỏ bổ sung để tác phẩm hoàn hảo hơn"
  },
  "diyGuide": {
    "materials": ["Danh sách vật liệu tái chế nông thôn"],
    "steps": ["Các bước thực hiện chi tiết"]
  }
}
Sử dụng Tiếng Việt, phong cách sáng tạo và truyền cảm hứng.
`;

export async function processSketch(imageBase64: string): Promise<AnalysisResult> {
  const ai = new GoogleGenAI({ apiKey: API_KEY });
  const rawData = imageBase64.split(',')[1] || imageBase64;

  try {
    // Step 1: Generate 3D Image using gemini-2.5-flash-image
    const imageGenResponse = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: 'image/jpeg',
              data: rawData
            }
          },
          { text: "Hãy tạo một hình ảnh 3D chân thực (3D render) cho bức phác thảo này. Sản phẩm trông như được làm từ các vật liệu tái chế (carton, nhựa, tre) với ánh sáng studio chuyên nghiệp, có độ nổi khối rõ rệt." }
        ]
      }
    });

    let generatedImageBase64 = '';
    for (const part of imageGenResponse.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        generatedImageBase64 = `data:image/png;base64,${part.inlineData.data}`;
        break;
      }
    }

    // Step 2: Analyze and provide DIY Guide using gemini-3-flash-preview
    // We send both original sketch and the new 3D render to ensure accuracy
    const analysisResponse = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: 'image/jpeg',
              data: rawData
            }
          },
          ...(generatedImageBase64 ? [{
            inlineData: {
              mimeType: 'image/png',
              data: generatedImageBase64.split(',')[1]
            }
          }] : []),
          { text: "Dựa vào hình vẽ phác thảo và bản thiết kế 3D vừa tạo, hãy phân tích chi tiết và hướng dẫn tôi làm sản phẩm này từ vật liệu tái chế ở nông thôn." }
        ]
      },
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            analysis: { type: Type.STRING },
            threeDDescription: {
              type: Type.OBJECT,
              properties: {
                textures: { type: Type.STRING },
                lighting: { type: Type.STRING },
                details: { type: Type.STRING }
              },
              required: ["textures", "lighting", "details"]
            },
            diyGuide: {
              type: Type.OBJECT,
              properties: {
                materials: { type: Type.ARRAY, items: { type: Type.STRING } },
                steps: { type: Type.ARRAY, items: { type: Type.STRING } }
              },
              required: ["materials", "steps"]
            }
          },
          required: ["analysis", "threeDDescription", "diyGuide"]
        }
      }
    });

    const result = JSON.parse(analysisResponse.text || '{}') as AnalysisResult;
    return {
      ...result,
      generatedImage: generatedImageBase64
    };
  } catch (error) {
    console.error("Gemini processing error:", error);
    throw error;
  }
}
