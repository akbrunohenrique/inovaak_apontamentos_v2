import { GoogleGenAI, Type } from "@google/genai";
import { ExecutionRecord, AnalysisResult } from "../types";

/**
 * Analisa o histórico de produção utilizando a IA do Google Gemini.
 * Gera um resumo, pontuação de eficiência e sugestões de melhoria.
 * 
 * @param history Array de registros de execução (ExecutionRecord)
 * @returns Promessa contendo o resultado da análise (AnalysisResult)
 */
export const analyzeProduction = async (history: ExecutionRecord[]): Promise<AnalysisResult> => {
  if (history.length === 0) {
    return {
      summary: "Sem dados para analisar.",
      efficiencyScore: 0,
      suggestions: ["Comece a registrar a produção para obter insights."]
    };
  }

  // Inicializa o cliente Gemini com a chave de API do ambiente
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  // Simplifica os dados para reduzir o consumo de tokens e focar no essencial
  const simplifiedData = history.map(h => {
    const apps = h.applications || [];
    // Formata aplicações customizadas se necessário
    const appStr = apps.map(a => a === 'Outras' ? (h.applicationCustom || 'Outras') : a).join('+');

    return {
      op: h.opNumber,
      prod: h.productName,
      qty: h.quantity,
      dur: h.durationSeconds,
      mach: h.machine,
      app: appStr
    };
  });

  const prompt = `
    Analyze this production data from a finishing sector.
    Data: ${JSON.stringify(simplifiedData)}
    
    Provide a brief summary of performance, calculate a rough items/minute efficiency score (0-100 scale based on reasonable expectations), and give 2-3 short suggestions for improvement.
  `;

  try {
    // Chama a API do Gemini para gerar conteúdo
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING },
            efficiencyScore: { type: Type.NUMBER },
            suggestions: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            }
          }
        }
      }
    });

    // Acessa a propriedade de texto diretamente conforme novas diretrizes do SDK
    const text = response.text;
    if (!text) throw new Error("No response from AI");

    return JSON.parse(text) as AnalysisResult;

  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    return {
      summary: "Não foi possível gerar a análise no momento.",
      efficiencyScore: 0,
      suggestions: ["Verifique sua conexão ou tente novamente mais tarde."]
    };
  }
};
