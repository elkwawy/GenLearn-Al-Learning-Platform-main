import { useState } from 'react';
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize,
  Settings,
  ChevronDown,
  CheckCircle2,
  Circle,
  FileText,
  BookOpen,
  Award,
  PenLine,
  ArrowLeft,
  Clock,
  ChevronRight,
  Film,
  Sparkles,
  MessageCircle,
} from 'lucide-react';
import { Button, Badge, Card, LinearProgress } from '../ui';

// Mock course data
const mockCourseData = {
  id: '1',
  title: 'Quantum Physics Fundamentals',
  sections: [
    {
      id: 's1',
      title: 'Introduction to Quantum Mechanics',
      lectures: [
        { id: 'l1', title: 'What is Quantum Physics?', duration: 750, completed: true },
        { id: 'l2', title: 'Historical Context', duration: 945, completed: true },
        { id: 'l3', title: 'The Quantum Revolution', duration: 1100, completed: true },
        { id: 'l4', title: 'Key Concepts Overview', duration: 855, completed: true },
      ],
      quiz: { id: 'sq1', title: 'Section 1 Quiz', passed: true },
    },
    {
      id: 's2',
      title: 'Wave-Particle Duality',
      lectures: [
        { id: 'l5', title: 'Understanding Wave-Particle Duality', duration: 1200, completed: true },
        { id: 'l6', title: 'Double-Slit Experiment', duration: 1530, completed: true },
        { id: 'l7', title: 'Quantum Superposition', duration: 1125, completed: true },
        { id: 'l8', title: 'Quantum Tunneling Explained', duration: 1335, completed: false, isCurrent: true },
      ],
      quiz: { id: 'sq2', title: 'Section 2 Quiz', passed: false },
    },
    {
      id: 's3',
      title: 'Quantum States and Operators',
      lectures: [
        { id: 'l9', title: 'Quantum States Introduction', duration: 990, completed: false },
        { id: 'l10', title: 'Operators and Observables', duration: 1175, completed: false },
        { id: 'l11', title: 'Bra-Ket Notation', duration: 1260, completed: false },
        { id: 'l12', title: 'Measurement Theory', duration: 1450, completed: false },
      ],
      quiz: { id: 'sq3', title: 'Section 3 Quiz', passed: false, locked: true },
    },
    {
      id: 's4',
      title: 'Applications and Experiments',
      lectures: [
        { id: 'l13', title: 'Quantum Computing Basics', duration: 1680, completed: false },
        { id: 'l14', title: 'Quantum Cryptography', duration: 1350, completed: false },
        { id: 'l15', title: 'Real-World Applications', duration: 1215, completed: false },
      ],
      quiz: { id: 'sq4', title: 'Section 4 Quiz', passed: false, locked: true },
    },
  ],
  final_quiz: { id: 'fq1', title: 'Final Course Quiz', passed: false, locked: true },
};

// Lecture quiz data
const lectureQuiz = {
  id: 'lq1',
  title: 'Lecture Quiz: Quantum Tunneling',
  questions: [
    {
      id: 'q1',
      question: 'What phenomenon allows particles to pass through barriers they classically could not surmount?',
      options: ['Quantum entanglement', 'Quantum tunneling', 'Wave collapse', 'Superposition'],
      correct: 1,
      explanation: 'Quantum tunneling is a quantum mechanical phenomenon where particles tunnel through a barrier.',
    },
    {
      id: 'q2',
      question: 'True or False: Quantum tunneling only occurs at absolute zero.',
      options: ['True', 'False'],
      correct: 1,
      explanation: 'Quantum tunneling can occur at any temperature. It is a fundamental quantum mechanical effect.',
    },
  ],
};

type ViewMode = 'video' | 'quiz';

export default function LecturePlayerPage() {
  const [currentLectureId, setCurrentLectureId] = useState('l8');
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime] = useState(0);
  const [activeTab, setActiveTab] = useState<'transcript' | 'notes' | 'materials'>('transcript');
  const [userNotes, setUserNotes] = useState('');
  const [expandedSections, setExpandedSections] = useState<string[]>(['s1', 's2']);
  const [viewMode, setViewMode] = useState<ViewMode>('video');

  // Quiz state
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [quizCompleted, setQuizCompleted] = useState(false);
  const [answers, setAnswers] = useState<{ questionId: string; selected: number; correct: boolean }[]>([]);

  // Find current lecture
  const getCurrentLecture = () => {
    for (const section of mockCourseData.sections) {
      const lecture = section.lectures.find(l => l.id === currentLectureId);
      if (lecture) return { lecture, section };
    }
    return null;
  };

  const current = getCurrentLecture();
  if (!current) return null;

  const { lecture: currentLecture, section: currentSection } = current;

  const totalLectures = mockCourseData.sections.reduce((acc, s) => acc + s.lectures.length, 0);
  const completedLectures = mockCourseData.sections.reduce(
    (acc, s) => acc + s.lectures.filter(l => l.completed).length,
    0
  );

  const toggleSection = (sectionId: string) => {
    setExpandedSections(prev =>
      prev.includes(sectionId)
        ? prev.filter(id => id !== sectionId)
        : [...prev, sectionId]
    );
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleQuizAnswer = () => {
    if (selectedAnswer === null) return;

    const isCorrect = selectedAnswer === lectureQuiz.questions[currentQuestionIndex].correct;
    setAnswers(prev => [...prev, {
      questionId: lectureQuiz.questions[currentQuestionIndex].id,
      selected: selectedAnswer,
      correct: isCorrect,
    }]);
    setShowFeedback(true);
  };

  const handleNextQuestion = () => {
    if (currentQuestionIndex < lectureQuiz.questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
      setSelectedAnswer(null);
      setShowFeedback(false);
    } else {
      setQuizCompleted(true);
    }
  };

  const quizScore = Math.round((answers.filter(a => a.correct).length / lectureQuiz.questions.length) * 100);
  const quizPassed = quizScore >= 70;

  return (
    <div className="min-h-screen bg-[#FAFAFC] flex">
      {/* Sidebar */}
      <aside className="w-80 bg-white border-r border-gray-100 flex flex-col h-screen sticky top-0">
        {/* Header */}
        <div className="p-4 border-b border-gray-100">
          <a href="#!/course" data-nav="course" className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4">
            <ArrowLeft className="w-4 h-4" />
            Back to Course
          </a>
          <h2 className="font-bold text-gray-900 line-clamp-2">{mockCourseData.title}</h2>
          <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
            <span>{completedLectures}/{totalLectures} completed</span>
          </div>
          <LinearProgress value={Math.round((completedLectures / totalLectures) * 100)} className="mt-2" />
        </div>

        {/* Course Structure */}
        <div className="flex-1 overflow-y-auto">
          {mockCourseData.sections.map((section, sIndex) => {
            const sectionCompletedLectures = section.lectures.filter(l => l.completed).length;
            const isExpanded = expandedSections.includes(section.id);

            return (
              <div key={section.id} className="border-b border-gray-50">
                <button
                  onClick={() => toggleSection(section.id)}
                  className="w-full p-4 text-left hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium text-gray-500">Section {sIndex + 1}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-gray-400 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
                    />
                  </div>
                  <h3 className="font-semibold text-gray-900">{section.title}</h3>
                  <div className="flex items-center gap-2 mt-2 text-xs text-gray-500">
                    <span>{sectionCompletedLectures}/{section.lectures.length} lectures</span>
                  </div>
                </button>

                {isExpanded && (
                  <div className="pb-4 px-4">
                    {section.lectures.map((lecture) => {
                      const isCurrent = lecture.id === currentLectureId;
                      return (
                        <button
                          key={lecture.id}
                          onClick={() => {
                            setCurrentLectureId(lecture.id);
                            setViewMode('video');
                          }}
                          className={`w-full flex items-center gap-3 p-2 rounded-xl text-left transition-colors ${
                            isCurrent
                              ? 'bg-primary-50 text-primary-600'
                              : 'hover:bg-gray-50 text-gray-700'
                          }`}
                        >
                          <div className="flex-shrink-0">
                            {lecture.completed ? (
                              <CheckCircle2 className="w-5 h-5 text-green-500" />
                            ) : (
                              <Circle className={`w-5 h-5 ${isCurrent ? 'text-primary-300' : 'text-gray-200'}`} />
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium truncate">{lecture.title}</p>
                            <p className="text-xs text-gray-500">{formatDuration(lecture.duration)}</p>
                          </div>
                          <Film className={`w-4 h-4 ${isCurrent ? 'text-primary-400' : 'text-gray-300'}`} />
                        </button>
                      );
                    })}

                    {/* Section Quiz */}
                    {section.quiz && !section.quiz.locked && (
                      <button
                        onClick={() => {
                          // Navigate to quiz
                        }}
                        className="w-full flex items-center gap-3 p-2 rounded-xl text-left hover:bg-amber-50 transition-colors mt-2"
                      >
                        <div className="flex-shrink-0">
                          {section.quiz.passed ? (
                            <CheckCircle2 className="w-5 h-5 text-green-500" />
                          ) : (
                            <Award className="w-5 h-5 text-amber-500" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-900">{section.quiz.title}</p>
                        </div>
                        {section.quiz.passed && <Badge variant="success" className="text-xs">Passed</Badge>}
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col">
        {/* Video Player Area */}
        <div className="relative bg-black aspect-video max-h-[60vh]">
          {viewMode === 'video' ? (
            <>
              {/* Video placeholder */}
              <div className="absolute inset-0 flex items-center justify-center text-white">
                <div className="text-center">
                  <Play className="w-20 h-20 opacity-20 mx-auto mb-4" />
                  <p className="text-sm opacity-50">AI-Generated Video</p>
                </div>
              </div>

              {/* Play overlay */}
              <div
                className={`absolute inset-0 flex items-center justify-center cursor-pointer ${isPlaying ? 'opacity-0 hover:opacity-100' : 'opacity-100'}`}
                onClick={() => setIsPlaying(!isPlaying)}
              >
                <div className="w-20 h-20 rounded-full bg-white/90 flex items-center justify-center shadow-lg hover:scale-110 transition-transform">
                  {isPlaying ? (
                    <Pause className="w-8 h-8 text-primary-600" />
                  ) : (
                    <Play className="w-8 h-8 text-primary-600 ml-1" />
                  )}
                </div>
              </div>

              {/* Video controls */}
              <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-4">
                <div className="flex items-center gap-2 text-white text-sm mb-3">
                  <span>{formatDuration(currentTime)}</span>
                  <div className="flex-1 h-1 bg-white/30 rounded-full cursor-pointer">
                    <div className="h-full w-1/3 bg-white rounded-full" />
                  </div>
                  <span>{formatDuration(currentLecture.duration)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <button onClick={() => setIsPlaying(!isPlaying)} className="p-1 hover:bg-white/20 rounded">
                      {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
                    </button>
                    <button onClick={() => setIsMuted(!isMuted)} className="p-1 hover:bg-white/20 rounded">
                      {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                    </button>
                  </div>
                  <div className="flex items-center gap-2">
                    <button className="px-2 py-1 text-xs hover:bg-white/20 rounded">1x</button>
                    <button className="p-1 hover:bg-white/20 rounded"><Settings className="w-4 h-4" /></button>
                    <button className="p-1 hover:bg-white/20 rounded"><Maximize className="w-4 h-4" /></button>
                  </div>
                </div>
              </div>
            </>
          ) : (
            /* Quiz Overlay */
            <div className="absolute inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-8">
              <Card className="max-w-2xl w-full max-h-[80vh] overflow-y-auto">
                {quizCompleted ? (
                  /* Quiz Results */
                  <div className="text-center p-6">
                    <div className={`w-24 h-24 rounded-full mx-auto mb-6 flex items-center justify-center ${
                      quizPassed ? 'bg-green-100' : 'bg-amber-100'
                    }`}>
                      {quizPassed ? (
                        <CheckCircle2 className="w-12 h-12 text-green-600" />
                      ) : (
                        <Award className="w-12 h-12 text-amber-600" />
                      )}
                    </div>
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">
                      {quizPassed ? 'Great Job!' : 'Keep Practicing!'}
                    </h2>
                    <p className="text-gray-600 mb-6">
                      You scored {quizScore}% ({answers.filter(a => a.correct).length}/{lectureQuiz.questions.length} correct)
                    </p>

                    {quizPassed && (
                      <div className="bg-primary-50 rounded-xl p-4 mb-6 flex items-center justify-center gap-2">
                        <Sparkles className="w-5 h-5 text-primary-500" />
                        <span className="font-medium text-primary-700">+10 XP Earned!</span>
                      </div>
                    )}

                    <div className="flex gap-3 justify-center">
                      <Button
                        variant="secondary"
                        onClick={() => {
                          setQuizCompleted(false);
                          setCurrentQuestionIndex(0);
                          setSelectedAnswer(null);
                          setShowFeedback(false);
                          setAnswers([]);
                        }}
                      >
                        Retry Quiz
                      </Button>
                      <Button onClick={() => setViewMode('video')}>
                        Continue Watching
                      </Button>
                    </div>
                  </div>
                ) : (
                  /* Quiz Questions */
                  <div className="p-6">
                    <div className="flex items-center justify-between mb-6">
                      <Badge variant="primary">Question {currentQuestionIndex + 1}/{lectureQuiz.questions.length}</Badge>
                      <Button variant="ghost" size="sm" onClick={() => setViewMode('video')}>
                        Back to Video
                      </Button>
                    </div>

                    <h3 className="text-lg font-semibold text-gray-900 mb-6">
                      {lectureQuiz.questions[currentQuestionIndex].question}
                    </h3>

                    <div className="space-y-3 mb-6">
                      {lectureQuiz.questions[currentQuestionIndex].options.map((option, index) => {
                        const isSelected = selectedAnswer === index;
                        const isCorrect = index === lectureQuiz.questions[currentQuestionIndex].correct;
                        const showResult = showFeedback;

                        let optionClass = 'border-gray-200 hover:border-primary-300';
                        if (showResult) {
                          if (isCorrect) optionClass = 'border-green-500 bg-green-50';
                          else if (isSelected) optionClass = 'border-red-500 bg-red-50';
                        } else if (isSelected) {
                          optionClass = 'border-primary-500 bg-primary-50';
                        }

                        return (
                          <button
                            key={index}
                            onClick={() => !showFeedback && setSelectedAnswer(index)}
                            disabled={showFeedback}
                            className={`w-full flex items-center gap-3 p-4 rounded-xl border-2 text-left transition-all ${optionClass}`}
                          >
                            <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm font-medium ${
                              showResult && isCorrect ? 'bg-green-500 text-white' :
                              showResult && isSelected && !isCorrect ? 'bg-red-500 text-white' :
                              isSelected ? 'bg-primary-500 text-white' : 'bg-gray-100 text-gray-600'
                            }`}>
                              {String.fromCharCode(65 + index)}
                            </div>
                            <span className="flex-1">{option}</span>
                            {showResult && isCorrect && <CheckCircle2 className="w-5 h-5 text-green-500" />}
                            {showResult && isSelected && !isCorrect && <Circle className="w-5 h-5 text-red-500" />}
                          </button>
                        );
                      })}
                    </div>

                    {showFeedback && (
                      <div className={`p-4 rounded-xl mb-6 ${
                        selectedAnswer === lectureQuiz.questions[currentQuestionIndex].correct
                          ? 'bg-green-50 border border-green-200'
                          : 'bg-amber-50 border border-amber-200'
                      }`}>
                        <p className="text-sm font-medium text-gray-900 mb-1">
                          {selectedAnswer === lectureQuiz.questions[currentQuestionIndex].correct ? 'Correct!' : 'Not quite'}
                        </p>
                        <p className="text-sm text-gray-600">
                          {lectureQuiz.questions[currentQuestionIndex].explanation}
                        </p>
                      </div>
                    )}

                    <div className="flex justify-end gap-3">
                      {showFeedback ? (
                        <Button onClick={handleNextQuestion}>
                          {currentQuestionIndex < lectureQuiz.questions.length - 1 ? 'Next Question' : 'See Results'}
                          <ChevronRight className="w-4 h-4" />
                        </Button>
                      ) : (
                        <Button onClick={handleQuizAnswer} disabled={selectedAnswer === null}>
                          Submit Answer
                        </Button>
                      )}
                    </div>
                  </div>
                )}
              </Card>
            </div>
          )}
        </div>

        {/* Lecture Info & Tabs */}
        <div className="flex-1 flex">
          {/* Main Panel */}
          <div className="flex-1 overflow-y-auto">
            {/* Lecture Header */}
            <div className="p-6 border-b border-gray-100">
              <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
                <span>{currentSection.title}</span>
                <ChevronRight className="w-4 h-4" />
                <span>Lecture</span>
              </div>
              <h1 className="text-2xl font-bold text-gray-900 mb-2">{currentLecture.title}</h1>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-4 text-sm text-gray-500">
                  <span className="flex items-center gap-1">
                    <Clock className="w-4 h-4" />
                    {formatDuration(currentLecture.duration)}
                  </span>
                  <Badge variant={currentLecture.completed ? 'success' : 'gray'}>
                    {currentLecture.completed ? 'Completed' : 'In Progress'}
                  </Badge>
                </div>
                {!currentLecture.completed && viewMode === 'video' && (
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      setViewMode('quiz');
                      setCurrentQuestionIndex(0);
                      setSelectedAnswer(null);
                      setShowFeedback(false);
                    }}
                  >
                    <Award className="w-4 h-4" />
                    Take Quiz
                  </Button>
                )}
              </div>
            </div>

            {/* Tabs */}
            <div className="border-b border-gray-100">
              <div className="flex">
                {[
                  { id: 'transcript', label: 'Transcript', icon: FileText },
                  { id: 'notes', label: 'My Notes', icon: PenLine },
                  { id: 'materials', label: 'Materials', icon: BookOpen },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as typeof activeTab)}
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

            {/* Tab Content */}
            <div className="p-6">
              {activeTab === 'transcript' && (
                <div className="prose max-w-none">
                  <p className="text-gray-600 leading-relaxed">
                    Welcome to this lecture on quantum tunneling. This phenomenon is one of the most fascinating
                    aspects of quantum mechanics, where particles can pass through barriers that would be
                    insurmountable in classical physics. The key insight is that particles have wave-like properties,
                    and these waves can "tunnel" through potential barriers...
                  </p>
                </div>
              )}
              {activeTab === 'notes' && (
                <div className="space-y-4">
                  <p className="text-sm text-gray-500">Take notes while watching. Notes are saved automatically.</p>
                  <textarea
                    value={userNotes}
                    onChange={(e) => setUserNotes(e.target.value)}
                    placeholder="Start taking notes..."
                    className="w-full h-64 p-4 rounded-xl border border-gray-200 focus:border-primary-300 focus:ring-2 focus:ring-primary-500/20 resize-none"
                  />
                  <div className="flex justify-end">
                    <Button size="sm">Save Notes</Button>
                  </div>
                </div>
              )}
              {activeTab === 'materials' && (
                <div className="text-center py-12">
                  <BookOpen className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500">No additional materials for this lecture.</p>
                </div>
              )}
            </div>
          </div>

          {/* Right Panel */}
          <aside className="w-80 border-l border-gray-100 p-6 bg-gray-50/50">
            <Card className="bg-gradient-to-br from-primary-500 to-secondary-500 !text-white mb-6">
              <h3 className="font-bold text-lg mb-2">Section Quiz</h3>
              <p className="text-sm text-white/80 mb-4">
                Test your understanding of {currentSection.title}
              </p>
              <a href="#!/quiz" data-nav="quiz">
                <Button variant="secondary" className="w-full">Start Quiz</Button>
              </a>
            </Card>

            {/* Completion Prompt */}
            {!currentLecture.completed && (
              <Card>
                <h4 className="font-semibold text-gray-900 mb-2">Complete This Lecture</h4>
                <p className="text-sm text-gray-600 mb-4">
                  Watch the video and pass the quiz to mark this lecture as complete.
                </p>
                <div className="flex items-center gap-2">
                  <Circle className="w-4 h-4 text-gray-300" />
                  <span className="text-sm text-gray-500">Watch video</span>
                </div>
                <div className="flex items-center gap-2 mt-2">
                  <Circle className="w-4 h-4 text-gray-300" />
                  <span className="text-sm text-gray-500">Pass quiz (70%+)</span>
                </div>
              </Card>
            )}
          </aside>
        </div>
      </main>

      {/* Chatbot FAB */}
      <button
        onClick={() => {
          // Toggle chatbot
        }}
        className="fixed bottom-6 right-6 w-14 h-14 rounded-full bg-gradient-to-br from-primary-500 to-secondary-500 text-white shadow-glow-lg hover:scale-110 transition-transform flex items-center justify-center z-50"
      >
        <MessageCircle className="w-6 h-6" />
      </button>
    </div>
  );
}
