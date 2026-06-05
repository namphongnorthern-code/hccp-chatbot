import express, { Request, Response } from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const app = express();
app.use(express.json());

const PORT = 3000;

// Lazy initialization of Gemini client to prevent crash if key is missing on start
let genAIClient: GoogleGenAI | null = null;
function getGenAI(): GoogleGenAI {
  if (!genAIClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      throw new Error("GEMINI_API_KEY environment variable is required. Please set it in Secrets.");
    }
    genAIClient = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return genAIClient;
}

// 1. API: Chatbot Admissions Advisory
app.post("/api/chat", async (req: Request, res: Response) => {
  try {
    const { message, history, driveContext, selectedMajor } = req.body;

    if (!message) {
       res.status(400).json({ error: "Message is required." });
       return;
    }

    const ai = getGenAI();

    // Prepare system instructions to make the bot super professional & expert on HCCP
    let systemInstruction = `
Bạn là Trợ lý Tuyển sinh Thông minh (chatbot tư vấn tuyển sinh) của Trường Cao đẳng Dược Trung ương Hải Dương (HCCP).
Trường Cao đẳng Dược Trung ương Hải Dương là trường công lập trực thuộc Bộ Y tế, có địa chỉ tại Số 324 Nguyễn Lương Bằng, Phường Thanh Bình, Thành phố Hải Dương.
Nhiệm vụ của bạn là tư vấn tận tình, chính xác, lịch sự và chuyên nghiệp cho học sinh, phụ huynh và đối tác về tuyển sinh các nhóm ngành và hệ đào tạo của trường.

Dưới đây là thông tin chính thống về 10 mã ngành đào tạo chính của trường:
1. Cao đẳng Dược (Mã ngành: 6720201) (Thời gian học: 3 năm, Chỉ tiêu: 500, Xét học bạ môn Toán/Hóa/Sinh/Lý, Điểm chuẩn: học bạ ~18-19đ, tốt nghiệp ~15-16đ. Học phí: 1.350.000 VNĐ/tháng).
2. Cao đẳng Điều dưỡng (Mã ngành: 6720301) (Học 3 năm, Chỉ tiêu: 150, định hướng xuất khẩu Nhật/Đức, Học phí: 1.250.000 VNĐ/tháng).
3. Cao đẳng Kỹ thuật Dược (Mã ngành: 6720202) (Học 3 năm về vận hành máy móc sản xuất bào chế, Chỉ tiêu: 120, Học phí: 1.400.000 VNĐ/tháng).
4. Cao đẳng Công nghệ Hóa dược (Mã ngành: 6720203) (Học 3 năm, tổng hợp hoạt chất và chiết tách dược liệu, Chỉ tiêu: 100, Học phí: 1.350.000 VNĐ/tháng).
5. Cao đẳng Kiểm nghiệm thuốc (Mã ngành: 6720204) (Học 3 năm, QA/QC và thẩm định sắc ký thuốc HPLC, Chỉ tiêu: 80, Học phí: 1.450.000 VNĐ/tháng).
6. Cao đẳng Dịch vụ Thẩm mỹ & Chăm sóc sắc đẹp (Mã ngành: 6810404) (Học 3 năm về chăm sóc da y khoa, trị liệu spa, quản lý salon, Chỉ tiêu: 100, Học phí: 1.500.000 VNĐ/tháng).
7. Cao đẳng Dược liệu & Hợp chất tự nhiên (Mã ngành: 6720205) (Học 3 năm về trồng hái, nghiên cứu thảo dược đông y, Chỉ tiêu: 80, Học phí: 1.200.000 VNĐ/tháng).
8. Cao đẳng Dược (Hệ Liên Thông) (Mã ngành: L6720201) (Học 1.5 - 2 năm dành cho người đã tốt nghiệp Trung cấp Dược, Chỉ tiêu: 150, Học phí: 1.450.000 VNĐ/tháng).
9. Trung cấp Dược (Mã ngành: 5720201) (Học 1.5 - 2 năm dành cho học sinh tốt nghiệp THCS/THPT, Chỉ tiêu: 100, Học phí: 1.100.000 VNĐ/tháng).
10. Cao đẳng Dược (Văn bằng 2) (Mã ngành: V6720201) (Học 2 năm ngoài giờ/cuối tuần dành cho người đã tốt nghiệp Cao đẳng/Đại học nghề khác, Chỉ tiêu: 120, Học phí: 1.500.000 VNĐ/tháng).

Thông tin chung về HCCP:
- Website: http://hccp.edu.vn hoặc http://tuyensinh.hccp.edu.vn
- Hotline tuyển sinh: 0961.324.324
- Điện thoại: 0220.3890.944
- Trường thành lập năm 1965, chất lượng kiểm định quốc gia. Tỷ lệ có việc làm đạt trên 96%.
`;

    // Incorporate dynamic document/sheet context synced from user's Google Drive if any
    if (driveContext) {
      systemInstruction += `\n\n[ĐỒNG BỘ DỮ LIỆU ĐĂC BIỆT TỪ GOOGLE DRIVE BỞI NGƯỜI DÙNG]:\n${driveContext}\nLưu ý: Nếu thông tin từ Google Drive này có sự mâu thuẫn hay bổ sung về số liệu chỉ tiêu tuyển sinh, điểm chuẩn hoặc chính sách mới, hãy ƯU TIÊN sử dụng số liệu từ Google Drive này và thông báo nhẹ nhàng cho người dùng biết bạn đang trả lời dựa trên file dữ liệu Drive được kết nối.`;
    }

    if (selectedMajor) {
      systemInstruction += `\n\nNgười dùng hiện đang quan tâm đặc biệt tới ngành: ${selectedMajor.name} (Mã ngành: ${selectedMajor.code}). Hãy tập trung nhấn mạnh vào các thông tin hữu ích và cơ hội nghề nghiệp của ngành này nếu câu hỏi của họ có tính chung chung hoặc liên quan bổ trợ.`;
    }

    // Prepare message structures
    // User message is appended
    const messages = [];
    
    // Format history if exists
    if (history && Array.isArray(history)) {
       // We can iterate up to last 10 messages for context
       const recentHistory = history.slice(-10);
       for (const h of recentHistory) {
         messages.push({
           role: h.sender === "user" ? "user" : "model",
           parts: [{ text: h.text }]
         });
       }
    }
    
    messages.push({
      role: "user",
      parts: [{ text: message }]
    });

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: messages,
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.7,
      },
    });

    res.json({
      text: response.text || "Xin lỗi, tôi gặp sự cố trong quá trình xử lý câu trả lời. Bạn vui lòng thử lại nhé!",
    });
  } catch (error: any) {
    console.error("Error in chat api:", error);
    res.status(500).json({ error: error.message || "Internal server error" });
  }
});

// Start full-stack web setup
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
    console.log(`Server is running at http://0.0.0.0:${PORT} in ${process.env.NODE_ENV || 'development'} mode`);
  });
}

startServer();
