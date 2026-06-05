import React, { useState, useEffect, useRef } from "react";
import {
  MessageSquare,
  Send,
  Database,
  BookOpen,
  Sparkles,
  CheckCircle2,
  MapPin,
  School,
  FileSpreadsheet,
  FileText,
  RefreshCw,
  GraduationCap,
  Info,
  Phone,
  Flame,
  Check,
  Plus,
  Compass,
  ArrowRight,
  TrendingUp,
  Award,
  CircleAlert
} from "lucide-react";
import { MAJORS_DATA, COLLEGE_GENERAL_INFO, Major, ChatMessage, DriveFile, SyncData } from "./types";

export default function App() {
  // State for current active left tab
  const [activeTab, setActiveTab] = useState<"majors" | "drive" | "stats">("majors");
  
  // Selection major for focus in chatbot
  const [selectedMajor, setSelectedMajor] = useState<Major | null>(null);

  // Chat message state
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([
    {
      id: "welcome-1",
      sender: "bot",
      text: `Chào mừng bạn đến với **Cổng thông tin & Trợ lý tư vấn tuyển sinh thông minh** của **Trường Cao đẳng Dược Trung ương Hải Dương (HCCP)**! 

Tôi là Trợ lý AI có liên kết dữ liệu thời gian thực. Tôi có thể tư vấn toàn diện cho bạn về:
- 📌 Thông tin chi tiết **10 mã ngành nghề tuyển sinh** năm nay.
- 🎯 Phương thức xét tuyển học bạ, điểm thi THPT, và chỉ tiêu tuyển sinh từng ngành.
- 💰 Học phí, thời gian đào tạo, cơ hội thực tập & việc làm liên kết nước ngoài (Đức, Nhật).
- 📂 Khả năng kết nối dữ liệu trực tiếp từ **Google Drive (Sheets & Docs)** để cập nhật chỉ tiêu mới.

Bạn có câu hỏi nào cần tôi giải đáp ngay không? Hoặc click chọn nhanh một câu hỏi định hướng bên dưới nhé!`,
      timestamp: new Date(),
    }
  ]);
  const [inputText, setInputText] = useState("");
  const [isBotTyping, setIsBotTyping] = useState(false);

  // Suggested questions
  const SUGGESTIONS = [
    "Học phí ngành Cao đẳng Dược thế nào?",
    "Chỉ tiêu xét tuyển Cao đẳng Điều dưỡng?",
    "Tư vấn về ngành thẩm mỹ & sắc đẹp?",
    "Điều kiện học văn bằng 2 là gì?",
  ];

  // Drive integration simulation states
  const [isDriveLoggedIn, setIsDriveLoggedIn] = useState(false);
  const [driveFiles, setDriveFiles] = useState<DriveFile[]>([
    { id: "file-sheet-101", name: "Hải Dương Admissions Quotas 2026.xlsx", mimeType: "application/vnd.google-apps.spreadsheet", modifiedTime: "Hôm nay, 10:24 AM" },
    { id: "file-doc-202", name: "Đề án Tuyển sinh HCCP chính thức.docx", mimeType: "application/vnd.google-apps.document", modifiedTime: "Hôm qua, 04:15 PM" },
    { id: "file-sheet-303", name: "Bảng điểm chuẩn HCCP 3 năm gần nhất.xlsx", mimeType: "application/vnd.google-apps.spreadsheet", modifiedTime: "01/06/2026" },
  ]);
  const [searchDriveQuery, setSearchDriveQuery] = useState("");
  const [currentSync, setCurrentSync] = useState<SyncData | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);

  // Simulated Sheet and Doc contents that users can customize to see AI update
  const [customSheetData, setCustomSheetData] = useState([
    { major: "Cao đẳng Dược", quota: 650, cutoff: "16.5 điểm", status: "Đang xét tuyển" },
    { major: "Cao đẳng Điều dưỡng", quota: 200, cutoff: "15.0 điểm", status: "Còn 80 chỉ tiêu" },
    { major: "Cao đẳng Kỹ thuật Dược", quota: 150, cutoff: "15.0 điểm", status: "Sắp hết hạn nhận hồ sơ" },
    { major: "Dịch vụ Thẩm mỹ", quota: 180, cutoff: "14.5 điểm", status: "Tặng học bổng 20% cho 50 bạn nhập học sớm" },
  ]);
  
  const [customDocContent, setCustomDocContent] = useState(
    `CHÍNH SÁCH TUYỂN SINH HCCP 2026 MỚI CẬP NHẬT:
1. Thí sinh đăng ký trước ngày 15/07/2026 sẽ được miễn 100% lệ phí nhập học và tặng ngay balo cộp mác HCCP.
2. Cam kết 100% sinh viên Cao đẳng Công nghệ Hóa dược và Kiểm nghiệm thuốc được giới thiệu việc làm sòng phẳng trước khi ra trường.
3. Đại học đối ứng tại CHLB Đức sẽ sang phỏng vấn trực tiếp đợt 1 vào tháng 9 dành cho tân sinh viên Điều dưỡng muốn đi Đức miễn học phí.`
  );

  const [accessToken, setAccessToken] = useState("");
  const [isRefreshingDrive, setIsRefreshingDrive] = useState(false);

  // References for UI behavior
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Scroll to bottom of chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatHistory, isBotTyping]);

  // Handle manual question sending
  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim()) return;

    // Add user message
    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: "user",
      text: textToSend,
      timestamp: new Date(),
    };

    setChatHistory((prev) => [...prev, userMessage]);
    setInputText("");
    setIsBotTyping(true);

    // Prepare context from drive sync
    let driveContext = "";
    if (currentSync) {
      driveContext = `ĐỒNG BỘ HIỆN TẠI TỪ FILE DRIVE: [${currentSync.fileName}]\n`;
      if (currentSync.fileType === "sheet") {
        driveContext += `Bảng dữ liệu tuyển sinh cập nhật:\n` + currentSync.contentSummary;
      } else {
        driveContext += `Nội dung tài liệu tuyển sinh bổ sung:\n` + currentSync.contentSummary;
      }
    }

    try {
      // Call backend API
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: textToSend,
          history: chatHistory,
          driveContext: driveContext || undefined,
          selectedMajor: selectedMajor ? { name: selectedMajor.name, code: selectedMajor.code } : undefined,
        }),
      });

      if (!response.ok) {
        throw new Error("Không thể kết nối tới máy chủ AI.");
      }

      const data = await response.json();

      const botMessage: ChatMessage = {
        id: `bot-${Date.now()}`,
        sender: "bot",
        text: data.text,
        timestamp: new Date(),
        source: currentSync ? (currentSync.fileType === "sheet" ? "drive_sheet" : "drive_doc") : "local",
        referencedFile: currentSync?.fileName,
      };

      setChatHistory((prev) => [...prev, botMessage]);
    } catch (error: any) {
      console.error("Chat error:", error);
      const errorMessage: ChatMessage = {
        id: `bot-err-${Date.now()}`,
        sender: "bot",
        text: `Khoan đã! Hệ thống ghi nhận lỗi: *"${error.message || "Không có phản hồi từ máy chủ"}"*. Bạn có thể thử gửi lại câu hỏi hoặc kiểm tra chìa khóa API trong bảng điều khiển Secrets nếu đang chạy trên máy chủ thực tế.`,
        timestamp: new Date(),
      };
      setChatHistory((prev) => [...prev, errorMessage]);
    } finally {
      setIsBotTyping(false);
    }
  };

  // Helper to test pre-defined prompt action
  const selectMajorForAdvisory = (major: Major) => {
    setSelectedMajor(major);
    const textPrompt = `Tôi muốn nghe tư vấn chi tiết về ngành **${major.name}** (mã ngành **${major.code}**). Ngành này học phí tế nào và cơ hội xin việc khi ra trường có tốt không?`;
    handleSendMessage(textPrompt);
  };

  // Connect & Sync Simulator for Google Drive
  const handleDriveLogin = () => {
    setIsDriveLoggedIn(true);
    // Notification message to user in chat
    const alertMsg: ChatMessage = {
      id: `system-drive-${Date.now()}`,
      sender: "bot",
      text: `✅ **Hệ thống đã chuẩn hóa xác thực liên kết Google Drive của bạn.** 

Hiện tại, tất cả các tài liệu, số liệu tuyển sinh thời gian thực trong tài khoản của bạn đã có thể duyệt tìm và đồng bộ hóa làm bộ não bổ trợ cho tôi. Thử xem danh sách file bên ô tiện ích bên trái nhé!`,
      timestamp: new Date(),
    };
    setChatHistory((prev) => [...prev, alertMsg]);
  };

  // Handler to sync custom Simulated Sheet Table Data
  const handleSyncSheet = (file: DriveFile) => {
    setIsSyncing(true);
    setTimeout(() => {
      // Build summary content to feed Gemini
      const summaryString = customSheetData
        .map((row) => `- Ngành ${row.major}: Chỉ tiêu mới=${row.quota} HS; Điểm chuẩn dự kiến=${row.cutoff}; Trạng thái tuyển sinh:[${row.status}]`)
        .join("\n");

      setCurrentSync({
        fileName: file.name,
        fileId: file.id,
        fileType: "sheet",
        syncedAt: new Date().toLocaleTimeString("vi-VN"),
        contentSummary: summaryString,
        rawParsedData: customSheetData,
      });

      setIsSyncing(false);

      // Bot alert to let user know it has new knowledge
      const syncAlert: ChatMessage = {
        id: `sync-alert-${Date.now()}`,
        sender: "bot",
        text: `📥 **Đã đồng bộ hóa bảng tính "${file.name}" làm ngữ cảnh tư vấn!** 

Tôi đã tiếp thu thông tin mới nhất bao gồm:
${summaryString}

Từ bây giờ, tôi sẽ giải đáp tất cả câu hỏi của bạn dựa trên dữ liệu mới cực kỳ nóng hổi này. Hãy thử hỏi tôi: *"Bảng chỉ tiêu mới nhất của ngành Dược và Thẩm mỹ thế nào?"*`,
        timestamp: new Date(),
        source: "drive_sheet",
        referencedFile: file.name,
      };
      setChatHistory((prev) => [...prev, syncAlert]);
    }, 1200);
  };

  // Handler to sync custom Simulated Document Data
  const handleSyncDoc = (file: DriveFile) => {
    setIsSyncing(true);
    setTimeout(() => {
      setCurrentSync({
        fileName: file.name,
        fileId: file.id,
        fileType: "doc",
        syncedAt: new Date().toLocaleTimeString("vi-VN"),
        contentSummary: customDocContent,
      });

      setIsSyncing(false);

      // Bot alert
      const syncAlert: ChatMessage = {
        id: `sync-alert-${Date.now()}`,
        sender: "bot",
        text: `📥 **Đồng bộ hóa thành công văn bản chính sách "${file.name}"!** 

Thông tin mới được tích hợp vào bộ não tư vấn:
> *${customDocContent.substring(0, 150)}...*

Bạn có thể soạn câu hỏi như: *"Chính sách tặng quà cho sinh viên nhập học sớm có gì mới không?"*`,
        timestamp: new Date(),
        source: "drive_doc",
        referencedFile: file.name,
      };
      setChatHistory((prev) => [...prev, syncAlert]);
    }, 1200);
  };

  // Trigger sync on file click
  const handleFileClick = (file: DriveFile) => {
    if (file.mimeType.includes("spreadsheet")) {
      handleSyncSheet(file);
    } else {
      handleSyncDoc(file);
    }
  };

  // Add custom row in Sheet editor
  const handleAddSheetRow = () => {
    setCustomSheetData((prev) => [
      ...prev,
      { major: "Ngành mới", quota: 50, cutoff: "15.0 điểm", status: "Nhận hồ sơ từ hôm nay" },
    ]);
  };

  // Update dynamic values in sheet editor
  const updateSheetRow = (index: number, key: string, value: any) => {
    const updated = [...customSheetData];
    updated[index] = { ...updated[index], [key]: value };
    setCustomSheetData(updated);
  };

  // Format Helper for Rendering Markdown-styled bold sentences cleanly in messages
  const renderMessageText = (text: string) => {
    return text.split("\n").map((line, lineIdx) => {
      // Basic translation for markdown structures
      let parsed = line;
      
      // Headers
      const h3Match = parsed.match(/^###\s+(.*)/);
      if (h3Match) {
         return <h3 key={lineIdx} id={`h3-${lineIdx}`} className="text-lg font-bold text-slate-800 mt-2 mb-1">{h3Match[1]}</h3>;
      }
      
      const h2Match = parsed.match(/^##\s+(.*)/);
      if (h2Match) {
         return <h2 key={lineIdx} id={`h2-${lineIdx}`} className="text-xl font-extrabold text-blue-900 mt-3 mb-2">{h2Match[1]}</h2>;
      }

      // Strong / Bold matches: replace **text** with styled strong elements
      // We will parse ** inline
      const parts = [];
      let lastIndex = 0;
      const boldRegex = /\*\*(.*?)\*\*/g;
      let match;
      
      while ((match = boldRegex.exec(parsed)) !== null) {
        if (match.index > lastIndex) {
          parts.push(parsed.substring(lastIndex, match.index));
        }
        parts.push(
          <strong key={match.index} className="font-bold text-teal-900 bg-teal-50 px-1 rounded">
            {match[1]}
          </strong>
        );
        lastIndex = boldRegex.lastIndex;
      }
      if (lastIndex < parsed.length) {
        parts.push(parsed.substring(lastIndex));
      }

      // Bullets check
      if (line.startsWith("- ") || line.startsWith("* ")) {
        return (
          <li key={lineIdx} id={`li-${lineIdx}`} className="ml-4 list-disc text-slate-700 leading-relaxed py-0.5">
            {parts.length > 0 ? parts : line.substring(2)}
          </li>
        );
      }

      // Standard paragraphs
      return (
        <p key={lineIdx} id={`p-${lineIdx}`} className="leading-relaxed text-slate-700 py-1 font-sans">
          {parts.length > 0 ? parts : line}
        </p>
      );
    });
  };

  // Filter files in Drive listing
  const filteredFiles = driveFiles.filter((file) =>
    file.name.toLowerCase().includes(searchDriveQuery.toLowerCase())
  );

  return (
    <div id="app-root-container" className="min-h-screen bg-[#F3F4F6] text-slate-800 flex flex-col font-sans selection:bg-teal-100 selection:text-teal-900">
      
      {/* 1. HEADER SECTION */}
      <header id="hccp-header-main" className="bg-teal-brand text-white border-b border-teal-brand-dark sticky top-0 z-50 shadow-md">
        <div className="max-w-7xl mx-auto px-4 py-2 flex flex-col md:flex-row items-center justify-between gap-3">
          
          {/* Logo & School Branding */}
          <div className="flex items-center gap-3">
            <div className="bg-white p-2 rounded-full text-teal-brand shadow-sm animate-pulse-ring shrink-0">
              <School className="w-5 h-5 text-teal-brand" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold tracking-wider text-teal-100 uppercase bg-teal-brand-dark px-2 py-0.5 rounded border border-teal-brand-light">
                  Trường Công lập - Bộ Y tế
                </span>
                <span className="text-[10px] font-bold tracking-wider text-teal-100 uppercase bg-teal-brand-dark px-2 py-0.5 rounded border border-teal-brand-light">
                  Phía Bắc - 1965
                </span>
                {currentSync && (
                  <span className="text-[10px] font-bold text-green-300 uppercase px-2 py-0.5 bg-teal-brand-dark rounded border border-teal-brand-light flex items-center gap-1">
                    <span className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse inline-block"></span>
                    <span>DRIVE ACTIVE</span>
                  </span>
                )}
              </div>
              <h1 className="text-base sm:text-lg font-black tracking-tight uppercase text-white">
                Trường Cao đẳng Dược Trung ương Hải Dương
              </h1>
              <p className="text-[11px] text-teal-100/80 font-sans">
                Số 324 Nguyễn Lương Bằng, Phường Thanh Bình, TP. Hải Dương | Website: http://hccp.edu.vn
              </p>
            </div>
          </div>

          {/* Quick Metrics & Contacts */}
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <div className="bg-teal-brand-dark rounded px-3 py-1 flex items-center gap-2 border border-teal-brand-light">
              <Phone className="w-3.5 h-3.5 text-teal-200" />
              <div>
                <p className="text-[9px] uppercase text-teal-200 font-medium font-mono leading-none">Tuyển sinh</p>
                <p className="font-extrabold text-white leading-tight">0961.324.324</p>
              </div>
            </div>
            
            <div className="bg-teal-brand-dark rounded px-3 py-1 flex items-center gap-2 border border-teal-brand-light">
              <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></div>
              <div>
                <p className="text-[9px] uppercase text-emerald-300 font-bold leading-none">AI & Drive Bridge</p>
                <p className="font-extrabold text-white leading-tight">v2.5 Live Response</p>
              </div>
            </div>
          </div>

        </div>
      </header>

      {/* 2. MAIN HUB Grid */}
      <main id="hccp-main-content-area" className="flex-1 w-full max-w-7xl mx-auto px-4 py-6 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* LEFT COLUMN: Majors handbook & Knowledge management tools (7 columns) */}
        <section id="hccp-left-panel-recruitment" className="lg:col-span-7 flex flex-col gap-5">
          
          {/* Section Navigation Tabs */}
          <div className="bg-slate-200/80 p-1 rounded-xl flex gap-1 border border-slate-300 shadow-inner">
            <button
              onClick={() => setActiveTab("majors")}
              className={`flex-1 py-2 px-3 rounded-lg font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all cursor-pointer ${
                activeTab === "majors"
                  ? "bg-teal-brand text-white shadow-sm border border-teal-brand-dark"
                  : "text-slate-600 hover:text-slate-900 hover:bg-white/40"
              }`}
            >
              <BookOpen className="w-4 h-4" />
              <span>Sổ tay 10 Mã Ngành</span>
            </button>
            
            <button
              onClick={() => setActiveTab("drive")}
              className={`flex-1 py-2 px-3 rounded-lg font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all cursor-pointer ${
                activeTab === "drive"
                  ? "bg-teal-brand text-white shadow-sm border border-teal-brand-dark"
                  : "text-slate-600 hover:text-slate-900 hover:bg-white/40"
              }`}
            >
              <Database className="w-4 h-4" />
              <span>Đồng bộ Google Drive</span>
              <span className="bg-white/20 text-white text-[9px] font-mono px-1.5 py-0.5 rounded-full">LIVE</span>
            </button>

            <button
              onClick={() => setActiveTab("stats")}
              className={`flex-1 py-2 px-3 rounded-lg font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all cursor-pointer ${
                activeTab === "stats"
                  ? "bg-teal-brand text-white shadow-sm border border-teal-brand-dark"
                  : "text-slate-600 hover:text-slate-900 hover:bg-white/40"
              }`}
            >
              <Compass className="w-4 h-4" />
              <span>Đề Án & Tỷ Lệ Đạt</span>
            </button>
          </div>

          {/* TAB 1 CONTENT: 10 Majors Handbook List */}
          {activeTab === "majors" && (
            <div id="hccp-majors-grid-layout" className="flex-1 flex flex-col gap-3">
              
              <div className="bg-white border-l-4 border-teal-brand border-y border-r border-slate-200 rounded-xl p-3.5 flex items-start gap-3 shadow-xs">
                <Info className="w-5 h-5 text-teal-brand shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-teal-brand">Mô hình tuyển sinh 2026 chính thức</h3>
                  <p className="text-xs text-slate-600 leading-relaxed mt-1">
                    Trường Cao đẳng Dược Trung ương Hải Dương tổ chức tuyển sinh bằng 2 phương thức chính diện rộng: **Xét Học bạ THPT** (điểm lớp 12) hoặc **Xét tuyển điểm thi tốt nghiệp THPT Quốc gia**. Cấp bằng chính quy, cam kết việc làm 100%. Click chọn ngành cụ thể để xem chi tiết và tư vấn tự động.
                  </p>
                </div>
              </div>

              {/* Major List scroll height */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[580px] overflow-y-auto pr-1">
                {MAJORS_DATA.map((major) => (
                  <div
                    key={major.code}
                    className={`bg-white border rounded-xl p-3.5 flex flex-col justify-between transition-all group hover:shadow-md hover:border-teal-brand-light ${
                      selectedMajor?.code === major.code ? "ring-2 ring-teal-brand border-teal-brand" : "border-slate-200"
                    }`}
                  >
                    <div>
                      {/* Major Code & Duration Badge */}
                      <div className="flex items-center justify-between gap-1 mb-1.5">
                        <span className="font-mono text-[10px] font-bold text-teal-brand bg-teal-50 py-0.5 px-2 rounded border border-teal-100 uppercase tracking-wider">
                          Mã: {major.code}
                        </span>
                        <span className="text-[10px] bg-emerald-50 text-emerald-800 font-bold px-2 py-0.5 rounded-full border border-emerald-100">
                          {major.duration}
                        </span>
                      </div>

                      {/* Header Title */}
                      <h4 className="text-sm font-bold text-slate-800 group-hover:text-teal-brand transition-colors">
                        {major.name}
                      </h4>
                      
                      <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed mt-1 mb-2.5">
                        {major.description}
                      </p>

                      {/* Indicators */}
                      <div className="space-y-1 border-t border-slate-100 pt-2 text-xs">
                        <div className="flex justify-between items-center">
                          <span className="text-slate-400 text-[11px]">Chỉ tiêu:</span>
                          <span className="font-bold text-slate-700">{major.quota} sinh viên</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-slate-400 text-[11px]">Tổ hợp xét:</span>
                          <span className="font-mono font-medium text-slate-600 truncate max-w-[170px]" title={major.subjects.join(", ")}>
                            {major.subjects[0]}...
                          </span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-slate-400 text-[11px]">Học phí:</span>
                          <span className="font-bold text-teal-brand">{major.tuitionFee}</span>
                        </div>
                      </div>
                    </div>

                    {/* Button trigger advice */}
                    <div className="mt-3.5 pt-2.5 border-t border-slate-100">
                      <button
                        onClick={() => selectMajorForAdvisory(major)}
                        className="w-full py-1.5 px-3 rounded-lg bg-teal-50 text-teal-brand-dark font-extrabold text-[11px] flex items-center justify-center gap-1.5 transition-all hover:bg-teal-brand hover:text-white cursor-pointer"
                      >
                        <Sparkles className="w-3.5 h-3.5 text-teal-brand group-hover:text-white shrink-0" />
                        <span>💊 TƯ VẤN TỰ ĐỘNG NGÀNH NÀY</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              
            </div>
          )}

          {/* TAB 2 CONTENT: Drive & Sheets Connector Simulator */}
          {activeTab === "drive" && (
            <div id="hccp-drive-synchronizer" className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col gap-3 flex-1 shadow-xs">
              
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <div>
                  <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                    <Database className="w-4 h-4 text-teal-brand" />
                    <span>Cổng Đồng Bộ Dữ Liệu Google Drive</span>
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Kết nối tài liệu Cloud để chatbot tự đọc và tiếp thu kiến thức tức thì.
                  </p>
                </div>
                
                {!isDriveLoggedIn ? (
                  <button
                    onClick={handleDriveLogin}
                    className="gsi-material-button py-1.5 px-3 shadow-xs text-[11px] font-extrabold rounded-lg border border-slate-200 transition-all cursor-pointer flex items-center gap-1.5 bg-white hover:bg-slate-50"
                  >
                    <svg version="1.1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" className="w-3.5 h-3.5">
                      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"></path>
                      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"></path>
                      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"></path>
                      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"></path>
                    </svg>
                    <span>Liên kết Google</span>
                  </button>
                ) : (
                  <div className="flex items-center gap-1.5 bg-emerald-50 text-emerald-800 text-[10px] px-2 py-1 rounded border border-emerald-100 font-bold">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    <span>namphongnorthern@gmail.com</span>
                  </div>
                )}
              </div>

              {!isDriveLoggedIn ? (
                // Locked overlay visual
                <div id="drive-locked-banner" className="bg-slate-50 border border-dashed border-slate-200 rounded-xl p-6 text-center flex flex-col items-center justify-center gap-2">
                  <div className="bg-teal-50 p-3 rounded-full text-teal-brand">
                    <Database className="w-6 h-6" />
                  </div>
                  <h4 className="text-xs font-bold text-slate-800">Cần liên kết Google Drive để xem file</h4>
                  <p className="text-[11px] text-slate-500 max-w-sm leading-relaxed">
                    Tích hợp an toàn cho phép kiểm tra thực tế các số liệu tuyển sinh, điểm chỉ tiêu nâng cấp đưa vào hệ thống Gemini.
                  </p>
                  <button
                    onClick={handleDriveLogin}
                    className="mt-1 py-1.5 px-4 rounded bg-teal-brand text-white font-extrabold text-[11px] hover:bg-teal-brand-dark transition-all shadow-xs cursor-pointer"
                  >
                    KÍCH HOẠT KẾT NỐI DRIVE ⚡
                  </button>
                </div>
              ) : (
                // Google Drive Browser Simulator with Sheet/Doc modification capability!
                <div className="flex flex-col gap-3 animate-fade-in">
                  
                  {/* File Search Input */}
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      placeholder="Tìm kiếm tài liệu tuyển sinh trên Drive..."
                      value={searchDriveQuery}
                      onChange={(e) => setSearchDriveQuery(e.target.value)}
                      className="flex-1 text-[11px] py-1.5 px-3 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-teal-brand"
                    />
                    <button className="p-1.5 border border-slate-200 hover:bg-slate-50 text-slate-500 rounded-lg cursor-pointer">
                      <RefreshCw className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Two columns: 1. File Listing selector, 2. Dynamic Live content editor */}
                  <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
                    
                    {/* Column A: Files list (2/5 size) */}
                    <div className="md:col-span-2 border border-slate-100 rounded-lg bg-slate-50 p-1.5 flex flex-col gap-1.5 max-h-[300px] overflow-y-auto">
                      <p className="text-[9px] font-extrabold text-slate-400 uppercase tracking-wider pl-1">Danh mục File</p>
                      
                      {filteredFiles.map((file) => (
                        <button
                          key={file.id}
                          onClick={() => handleFileClick(file)}
                          className={`w-full p-2 rounded-lg border text-left flex items-start gap-2 transition-all text-[11px] cursor-pointer ${
                            currentSync?.fileId === file.id
                              ? "bg-teal-50 border-teal-brand/30 text-teal-950 shadow-xs"
                              : "bg-white border-slate-200 hover:bg-slate-100 text-slate-700"
                          }`}
                        >
                          {file.mimeType.includes("spreadsheet") ? (
                            <FileSpreadsheet className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                          ) : (
                            <FileText className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
                          )}
                          <div className="truncate">
                            <p className="font-extrabold truncate leading-tight">{file.name}</p>
                            <p className="text-[9px] text-slate-400 mt-0.5">{file.modifiedTime}</p>
                          </div>
                        </button>
                      ))}

                      {filteredFiles.length === 0 && (
                        <p className="text-[11px] text-slate-400 text-center py-4">Không tìm thấy tài liệu phù hợp.</p>
                      )}
                    </div>

                    {/* Column B: Selected File Editor Sandbox & Sync (3/5 size) */}
                    <div className="md:col-span-3 border border-slate-200 rounded-lg p-2.5 flex flex-col justify-between bg-white shadow-xs">
                      
                      {/* Interactive Editor header */}
                      <div className="border-b border-slate-100 pb-1.5 mb-2">
                        <div className="flex items-center justify-between">
                          <span className="text-[9px] font-extrabold tracking-wider text-teal-brand bg-teal-50 py-0.5 px-1.5 rounded">
                            TRÌNH PHÁC THẢO DỮ LIỆU DRIVE (SANDBOX)
                          </span>
                          {isSyncing && (
                            <span className="text-[9px] text-teal-brand animate-pulse font-mono font-extrabold">Đang nạp file...</span>
                          )}
                        </div>
                        <h4 className="text-[10px] text-slate-500 mt-0.5 font-medium leading-tight">
                          Thay đổi trực tiếp chỉ tiêu/điểm chuẩn dưới đây để huấn luyện chatbot:
                        </h4>
                      </div>

                      {/* Dynamic editor body based on selected sync type */}
                      <div className="flex-1 mb-2.5 overflow-y-auto max-h-[160px]">
                        {(!currentSync || currentSync.fileType === "sheet") ? (
                          /* SPREADSHEET EDITOR: Quotas and Cutoff scores modifier */
                          <div className="space-y-1.5 text-[11px]">
                            <p className="font-mono text-[9px] font-bold text-emerald-800 bg-emerald-50 px-1.5 py-0.5 rounded inline-block">
                              Bảng tính: {currentSync?.fileName || "Quotas 2026.xlsx (Mẫu)"}
                            </p>
                            
                            <table className="w-full text-left border-collapse">
                              <thead>
                                <tr className="border-b border-slate-200 bg-slate-50">
                                  <th className="py-1 font-bold text-[9px] text-slate-500 pl-1">Tên Ngành</th>
                                  <th className="py-1 font-bold text-[9px] text-slate-500 w-14 text-center">Chỉ tiêu</th>
                                  <th className="py-1 font-bold text-[9px] text-slate-500 w-20">Điểm Chuẩn</th>
                                </tr>
                              </thead>
                              <tbody>
                                {customSheetData.map((row, idx) => (
                                  <tr key={idx} className="border-b border-slate-100 hover:bg-slate-50/50">
                                    <td className="py-1 pr-1 font-semibold text-slate-700 max-w-[120px] truncate pl-1">{row.major}</td>
                                    <td className="py-0.5">
                                      <input
                                        type="number"
                                        value={row.quota}
                                        onChange={(e) => updateSheetRow(idx, "quota", parseInt(e.target.value) || 0)}
                                        className="w-full bg-slate-100 border border-slate-200 rounded py-0.5 text-center font-bold text-slate-800 text-[10px]"
                                      />
                                    </td>
                                    <td className="py-0.5">
                                      <input
                                        type="text"
                                        value={row.cutoff}
                                        onChange={(e) => updateSheetRow(idx, "cutoff", e.target.value)}
                                        className="w-full bg-slate-100 border border-slate-200 rounded py-0.5 px-1 font-bold text-teal-800 text-[10px]"
                                      />
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                            
                            <button
                              onClick={handleAddSheetRow}
                              className="text-[10px] text-teal-brand hover:text-teal-brand-dark font-black flex items-center gap-1 mt-0.5 cursor-pointer"
                            >
                              <Plus className="w-3 h-3" />
                              <span>Thêm dòng dữ liệu</span>
                            </button>
                          </div>
                        ) : (
                          /* DOCUMENT EDITOR: Markdown paragraphs modifier */
                          <div className="space-y-1.5 text-[11px] flex flex-col h-full">
                            <p className="font-mono text-[9px] font-bold text-teal-brand bg-teal-50 px-1.5 py-0.5 rounded inline-block">
                              Văn bản: {currentSync.fileName}
                            </p>
                            
                            <textarea
                              value={customDocContent}
                              onChange={(e) => setCustomDocContent(e.target.value)}
                              rows={5}
                              className="w-full flex-1 bg-slate-100 border border-slate-200 focus:ring-1 focus:ring-teal-brand focus:outline-none rounded p-1.5 text-[11px] text-slate-700 font-sans leading-normal"
                            />
                          </div>
                        )}
                      </div>

                      {/* Action buttons */}
                      <div className="bg-slate-50 p-1.5 rounded-lg flex items-center justify-between border border-slate-100 text-[11px]">
                        {currentSync ? (
                          <div className="flex items-center gap-1 text-slate-500 font-mono text-[9px]">
                            <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></span>
                            <span>Đã đồng bộ</span>
                          </div>
                        ) : (
                          <span className="text-slate-400 font-medium">Chưa nạp đồng bộ</span>
                        )}

                        <button
                          onClick={() => {
                            const fileToSync = currentSync?.fileType === "doc" 
                              ? driveFiles[1] // Doc
                              : driveFiles[0]; // Sheet
                            
                            if (currentSync?.fileType === "doc") {
                              handleSyncDoc(fileToSync);
                            } else {
                              handleSyncSheet(fileToSync);
                            }
                          }}
                          className="py-1 px-3 rounded bg-teal-brand hover:bg-teal-brand-dark text-white font-extrabold transition-all shadow-xs flex items-center gap-1 cursor-pointer text-[10px]"
                        >
                          <RefreshCw className="w-3 h-3" />
                          <span>ÁP DỤNG ĐƯA VÀO AI ⚡</span>
                        </button>
                      </div>

                    </div>

                  </div>

                </div>
              )}

            </div>
          )}

          {/* TAB 3 CONTENT: Stats Indicators and Overview */}
          {activeTab === "stats" && (
            <div id="hccp-recruitment-stats" className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col gap-3 flex-1 shadow-xs">
              
              <div>
                <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                  <Compass className="w-4 h-4 text-amber-600" />
                  <span>Chỉ Số Cam Kết & Thành Tựu HCCP</span>
                </h3>
                <p className="text-xs text-slate-500">
                  Các số liệu thống kê được kiểm định chính thức của Trường Cao đẳng Dược Trung ương Hải Dương.
                </p>
              </div>

              {/* Bento indicators */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                
                <div className="bg-amber-50 border border-amber-100 rounded-xl p-3 flex flex-col justify-between transition-all">
                  <div className="text-amber-600 mb-1">
                    <TrendingUp className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-xl font-black text-amber-800">96.5%</h4>
                    <p className="text-[10px] font-bold text-slate-700 mt-0.5">Có việc làm ngay</p>
                    <p className="text-[9px] text-slate-500 mt-0.5 leading-tight">Sinh viên tốt nghiệp có việc làm đúng ngành trong 6 tháng.</p>
                  </div>
                </div>

                <div className="bg-teal-50 border border-teal-100 rounded-xl p-3 flex flex-col justify-between transition-all">
                  <div className="text-teal-brand mb-1">
                    <Flame className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-xl font-black text-teal-brand-dark">35+</h4>
                    <p className="text-[10px] font-bold text-slate-700 mt-0.5">Lab thực hành chuẩn GMP</p>
                    <p className="text-[9px] text-slate-500 mt-0.5 leading-tight">Cơ sở vật chất bào chế, kiểm nghiệm bậc nhất khu vực phía Bắc.</p>
                  </div>
                </div>

                <div className="bg-slate-100 border border-slate-200 rounded-xl p-3 flex flex-col justify-between transition-all">
                  <div className="text-slate-600 mb-1">
                    <Award className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-lg font-black text-slate-800">Bộ Y Tế</h4>
                    <p className="text-[10px] font-bold text-slate-700 mt-0.5">Huân Chương Độc Lập III</p>
                    <p className="text-[9px] text-slate-500 mt-0.5 leading-tight">Huân chương danh giá cấp Nhà nước dành cho đơn vị công lập hàng đầu.</p>
                  </div>
                </div>

              </div>

              {/* Detailed achievements list */}
              <div className="border-t border-slate-100 pt-3 space-y-1.5">
                <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Thành tựu đào tạo nổi bật:</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {COLLEGE_GENERAL_INFO.achievements.map((ach, idx) => (
                    <div key={idx} className="flex gap-1.5 text-xs text-slate-700 leading-normal bg-slate-50 p-2 rounded-lg border border-slate-200/40">
                      <CheckCircle2 className="w-3.5 h-3.5 text-teal-brand shrink-0 mt-0.5" />
                      <span>{ach}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Admissions requirements note */}
              <div className="bg-[#E0F2F1] border border-teal-200 rounded-xl p-3 flex gap-2 text-[11px] text-teal-950 mt-1">
                <CircleAlert className="w-4 h-4 text-teal-brand shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-extrabold text-teal-900">HỒ SƠ KHẤP KHOẢN ĐỒNG BỘ:</h4>
                  <p className="mt-0.5 leading-relaxed text-slate-700 text-xs">
                    Phiếu đăng ký xét tuyển 2026, Bản sao học bạ THPT, Giấy chứng nhận tốt nghiệp tạm thời, Thư chứng nhận ưu tiên. Xét học bạ nhanh chóng tại cổng tư vấn hoặc nộp bưu điện trực tiếp.
                  </p>
                </div>
              </div>

            </div>
          )}

          {/* School contacts information badge at bottom */}
          <footer id="left-column-school-footer" className="bg-slate-900 text-white rounded-xl p-3 flex items-center gap-3 border border-slate-800">
            <div className="bg-slate-800 p-2 rounded-full text-teal-400 shrink-0 shadow-sm">
              <School className="w-4 h-4 text-teal-300" />
            </div>
            <div>
              <p className="text-[9px] text-slate-400 uppercase font-mono tracking-widest font-bold">Ban tuyển sinh chính thống</p>
              <h4 className="text-xs font-bold text-white mt-0.5">{COLLEGE_GENERAL_INFO.name}</h4>
              <p className="text-[10px] text-slate-300">
                📞 0220.3890.944 (Phòng Đào tạo) | 🌐 http://hccp.edu.vn
              </p>
            </div>
          </footer>

        </section>

        {/* RIGHT COLUMN: Interactive Admissions Advisor Artificial Intelligence Chatbot Window (5 columns) */}
        <section id="hccp-chatbot-right-terminal" className="lg:col-span-5 flex flex-col bg-white border border-slate-200 rounded-xl overflow-hidden min-h-[580px] shadow-xs">
          
          {/* Chat Window Banner Head */}
          <div className="bg-teal-brand text-white p-3 flex items-center justify-between border-b border-teal-brand-dark">
            <div className="flex items-center gap-2.5">
              <div className="relative">
                <div className="w-8 h-8 bg-white/15 rounded-lg flex items-center justify-center text-white font-extrabold shadow-sm">
                  <Sparkles className="w-4 h-4 text-teal-100" />
                </div>
                <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-400 border-2 border-teal-brand rounded-full"></span>
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <h3 className="text-xs font-bold text-white uppercase tracking-wider">Trợ Lý Tuyển Sinh AI</h3>
                  <span className="text-[8px] bg-white/20 text-white px-1 py-0.2 rounded-full font-mono font-bold tracking-wider">
                    v2.5
                  </span>
                </div>
                <p className="text-[10px] text-teal-100/85">
                  {currentSync ? `Đồng bộ: ${currentSync.fileName}` : "Hệ thống tri thức HCCP Cơ bản"}
                </p>
              </div>
            </div>

            {/* Clear button */}
            <button
              onClick={() => {
                if (window.confirm("Bạn có muốn dọn dẹp đoạn hội thoại hiện tại không?")) {
                  setChatHistory([
                    {
                      id: "welcome-re",
                      sender: "bot",
                      text: "Đã dọn dẹp lịch sử trò chuyện. Tôi đã sẵn sàng tiếp nhận các câu hỏi tư vấn mới từ bạn!",
                      timestamp: new Date()
                    }
                  ]);
                }
              }}
              className="text-[10px] bg-teal-brand-dark hover:bg-teal-brand-light text-white font-bold tracking-wide transition-all cursor-pointer py-1 px-2.5 rounded border border-teal-brand-light"
              title="Xóa cuộc trò chuyện"
            >
              LÀM SẠCH
            </button>
          </div>

          {/* Connected Context Indicators */}
          {selectedMajor && (
            <div className="bg-teal-50 border-b border-teal-100 px-3.5 py-1.5 flex items-center justify-between text-[11px] text-teal-950">
              <div className="flex items-center gap-1.5">
                <span className="font-mono bg-teal-brand text-white px-1 rounded text-[9px] font-bold">FOCUS</span>
                <span className="font-semibold text-teal-900">Chi tiết ngành: {selectedMajor.name}</span>
              </div>
              <button
                onClick={() => setSelectedMajor(null)}
                className="text-[10px] text-teal-700 hover:text-teal-950 underline font-bold cursor-pointer"
              >
                Hủy tập trung
              </button>
            </div>
          )}

          {/* Sync status active indicator */}
          {currentSync && (
            <div className="bg-emerald-50/70 border-b border-emerald-100 px-3.5 py-1.5 flex items-center justify-between text-[11px] text-emerald-950">
              <div className="flex items-center gap-1.5">
                <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-700" />
                <span className="font-medium text-[10px] truncate max-w-[200px]">Đang lấy dữ liệu từ: **{currentSync.fileName}**</span>
              </div>
              <button
                onClick={() => setCurrentSync(null)}
                className="text-[10px] text-emerald-700 hover:text-emerald-950 underline font-bold cursor-pointer"
              >
                Hủy nguồn
              </button>
            </div>
          )}

          {/* Chat interactive messages stream list container */}
          <div className="flex-1 overflow-y-auto p-3.5 space-y-3.5 bg-slate-50 max-h-[460px]">
            {chatHistory.map((msg) => (
              <div
                key={msg.id}
                className={`flex gap-2.5 max-w-[95%] ${
                  msg.sender === "user" ? "ml-auto flex-row-reverse" : "mr-auto"
                }`}
              >
                {/* Visual Avatar */}
                <div
                  className={`w-7 h-7 rounded-full shrink-0 flex items-center justify-center font-bold text-xs uppercase shadow-xs ${
                    msg.sender === "user"
                      ? "bg-slate-200 text-slate-700 border border-slate-300"
                      : "bg-teal-brand text-white"
                  }`}
                >
                  {msg.sender === "user" ? "B" : "H"}
                </div>

                {/* Bubble content */}
                <div className="flex flex-col gap-1">
                  <div
                    className={`rounded-2xl px-3.5 py-2 text-xs sm:text-[13px] leading-relaxed shadow-xs ${
                      msg.sender === "user"
                        ? "bg-teal-brand text-white rounded-tr-none font-medium"
                        : "bg-white text-slate-800 border border-slate-200 rounded-tl-none"
                    }`}
                  >
                    {renderMessageText(msg.text)}
                  </div>
                  
                  {/* Timestamp & Source details */}
                  <div className={`text-[9px] text-slate-400 px-1 font-mono flex items-center gap-1 ${msg.sender === "user" ? "justify-end" : ""}`}>
                    <span>{msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    {msg.source && (
                      <span className="text-emerald-700 bg-emerald-50 px-1 rounded-full border border-emerald-100 font-bold ml-1 text-[8px] uppercase">
                        🔑 {msg.source === "drive_sheet" ? "Google Sheet" : "Google Doc"}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}

            {isBotTyping && (
              <div className="flex gap-2.5 max-w-[85%] mr-auto">
                <div className="w-7 h-7 rounded-full bg-teal-brand flex items-center justify-center text-white shrink-0">
                  <Sparkles className="w-3.5 h-3.5 animate-spin" />
                </div>
                <div className="bg-white border border-slate-200 rounded-2xl rounded-tl-none px-3.5 py-2 shadow-xs flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-teal-brand animate-bounce"></span>
                  <span className="w-1.5 h-1.5 rounded-full bg-teal-brand animate-bounce delay-100"></span>
                  <span className="w-1.5 h-1.5 rounded-full bg-teal-brand animate-bounce delay-200"></span>
                  <span className="text-[10px] text-slate-500 font-mono pl-1">Trợ lý HCCP đang tổng hợp nguồn...</span>
                </div>
              </div>
            )}
            
            <div ref={chatEndRef} />
          </div>

          {/* Quick interactive suggestions board */}
          <div className="bg-slate-100 px-3 py-2 border-t border-slate-200 flex flex-wrap gap-1 items-center">
            <span className="text-[9px] font-extrabold text-slate-400 flex items-center gap-0.5 mr-1 uppercase font-mono shrink-0">
              Gợi ý hỏi:
            </span>
            {SUGGESTIONS.map((sug, idx) => (
              <button
                key={idx}
                onClick={() => handleSendMessage(sug)}
                className="text-[10px] bg-white text-slate-700 border border-slate-200 hover:bg-teal-50 hover:text-teal-brand hover:border-teal-200 py-1 px-2.5 rounded-md shadow-xs transition-all text-left cursor-pointer font-bold leading-none"
              >
                {sug}
              </button>
            ))}
          </div>

          {/* Bottom Prompt form submission panel */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage(inputText);
            }}
            className="p-2.5 bg-white border-t border-slate-200 flex gap-2"
          >
            <input
              type="text"
              placeholder={selectedMajor ? `Hỏi về ngành ${selectedMajor.name}...` : "Nhập câu hỏi tuyển sinh tại đây..."}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              className="flex-1 py-2 px-3 border border-slate-200 text-xs sm:text-sm rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-brand/20 focus:border-teal-brand"
            />
            <button
              type="submit"
              disabled={isBotTyping || !inputText.trim()}
              className="bg-teal-brand hover:bg-teal-brand-dark disabled:opacity-50 text-white px-4 rounded-lg flex items-center justify-center transition-all shadow-xs cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>

        </section>

      </main>

    </div>
  );
}
