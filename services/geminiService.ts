
import { GoogleGenAI, Type } from "@google/genai";
import { Task, Habit, WeeklyGoal } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getAIPerformanceReview = async (tasks: Task[], habits: Habit[], goals: WeeklyGoal[]) => {
  const prompt = `
    Analise minha produtividade baseada nos seguintes dados e forneça um resumo conciso de 3 frases e 3 dicas acionáveis.
    IMPORTANTE: Responda obrigatoriamente em Português do Brasil.
    
    Tarefas: ${tasks.map(t => `${t.title} (${t.completed ? 'Feito' : 'Pendente'})`).join(', ')}
    Hábitos: ${habits.map(h => `${h.name} (Sequência atual: ${h.streak})`).join(', ')}
    Metas Semanais: ${goals.map(g => `${g.title} (${g.current}/${g.target})`).join(', ')}
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING },
            tips: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            }
          },
          required: ["summary", "tips"]
        }
      }
    });
    
    return JSON.parse(response.text);
  } catch (error) {
    console.error("Erro na revisão da IA:", error);
    return { summary: "Não foi possível contatar o mentor no momento.", tips: ["Continue tentando!", "Tente novamente mais tarde."] };
  }
};

export const generateRoutinePlan = async (focus: string) => {
  const prompt = `Crie uma rotina matinal para alguém focando em "${focus}". Forneça uma lista de 5 passos com durações estimadas. Responda em Português do Brasil.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            routine: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  step: { type: Type.STRING },
                  duration: { type: Type.STRING }
                },
                required: ["step", "duration"]
              }
            }
          },
          required: ["routine"]
        }
      }
    });
    return JSON.parse(response.text);
  } catch (error) {
    console.error("Erro na rotina da IA:", error);
    return { routine: [] };
  }
};
