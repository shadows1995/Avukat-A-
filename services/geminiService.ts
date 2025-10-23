
import { GoogleGenAI } from "@google/genai";

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  console.warn("API_KEY environment variable not set. Gemini API calls will fail.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY! });

export const generateBioSuggestion = async (currentBio: string, name: string): Promise<string> => {
  if (!API_KEY) return "API Anahtarı bulunamadı. Lütfen ortam değişkenlerini kontrol edin.";
  
  const prompt = `Aşağıdaki bilgilere dayanarak bir Türk avukat için profesyonel, kısa ve etkileyici bir profil biyografisi oluştur:
  
  İsim: ${name}
  Mevcut Biyografi/Notlar: "${currentBio}"
  
  Biyografi, avukatın uzmanlık alanlarını ve deneyimini vurgulamalı, güven vermeli ve potansiyel müvekkiller veya iş ortakları için çekici olmalıdır. Cevabı sadece biyografi metni olarak döndür.`;

  try {
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt
    });
    return response.text;
  } catch (error) {
    console.error("Error generating bio suggestion:", error);
    return "Biyografi önerisi oluşturulurken bir hata oluştu. Lütfen daha sonra tekrar deneyin.";
  }
};

export const improveTaskDescription = async (description: string): Promise<string> => {
  if (!API_KEY) return "API Anahtarı bulunamadı. Lütfen ortam değişkenlerini kontrol edin.";
  
  const prompt = `Aşağıdaki görev tanımını bir avukatın diğer bir avukata gönderdiği bir iş ilanı formatında daha profesyonel, net ve anlaşılır hale getir. Tüm önemli detayları koru. Cevabı sadece geliştirilmiş görev tanımı olarak döndür.
  
  Orijinal Tanım: "${description}"`;

  try {
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt
    });
    return response.text;
  } catch (error) {
    console.error("Error improving task description:", error);
    return "Görev tanımı geliştirilirken bir hata oluştu.";
  }
};
