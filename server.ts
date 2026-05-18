import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import axios from "axios";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Gemini Setup - Lazy init or check keys
const getAI = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured in the environment variables.");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });
};

// AI Combination Route
app.post("/api/recommend", async (req, res) => {
  try {
    const { items, weather } = req.body;
    const aiClient = getAI();
    
    const itemsList = items.map((item: any) => `${item.color || ""} ${item.name} (${item.type})`).join(", ");
    
    const prompt = `Sen modadan çok iyi anlayan, sempatik ve bilgili bir stil danışmanısın. 
    Kullanıcının seçtiği gardırop parçaları: ${itemsList}.
    Konum hava durumu: ${JSON.stringify(weather)}.
    
    Lütfen şu kurallara göre cevap ver:
    1. KESİNLİKLE markdown başlığı (### gibi), kalın yazı (**), altı çizili veya liste işaretleri kullanma. SADECE DÜZ METİN GÖNDER.
    2. Kısa, samimi ve direkt bir paragraf önerisi yap.
    3. Seçilen ürünlerin renk uyumu ve hava durumuna uygunluğunu özellikle belirt.
    4. "En iyi kombin önerisi" gibi genel başlıklar kullanmadan direkt tavsiyene başla.
    5. Cevabı Türkçe ver.`;

    const response = await aiClient.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
    });

    res.json({ recommendation: response.text });
  } catch (error: any) {
    console.error("AI Error:", error);
    res.status(500).json({ error: "AI önerisi alınırken bir hata oluştu." });
  }
});

// Weather Proxy Route
app.get("/api/weather", async (req, res) => {
  try {
    const { city } = req.query;
    if (!city) return res.status(400).json({ error: "Şehir bilgisi eksik." });
    
    const apiKey = process.env.OPENWEATHER_API_KEY;
    if (!apiKey || apiKey.includes('MY_OPENWEATHER')) {
       return res.json({ 
         name: city, 
         main: { temp: 22 }, 
         weather: [{ description: "Demo Modu (API Key Eksik)", icon: "01d" }],
         isDemo: true
       });
    }

    try {
      const response = await axios.get(`https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric&lang=tr`);
      res.json(response.data);
    } catch (weatherErr: any) {
      if (weatherErr.response?.status === 401) {
        return res.json({ 
          name: city, 
          main: { temp: 18 }, 
          weather: [{ description: "Geçersiz API Anahtarı", icon: "02d" }],
          isDemo: true
        });
      }
      throw weatherErr;
    }
  } catch (error: any) {
    console.error("Weather Error:", error);
    res.status(500).json({ error: "Hava durumu bilgisi alınamadı." });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
