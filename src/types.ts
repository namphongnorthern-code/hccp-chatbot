/**
 * Types & Data for Admissions Handbook and Chatbot of Hai Duong Central College of Pharmacy
 */

export interface Major {
  code: string;
  name: string;
  description: string;
  duration: string; // e.g. "3 năm", "2 năm", "1.5 năm"
  quota: number; // Chỉ tiêu tuyển sinh
  admissionMethods: string[]; // Các phương thức xét tuyển
  subjects: string[]; // Khối/Tổ hợp xét tuyển
  cutoffScores: {
    year2023: string;
    year2024: string;
    year2025: string;
  };
  tuitionFee: string; // Học phí
  careerOpportunities: string[]; // Cơ hội nghề nghiệp
  keyStats: {
    employmentRate: number; // Tỷ lệ có việc làm (% )
    practicalPercentage: number; // % thực hành lâm sàng/phòng Lab
    partnerEnterprises: number; // Số doanh nghiệp liên kết
  };
}

export interface ChatMessage {
  id: string;
  sender: "user" | "bot";
  text: string;
  timestamp: Date;
  source?: "local" | "drive_sheet" | "drive_doc";
  referencedFile?: string;
}

export interface DriveFile {
  id: string;
  name: string;
  mimeType: string;
  modifiedTime?: string;
}

export interface SyncData {
  fileName: string;
  fileId: string;
  fileType: "sheet" | "doc";
  syncedAt: string;
  contentSummary: string;
  rawParsedData?: any[];
}

// 10 mã ngành tuyển sinh thực tế chất lượng cao của Trường Cao đẳng Dược Trung ương Hải Dương (HCCP)
export const MAJORS_DATA: Major[] = [
  {
    code: "6720201",
    name: "Cao đẳng Dược",
    description: "Đào tạo Dược sĩ cao đẳng có phẩm chất đạo đức tốt, có kiến thức khoa học cơ bản và y dược học cơ sở để thực phẩm chức năng, sản xuất, kiểm nghiệm, quản lý và cung ứng thuốc thiết yếu phục vụ cộng đồng. Học viên nắm vững cơ chế tác dụng, chỉ định và kỹ năng tư vấn sử dụng thuốc an toàn, hiệu quả.",
    duration: "3 năm",
    quota: 500,
    admissionMethods: ["Xét học bạ THPT (Điểm 3 môn lớp 12)", "Xét điểm thi tốt nghiệp THPT"],
    subjects: ["A00 (Toán, Lý, Hóa)", "B00 (Toán, Hóa, Sinh)", "D07 (Toán, Hóa, Anh)", "C08 (Văn, Hóa, Sinh)"],
    cutoffScores: {
      year2023: "15.0 (Thi tốt nghiệp) / 18.0 (Học bạ)",
      year2024: "15.5 (Thi tốt nghiệp) / 18.5 (Học bạ)",
      year2025: "16.0 (Thi tốt nghiệp) / 19.0 (Học bạ)"
    },
    tuitionFee: "1.350.000 VNĐ / tháng",
    careerOpportunities: [
      "Dược sĩ tư vấn và bán thuốc tại các hệ thống nhà thuốc lớn (Long Châu, An Khang, Pharmacity...)",
      "Kỹ thuật viên sản xuất, vận hành thiết bị tại nhà máy dược phẩm đạt chuẩn GMP",
      "Dược sĩ cấp phát và quản lý kho thuốc tại các Bệnh viện, trung tâm Y tế",
      "Trình dược viên giới thiệu sản phẩm cho doanh nghiệp dược phẩm trong và ngoài nước",
      "Kế hoạch viên cung ứng dược phẩm, quản lý chất lượng"
    ],
    keyStats: {
      employmentRate: 98,
      practicalPercentage: 70,
      partnerEnterprises: 65
    }
  },
  {
    code: "6720301",
    name: "Cao đẳng Điều dưỡng",
    description: "Đào tạo điều dưỡng viên chuyên nghiệp có kiến thức nền tảng y học và kỹ năng thực hành chăm sóc người bệnh, hỗ trợ bác sĩ chẩn đoán và điều trị. Học viên được học tập theo chuẩn năng lực điều dưỡng Việt Nam, thích ứng môi trường làm việc trong nước lẫn xuất khẩu lao động sang Nhật Bản, Đức.",
    duration: "3 năm",
    quota: 150,
    admissionMethods: ["Xét học bạ lớp 12 tốt nghiệp THPT", "Xét điểm thi tốt nghiệp THPT khối B00"],
    subjects: ["B00 (Toán, Hóa, Sinh)", "B08 (Toán, Sinh, Anh)", "C08 (Văn, Hóa, Sinh)", "A00 (Toán, Lý, Hóa)"],
    cutoffScores: {
      year2023: "15.0 (Thi tốt nghiệp) / 16.5 (Học bạ)",
      year2024: "15.0 (Thi tốt nghiệp) / 17.0 (Học bạ)",
      year2025: "15.0 (Thi tốt nghiệp) / 17.5 (Học bạ)"
    },
    tuitionFee: "1.250.000 VNĐ / tháng",
    careerOpportunities: [
      "Điều dưỡng viên chăm sóc bệnh nhân trực tiếp tại bệnh viện Trung ương và Địa phương",
      "Điều dưỡng trưởng khoa phòng (sau khi tích lũy thâm niên)",
      "Làm việc tại các trung tâm chăm sóc sức khỏe quốc tế, viện dưỡng lão",
      "Tu nghiệp sinh và xuất khẩu lao động điều dưỡng Nhật Bản, CHLB Đức, Đài Loan"
    ],
    keyStats: {
      employmentRate: 95,
      practicalPercentage: 75,
      partnerEnterprises: 35
    }
  },
  {
    code: "6720202",
    name: "Cao đẳng Kỹ thuật Dược",
    description: "Chương trình chuyên sâu về ứng dụng chuyển giao công nghệ bào chế, thao tác vận hành nâng cấp hệ thống dây chuyền thiết bị máy móc hiện đại trong nhà máy sản xuất thuốc. Đảm bảo vệ sinh an toàn lao động và kỷ luật quy trình sản xuất sạch, khép kín.",
    duration: "3 năm",
    quota: 120,
    admissionMethods: ["Xét điểm học bạ THPT", "Xét điểm thi THPT quốc gia môn Hóa học và Toán"],
    subjects: ["A00 (Toán, Lý, Hóa)", "B00 (Toán, Hóa, Sinh)", "A01 (Toán, Lý, Anh)"],
    cutoffScores: {
      year2023: "15.0 (Thi tốt nghiệp) / 17.0 (Học bạ)",
      year2024: "15.0 (Thi tốt nghiệp) / 17.0 (Học bạ)",
      year2025: "15.0 (Thi tốt nghiệp) / 17.5 (Học bạ)"
    },
    tuitionFee: "1.400.000 VNĐ / tháng",
    careerOpportunities: [
      "Trưởng ca sản xuất, Kỹ thuật viên bảo trì máy móc thiết bị bào chế sinh học",
      "Nghiên cứu viên phòng R&D cải tiến công thức tá dược",
      "Kiểm soát viên chất lượng bán thành phẩm tại phân xưởng"
    ],
    keyStats: {
      employmentRate: 97,
      practicalPercentage: 80,
      partnerEnterprises: 40
    }
  },
  {
    code: "6720203",
    name: "Cao đẳng Công nghệ Hóa dược",
    description: "Ngành học giao thoa giữa hóa học hữu cơ cao phân tử và dược học lâm sàng. Học viên được trang bị kiến thức về tổng hợp nhân tạo các hoạt chất làm thuốc, chiết tách tinh chất thảo mộc quý hiếm, và sản xuất các chế phẩm hóa dược liệu quy mô công nghệ.",
    duration: "3 năm",
    quota: 100,
    admissionMethods: ["Xét học bạ môn Hóa học khóa học 12", "Xét điểm thi tốt nghiệp THPT"],
    subjects: ["A00 (Toán, Lý, Hóa)", "B00 (Toán, Hóa, Sinh)", "D07 (Toán, Hóa, Anh)"],
    cutoffScores: {
      year2023: "15.0 (Tốt nghiệp) / 16.5 (Học bạ)",
      year2024: "15.0 (Tốt nghiệp) / 16.8 (Học bạ)",
      year2025: "15.0 (Tốt nghiệp) / 17.0 (Học bạ)"
    },
    tuitionFee: "1.350.000 VNĐ / tháng",
    careerOpportunities: [
      "Kỹ thuật viên tại các viện nghiên cứu phát triển hóa chất làm thuốc",
      "Giám sát viên quy trình phản ứng hóa thực phẩm, dược mỹ phẩm",
      "Đại diện thương mại cung ứng phân phối nguyên liệu hóa dược"
    ],
    keyStats: {
      employmentRate: 94,
      practicalPercentage: 65,
      partnerEnterprises: 28
    }
  },
  {
    code: "6720204",
    name: "Cao đẳng Kiểm nghiệm thuốc",
    description: "Nhắm tới việc đảm bảo an toàn tuyệt đối cho người dùng trước khi cấp phép lưu hành dược chất. Sinh viên được rèn luyện thực hành chuyên nghiệp trên các trang thiết bị phân tích hiện đại như máy sắc ký lỏng hiệu năng cao HPLC, đo phổ hấp thụ UV-VIS để đánh giá chất lượng thuốc.",
    duration: "3 năm",
    quota: 80,
    admissionMethods: ["Xét kết quả thi THPT", "Xét điểm trung bình học tập 5 học kỳ đầu THPT"],
    subjects: ["A00 (Toán, Lý, Hóa)", "B00 (Toán, Hóa, Sinh)", "D07 (Toán, Hóa, Anh)"],
    cutoffScores: {
      year2023: "15.0 (Tốt nghiệp) / 17.0 (Học bạ)",
      year2024: "15.2 (Tốt nghiệp) / 17.2 (Học bạ)",
      year2025: "15.5 (Tốt nghiệp) / 17.5 (Học bạ)"
    },
    tuitionFee: "1.450.000 VNĐ / tháng",
    careerOpportunities: [
      "Kiểm nghiệm viên tại Trung tâm Kiểm nghiệm dược phẩm - mỹ phẩm quốc gia",
      "Kỹ thuật viên phòng QA/QC của tập đoàn dược phẩm",
      "Chuyên viên thẩm định sản phẩm nhập khẩu tại hải quan cửa ngõ"
    ],
    keyStats: {
      employmentRate: 96,
      practicalPercentage: 85,
      partnerEnterprises: 32
    }
  },
  {
    code: "6810404",
    name: "Cao đẳng Dịch vụ Thẩm mỹ & Chăm sóc sắc đẹp",
    description: "Đào tạo bài bản khoa học kết hợp giữa kiến thức y sinh học da liễu với công nghệ chăm sóc sắc đẹp, quản trị kinh doanh dịch vụ làm đẹp thẩm mỹ. Kỹ năng thực hành chuyên sâu về da, móng, trang điểm và sử dụng các máy móc spa công nghệ cao an toàn khoa học.",
    duration: "3 năm",
    quota: 100,
    admissionMethods: ["Xét tuyển học bạ học sinh tốt nghiệp THPT", "Xét kết quả THPT quốc gia"],
    subjects: ["D01 (Toán, Văn, Anh)", "C00 (Văn, Sử, Địa)", "B00 (Toán, Hóa, Sinh)", "C04 (Toán, Văn, Địa)"],
    cutoffScores: {
      year2023: "14.5 (Tốt nghiệp) / 15.5 (Học bạ)",
      year2024: "14.5 (Tốt nghiệp) / 16.0 (Học bạ)",
      year2025: "14.5 (Tốt nghiệp) / 16.5 (Học bạ)"
    },
    tuitionFee: "1.500.000 VNĐ / tháng",
    careerOpportunities: [
      "Chuyên viên chăm sóc da, tư vấn trị liệu thẩm mỹ y khoa tại Thẩm mỹ viện lớn",
      "Giám đốc hoặc quản lý vận hành cơ sở Spa, Beauty Salon",
      "Kỹ thuật viên trang điểm, phun thêu chuyên nghiệp tự mở thương hiệu riêng",
      "Trưởng đại diện đào tạo kỹ thuật mỹ phẩm thẩm mỹ quốc tế"
    ],
    keyStats: {
      employmentRate: 99,
      practicalPercentage: 90,
      partnerEnterprises: 50
    }
  },
  {
    code: "6720205",
    name: "Cao đẳng Dược liệu & Hợp chất tự nhiên",
    description: "Trọng tâm bảo tồn, nuôi trồng thực vật dược, nghiên cứu chiết xuất các hợp chất hữu cơ tinh túy từ tự nhiên phục vụ sản xuất thực phẩm bảo vệ sức khỏe (BVSK), trà dược, thuốc nam gia truyền cải tiến. Định hướng phát triển y dược học cổ truyền Việt Nam kết hợp nghiên cứu khoa học hiện đại.",
    duration: "3 năm",
    quota: 80,
    admissionMethods: ["Xét điểm học bạ cả năm lớp 12", "Xét điểm thi THPT quốc gia"],
    subjects: ["B00 (Toán, Hóa, Sinh)", "C08 (Văn, Hóa, Sinh)", "A00 (Toán, Lý, Hóa)"],
    cutoffScores: {
      year2023: "15.0 (Tốt nghiệp) / 16.0 (Học bạ)",
      year2024: "15.0 (Tốt nghiệp) / 16.3 (Học bạ)",
      year2025: "15.0 (Tốt nghiệp) / 16.5 (Học bạ)"
    },
    tuitionFee: "1.200.000 VNĐ / tháng",
    careerOpportunities: [
      "Chuyên viên kỹ thuật nghiên cứu sinh trưởng phát triển vùng trồng dược liệu sạch GACP-WHO",
      "Kỹ sư chiết tách tinh dầu, hợp chất hóa học từ mộc thục",
      "Dược sĩ bào chế viên tại công ty đông nam dược, cao dược liệu thảo mộc"
    ],
    keyStats: {
      employmentRate: 93,
      practicalPercentage: 70,
      partnerEnterprises: 25
    }
  },
  {
    code: "L6720201",
    name: "Cao đẳng Dược (Hệ Liên Thông)",
    description: "Dành riêng cho các đối tượng đã sở hữu bằng tốt nghiệp Trung cấp Dược hoặc nhóm ngành sức khỏe liên quan. Rút ngắn thời gian bù đắp các môn chuyên sâu và cập nhật kiến thức luật dược, kinh tế quản trị dược để đạt chứng chỉ hành nghề dược sĩ chất lượng cao.",
    duration: "1.5 - 2 năm",
    quota: 150,
    admissionMethods: ["Xét bảng điểm Trung cấp", "Tổ chức kiểm tra năng lực đầu vào nội bộ trường"],
    subjects: ["Đánh giá năng lực nghiệp vụ chuyên môn Dược"],
    cutoffScores: {
      year2023: "Xét duyệt hồ sơ & Đạt bài thi đánh giá 5.0/10",
      year2024: "Xét duyệt hồ sơ & Đạt bài thi đánh giá 5.0/10",
      year2025: "Xét tuyển thẳng học lực khá trở lên hoặc Đạt bài kiểm tra"
    },
    tuitionFee: "1.450.000 VNĐ / tháng",
    careerOpportunities: [
      "Mở rộng quyền mở hiệu thuốc tây riêng có giấy phép hành nghề theo luật dược",
      "Chuẩn hóa chức danh công chức tư viên y tế của cơ quan bệnh viện nhà nước",
      "Quản lý quản trị kinh doanh hiệu quả cụm chuỗi tích điểm nhà thuốc"
    ],
    keyStats: {
      employmentRate: 100,
      practicalPercentage: 60,
      partnerEnterprises: 55
    }
  },
  {
    code: "5720201",
    name: "Trung cấp Dược",
    description: "Hệ đào tạo tinh gọn mở rộng cho cả học sinh tốt nghiệp THCS (học song song Văn hóa) lẫn THPT. Thời gian thực hành tăng cường tại quầy thuốc mẫu để rèn luyện kỹ năng đọc tên thuốc, phân loại thuốc biệt dược và kê đơn/bán thuốc chuẩn mực.",
    duration: "1.5 - 2 năm",
    quota: 100,
    admissionMethods: ["Xét học bạ THPT hoặc THCS tốt nghiệp"],
    subjects: ["Xét điểm học bạ trung bình Văn, Toán"],
    cutoffScores: {
      year2023: "Tốt nghiệp THCS hoặc THPT",
      year2024: "Tốt nghiệp THCS hoặc THPT",
      year2025: "Tốt nghiệp THCS hoặc THPT"
    },
    tuitionFee: "1.100.000 VNĐ / tháng",
    careerOpportunities: [
      "Nhân viên bán dược phẩm tại các cửa hàng phân phối thuốc tư nhân",
      "Trợ tá bào chế chuẩn bị nguyên phụ liệu tại phân xưởng sản xuất nhỏ nhặt",
      "Tiếp tục học liên thông trực tiếp lên Cao đẳng Dược"
    ],
    keyStats: {
      employmentRate: 92,
      practicalPercentage: 80,
      partnerEnterprises: 30
    }
  },
  {
    code: "V6720201",
    name: "Cao đẳng Dược (Văn bằng 2)",
    description: "Chương trình được thiết kế linh hoạt ngoài giờ hành chính (thường dạy cuối tuần) cho những người đã tốt nghiệp tối thiểu một văn bằng Cao đẳng trở lên thuộc các nhóm ngành bất kỳ muốn chuyển nghề hoặc tự trang bị thêm tấm bằng Dược mở hiệu thuốc kinh doanh.",
    duration: "2 năm",
    quota: 120,
    admissionMethods: ["Xét hồ sơ tuyển thẳng theo bằng cấp thứ nhất"],
    subjects: ["Xét tuyển hồ sơ văn bằng 1 (miễn thi tuyển hoàn toàn)"],
    cutoffScores: {
      year2023: "Tốt nghiệp Cao đẳng/Đại học ngành bất kỳ",
      year2024: "Tốt nghiệp Cao đẳng/Đại học ngành bất kỳ",
      year2025: "Tốt nghiệp Cao đẳng/Đại học ngành bất kỳ"
    },
    tuitionFee: "1.500.000 VNĐ / tháng",
    careerOpportunities: [
      "Dược sĩ phụ trách chuyên môn kỹ thuật hoặc pháp lý của Đại lý thuốc tư nhân",
      "Mở rộng định hướng nghề nghiệp, kết hợp quản trị kinh doanh và kỹ nghệ hóa dược phẩm",
      "Tự làm đại lý bán lẻ sỉ thuốc lá đông tây dược y học"
    ],
    keyStats: {
      employmentRate: 99,
      practicalPercentage: 65,
      partnerEnterprises: 60
    }
  }
];

export const COLLEGE_GENERAL_INFO = {
  name: "Trường Cao đẳng Dược Trung ương Hải Dương",
  shortName: "HCCP",
  address: "Số 324 Nguyễn Lương Bằng, Phường Thanh Bình, Thành phố Hải Dương, Tỉnh Hải Dương",
  phone: "0220.3890.944 - Hotline phòng tuyển sinh: 0961.324.324",
  email: "tuyensinh.hccp@gmail.com",
  website: "http://hccp.edu.vn - http://tuyensinh.hccp.edu.vn",
  establishedYear: 1965,
  description: "Trường Cao đẳng Dược Trung ương Hải Dương là trường công lập hàng đầu của Bộ Y tế, có bề dày hơn 60 năm xây dựng và phát triển chuyên đào tạo và nghiên cứu kỹ thuật ngành Dược hàng đầu tại khu vực phía Bắc và Việt Nam.",
  achievements: [
    "Huân chương Độc lập hạng Ba (2015)",
    "Huân chương Lao động hạng Nhì, hạng Nhất",
    "Trường đạt kiểm định chất lượng đào tạo giáo dục nghề nghiệp cấp Quốc gia với tỷ lệ điểm tuyệt đối",
    "Gương mặt sáng giá trong các kỳ thi kỹ năng nghề Dược quốc tế và ASEAN"
  ]
};
