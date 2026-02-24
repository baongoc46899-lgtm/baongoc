export interface Subject {
  id: string;
  name: string;
  icon: string;
  description: string;
  questionsCount: number;
  color: string;
}

export interface Question {
  id: string;
  subjectId: string;
  content: string;
  type: 'multiple-choice' | 'true-false';
  options?: string[];
  correctAnswer: string;
  explanation: string;
  difficulty: 'easy' | 'medium' | 'hard';
}

export interface Session {
  id: string;
  subjectId: string;
  score: number;
  totalQuestions: number;
  correctAnswers: number;
  timeSpent: number; // in seconds
  date: string;
}

export interface Progress {
  totalAttempts: number;
  averageScore: number;
  streakDays: number;
  weakTopics: string[];
  completedCourses: string[];
}

export interface AppSettings {
  theme: 'light' | 'dark';
  soundEnabled: boolean;
  autoSave: boolean;
  apiKey: string;
  selectedModelIndex: number;
}

export interface Resource {
  id: string;
  title: string;
  type: 'image' | 'audio' | 'video' | 'template';
  url: string;
  license: string;
  description: string;
}

export interface AppData {
  subjects: Subject[];
  questions: Question[];
  sessions: Session[];
  progress: Progress;
  settings: AppSettings;
  resources: Resource[];
}

export const INITIAL_DATA: AppData = {
  subjects: [
    { id: 'ai-basics', name: 'Nhập môn AI', icon: 'Cpu', description: 'Hiểu về cách AI hoạt động và các công cụ phổ biến.', questionsCount: 10, color: 'bg-blue-500' },
    { id: 'digital-ethics', name: 'Đạo đức số', icon: 'ShieldCheck', description: 'Học cách ứng xử văn minh và trách nhiệm trên mạng.', questionsCount: 15, color: 'bg-emerald-500' },
    { id: 'copyright', name: 'Bản quyền & SHTT', icon: 'Copyright', description: 'Luật bản quyền trong kỷ nguyên số.', questionsCount: 12, color: 'bg-amber-500' },
    { id: 'content-creation', name: 'Sáng tạo nội dung', icon: 'PenTool', description: 'Kỹ thuật tạo video, hình ảnh bằng AI.', questionsCount: 20, color: 'bg-purple-500' },
  ],
  questions: [
    {
      id: 'q1',
      subjectId: 'digital-ethics',
      content: 'Khi sử dụng nội dung do AI tạo ra, bạn có cần ghi chú đó là sản phẩm của AI không?',
      type: 'multiple-choice',
      options: ['Có, để đảm bảo tính minh bạch', 'Không cần thiết', 'Chỉ khi dùng cho mục đích thương mại', 'Tùy vào công cụ AI đó là gì'],
      correctAnswer: 'Có, để đảm bảo tính minh bạch',
      explanation: 'Minh bạch là một nguyên tắc quan trọng trong đạo đức AI. Người xem có quyền biết nội dung họ đang tiếp cận được tạo ra như thế nào.',
      difficulty: 'easy'
    },
    {
      id: 'q2',
      subjectId: 'copyright',
      content: 'Giấy phép Creative Commons (CC) cho phép bạn làm gì?',
      type: 'multiple-choice',
      options: ['Sử dụng tác phẩm mà không cần xin phép nếu tuân thủ điều kiện đi kèm', 'Sử dụng tác phẩm bất kỳ lúc nào mà không cần ghi nguồn', 'Bán lại tác phẩm đó cho người khác', 'Thay đổi tên tác giả thành tên mình'],
      correctAnswer: 'Sử dụng tác phẩm mà không cần xin phép nếu tuân thủ điều kiện đi kèm',
      explanation: 'CC là hệ thống giấy phép giúp tác giả chia sẻ tác phẩm của mình một cách hợp pháp với các điều kiện cụ thể (như ghi nguồn, không thương mại...).',
      difficulty: 'medium'
    }
  ],
  sessions: [],
  progress: {
    totalAttempts: 0,
    averageScore: 0,
    streakDays: 0,
    weakTopics: [],
    completedCourses: []
  },
  settings: {
    theme: 'light',
    soundEnabled: true,
    autoSave: true,
    apiKey: '',
    selectedModelIndex: 0
  },
  resources: [
    { id: 'r1', title: 'Kho ảnh Unsplash', type: 'image', url: 'https://unsplash.com', license: 'Unsplash License (Free)', description: 'Ảnh chất lượng cao miễn phí sử dụng.' },
    { id: 'r2', title: 'Âm nhạc Pixabay', type: 'audio', url: 'https://pixabay.com/music', license: 'Pixabay License', description: 'Nhạc nền không bản quyền cho video.' },
    { id: 'r3', title: 'Canva Education', type: 'template', url: 'https://canva.com', license: 'Freemium', description: 'Công cụ thiết kế kéo thả dễ dàng.' }
  ]
};
