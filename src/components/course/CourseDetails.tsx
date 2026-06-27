import { useState, useRef } from 'react';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  Maximize,
  Settings,
  ChevronDown,
  CheckCircle2,
  Circle,
  FileText,
  Lightbulb,
  MessageSquare,
  PenLine,
  ArrowLeft,
  Zap,
} from 'lucide-react';
import { Button, Card, Badge, LinearProgress } from '../ui';
import { Link } from 'react-router-dom';

const mockCourse = {
  id: 1,
  title: 'Quantum Physics Fundamentals',
  description: 'Master the fundamental concepts of quantum mechanics, from wave-particle duality to quantum tunneling and beyond.',
  instructor: 'Dr. Sarah Chen',
  rating: 4.9,
  students: 12500,
  totalDuration: '4h 30m',
  totalLectures: 24,
  progress: 67,
  thumbnail: 'https://images.pexels.com/photos/8438980/pexels-photo-8438980.jpeg?auto=compress&cs=tinysrgb&w=800',
  sections: [
    {
      id: 1,
      title: 'Introduction to Quantum Mechanics',
      lectures: [
        { id: 1, title: 'What is Quantum Physics?', duration: '12:30', completed: true },
        { id: 2, title: 'Historical Context', duration: '15:45', completed: true },
        { id: 3, title: 'The Quantum Revolution', duration: '18:20', completed: true },
        { id: 4, title: 'Key Concepts Overview', duration: '14:15', completed: true },
      ],
    },
    {
      id: 2,
      title: 'Wave-Particle Duality',
      lectures: [
        { id: 5, title: 'Understanding Wave-Particle Duality', duration: '20:00', completed: true },
        { id: 6, title: 'Double-Slit Experiment', duration: '25:30', completed: true },
        { id: 7, title: 'Quantum Superposition', duration: '18:45', completed: true },
        { id: 8, title: 'Quantum Tunneling Explained', duration: '22:15', completed: false },
      ],
    },
    {
      id: 3,
      title: 'Quantum States and Operators',
      lectures: [
        { id: 9, title: 'Quantum States Introduction', duration: '16:30', completed: false },
        { id: 10, title: 'Operators and Observables', duration: '19:45', completed: false },
        { id: 11, title: 'Bra-Ket Notation', duration: '21:00', completed: false },
        { id: 12, title: 'Measurement Theory', duration: '24:15', completed: false },
      ],
    },
    {
      id: 4,
      title: 'Applications and Experiments',
      lectures: [
        { id: 13, title: 'Quantum Computing Basics', duration: '28:00', completed: false },
        { id: 14, title: 'Quantum Cryptography', duration: '22:30', completed: false },
        { id: 15, title: 'Real-World Applications', duration: '20:15', completed: false },
      ],
    },
  ],
  currentLecture: 8,
  aiSummary: 'This lecture explores quantum tunneling, a phenomenon where particles can pass through potential barriers that would be insurmountable in classical physics. Key concepts include barrier penetration, transmission coefficients, and applications in nuclear fusion and scanning tunneling microscopy.',
  keyTerms: [
    { term: 'Quantum Tunneling', definition: 'A quantum mechanical phenomenon where a particle tunnels through a barrier that it classically could not surmount.' },
    { term: 'Barrier Penetration', definition: 'The probability of a particle passing through a potential barrier, dependent on the barrier height and width.' },
    { term: 'Wave Function Decay', definition: 'The exponential decrease of wave function amplitude inside a potential barrier.' },
  ],
};

type Tab = 'overview' | 'notes' | 'qa' | 'transcript';

export default function CourseDetails() {
  const [currentLectureId, setCurrentLectureId] = useState(mockCourse.currentLecture);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime] = useState(0);
  const [duration] = useState(720);
  const [isMuted, setIsMuted] = useState(false);
  const [activeTab, setActiveTab] = useState<Tab>('overview');
  const [expandedSections, setExpandedSections] = useState<number[]>([1, 2]);
  const [userNotes, setUserNotes] = useState('');
  const videoRef = useRef<HTMLVideoElement>(null!);

  const currentLecture = mockCourse.sections
    .flatMap(s => s.lectures)
    .find(l => l.id === currentLectureId);

  const currentSection = mockCourse.sections.find(s =>
    s.lectures.some(l => l.id === currentLectureId)
  );

  const toggleSection = (sectionId: number) => {
    setExpandedSections(prev =>
      prev.includes(sectionId)
        ? prev.filter(id => id !== sectionId)
        : [...prev, sectionId]
    );
  };

  const formatTime = (time: number): string => {
    const mins = Math.floor(time / 60);
    const secs = Math.floor(time % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const percent = (e.clientX - rect.left) / rect.width;
    if (videoRef.current) {
      videoRef.current.currentTime = percent * duration;
    }
  };

  const completedLectures = mockCourse.sections.flatMap(s => s.lectures).filter(l => l.completed).length;
  const overallProgress = (completedLectures / mockCourse.totalLectures) * 100;

  return (
    <div className="min-h-screen bg-[#FAFAFC]">
      {/* Top Bar */}
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-xl border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link to = "/dashboard" data-nav="dashboard">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="w-4 h-4" />
                Back to Dashboard
              </Button>
            </Link>
            <div className="hidden sm:block h-6 w-px bg-gray-200" />
            <div className="hidden sm:block">
              <h1 className="font-semibold text-gray-900 truncate max-w-md">{mockCourse.title}</h1>
              <p className="text-sm text-gray-500">
                Lecture {currentLecture?.title.split('.')[0]}: {currentSection?.title}
              </p>
            </div>
          </div>
          <Link to = "/landing" data-nav="landing" className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-secondary-500 flex items-center justify-center">
              <Zap className="w-5 h-5 text-white" />
            </div>
          </Link>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="grid lg:grid-cols-4 gap-6">
          {/* Video Section & Content */}
          <div className="lg:col-span-3 space-y-6">
            {/* Video Player */}
            <Card className="!p-0 overflow-hidden">
              <div className="relative aspect-video bg-black group">
                {/* Video Element (placeholder) */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-center text-white">
                    <Play className="w-16 h-16 opacity-20 mx-auto mb-4" />
                    <p className="text-sm opacity-50">AI-Generated Video Content</p>
                  </div>
                </div>

                {/* Play Button Overlay */}
                <div
                  className={`absolute inset-0 flex items-center justify-center bg-black/30 transition-opacity ${isPlaying ? 'opacity-0 hover:opacity-100' : 'opacity-100'}`}
                  onClick={() => {
                    setIsPlaying(!isPlaying);
                  }}
                >
                  <div className="w-20 h-20 rounded-full bg-white/90 flex items-center justify-center cursor-pointer hover:scale-110 transition-transform shadow-lg">
                    {isPlaying ? (
                      <Pause className="w-8 h-8 text-primary-600" />
                    ) : (
                      <Play className="w-8 h-8 text-primary-600 ml-1" />
                    )}
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-4">
                  <div className="flex items-center gap-2 text-white text-sm mb-3">
                    <span>{formatTime(currentTime)}</span>
                    <div onClick={handleSeek} className="flex-1 h-1 bg-white/30 rounded-full cursor-pointer hover:h-2 transition-all">
                      <div className="h-full bg-white rounded-full relative group/bar" style={{ width: `${(currentTime / duration) * 100}%` }}>
                        <div className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 bg-white rounded-full opacity-0 group-hover/bar:opacity-100 transition-opacity shadow-lg" />
                      </div>
                    </div>
                    <span>{formatTime(duration || 720)}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <button onClick={() => setIsPlaying(!isPlaying)} className="p-1 hover:bg-white/20 rounded transition-colors">
                        {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
                      </button>
                      <button className="p-1 hover:bg-white/20 rounded transition-colors">
                        <SkipBack className="w-4 h-4" />
                      </button>
                      <button className="p-1 hover:bg-white/20 rounded transition-colors">
                        <SkipForward className="w-4 h-4" />
                      </button>
                      <button onClick={() => setIsMuted(!isMuted)} className="p-1 hover:bg-white/20 rounded transition-colors">
                        {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                      </button>
                    </div>
                    <div className="flex items-center gap-2">
                      <button className="p-1 hover:bg-white/20 rounded transition-colors text-sm">
                        1x
                      </button>
                      <button className="p-1 hover:bg-white/20 rounded transition-colors">
                        <Settings className="w-4 h-4" />
                      </button>
                      <button className="p-1 hover:bg-white/20 rounded transition-colors">
                        <Maximize className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </Card>

            {/* Tabs */}
            <Card className="!p-0">
              <div className="border-b border-gray-100">
                <div className="flex">
                  {[
                    { id: 'overview', label: 'Overview', icon: Lightbulb },
                    { id: 'notes', label: 'My Notes', icon: PenLine },
                    { id: 'qa', label: 'Q&A', icon: MessageSquare },
                    { id: 'transcript', label: 'Transcript', icon: FileText },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id as Tab)}
                      className={`flex items-center gap-2 px-6 py-4 font-medium transition-colors ${
                        activeTab === tab.id
                          ? 'text-primary-600 border-b-2 border-primary-500'
                          : 'text-gray-500 hover:text-gray-700'
                      }`}
                    >
                      <tab.icon className="w-4 h-4" />
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="p-6">
                {activeTab === 'overview' && (
                  <div className="space-y-6">
                    <div>
                      <h3 className="text-xl font-bold text-gray-900 mb-2">
                        {currentLecture?.title}
                      </h3>
                      <p className="text-gray-600 leading-relaxed">{mockCourse.aiSummary}</p>
                    </div>
                    <div className="bg-primary-50 rounded-2xl p-4 border border-primary-100">
                      <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                        <Lightbulb className="w-4 h-4 text-primary-500" />
                        Key Terms
                      </h4>
                      <div className="space-y-3">
                        {mockCourse.keyTerms.map((term, i) => (
                          <div key={i} className="text-sm">
                            <span className="font-semibold text-gray-900">{term.term}</span>
                            <span className="text-gray-600">: {term.definition}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
                {activeTab === 'notes' && (
                  <div className="space-y-4">
                    <p className="text-sm text-gray-500">
                      Take notes while watching. Notes are private and synced across devices.
                    </p>
                    <textarea
                      value={userNotes}
                      onChange={(e) => setUserNotes(e.target.value)}
                      placeholder="Start taking notes..."
                      className="input-field h-48 resize-none"
                    />
                    <div className="flex justify-end">
                      <Button size="sm">Save Notes</Button>
                    </div>
                  </div>
                )}
                {activeTab === 'qa' && (
                  <div className="text-center py-12">
                    <MessageSquare className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-500">No questions yet. Be the first to ask!</p>
                  </div>
                )}
                {activeTab === 'transcript' && (
                  <div className="space-y-3 text-gray-600 text-sm leading-relaxed">
                    <p><span className="text-gray-400">0:00</span> Welcome to this lecture on quantum tunneling, one of the most fascinating phenomena in quantum mechanics.</p>
                    <p><span className="text-gray-400">0:25</span> In classical physics, a particle cannot pass through a barrier if its energy is less than the barrier height. However, in quantum mechanics, things are very different.</p>
                    <p><span className="text-gray-400">0:52</span> Due to the wave-like nature of particles, there is a non-zero probability of finding the particle on the other side of the barrier.</p>
                  </div>
                )}
              </div>
            </Card>

            {/* Quiz CTA */}
            <Card className="bg-gradient-to-br from-primary-500 to-secondary-500 !text-white">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-lg mb-1">Ready to test your knowledge?</h3>
                  <p className="text-white/80">Take the quiz for this section to reinforce your learning.</p>
                </div>
                <Button variant="secondary">Start Quiz</Button>
              </div>
            </Card>
          </div>

          {/* Sidebar - Course Outline */}
          <div className="lg:col-span-1">
            <Card className="!p-0 sticky top-24">
              <div className="p-4 border-b border-gray-100">
                <h3 className="font-bold text-gray-900">Course Content</h3>
                <p className="text-sm text-gray-500">
                  {completedLectures} of {mockCourse.totalLectures} completed
                </p>
                <LinearProgress value={overallProgress} className="mt-2" />
              </div>
              <div className="max-h-[calc(100vh-280px)] overflow-y-auto">
                {mockCourse.sections.map((section) => (
                  <div key={section.id} className="border-b border-gray-100 last:border-0">
                    <button
                      onClick={() => toggleSection(section.id)}
                      className="w-full p-4 flex items-center justify-between hover:bg-gray-50 transition-colors"
                    >
                      <div className="text-left">
                        <p className="font-semibold text-gray-900 text-sm">{section.title}</p>
                        <p className="text-xs text-gray-500">{section.lectures.length} lectures</p>
                      </div>
                      <ChevronDown
                        className={`w-4 h-4 text-gray-400 transition-transform ${
                          expandedSections.includes(section.id) ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {expandedSections.includes(section.id) && (
                      <div className="px-4 pb-4 space-y-1">
                        {section.lectures.map((lecture) => (
                          <button
                            key={lecture.id}
                            onClick={() => setCurrentLectureId(lecture.id)}
                            className={`w-full flex items-center gap-3 p-2 rounded-xl text-left transition-colors ${
                              currentLectureId === lecture.id
                                ? 'bg-primary-50 text-primary-600'
                                : 'hover:bg-gray-50'
                            }`}
                          >
                            <div className="flex-shrink-0">
                              {lecture.completed ? (
                                <CheckCircle2 className="w-5 h-5 text-primary-500" />
                              ) : (
                                <Circle className={`w-5 h-5 ${
                                  currentLectureId === lecture.id ? 'text-primary-300' : 'text-gray-200'
                                }`} />
                              )}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium truncate">{lecture.title}</p>
                              <div className="flex items-center gap-2 text-xs text-gray-500">
                                <span>{lecture.duration}</span>
                                {lecture.completed && <Badge variant="success" className="text-xs py-0">Completed</Badge>}
                              </div>
                            </div>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
