import { useState } from 'react';
import {
  ArrowLeft,
  Clock,
  BookOpen,
  Play,
  Award,
  ChevronDown,
  CheckCircle2,
  Circle,
  Zap,
  Bell,
  Film,
} from 'lucide-react';
import { Button, Card, Badge, LinearProgress, CircularProgress } from '../ui';
import { Link } from 'react-router-dom';

// Mock course data
const mockCourseData = {
  id: '1',
  title: 'Quantum Physics Fundamentals',
  description: 'Master the fundamental concepts of quantum mechanics, from wave-particle duality to quantum tunneling and beyond. This comprehensive course covers the theoretical foundations and practical applications of quantum physics, including historical context, mathematical frameworks, and real-world applications.',
  thumbnail: 'https://images.pexels.com/photos/8438980/pexels-photo-8438980.jpeg?auto=compress&cs=tinysrgb&w=800',
  difficulty: 'advanced' as const,
  total_duration_minutes: 270,
  status: 'in_progress' as const,
  progress_percent: 47,
  sections: [
    {
      id: 's1',
      title: 'Introduction to Quantum Mechanics',
      lectures: [
        { id: 'l1', title: 'What is Quantum Physics?', duration: '12:30', completed: true },
        { id: 'l2', title: 'Historical Context', duration: '15:45', completed: true },
        { id: 'l3', title: 'The Quantum Revolution', duration: '18:20', completed: true },
        { id: 'l4', title: 'Key Concepts Overview', duration: '14:15', completed: true },
      ],
      quiz: { id: 'sq1', title: 'Section 1 Quiz', questions: 5, passed: true },
    },
    {
      id: 's2',
      title: 'Wave-Particle Duality',
      lectures: [
        { id: 'l5', title: 'Understanding Wave-Particle Duality', duration: '20:00', completed: true },
        { id: 'l6', title: 'Double-Slit Experiment', duration: '25:30', completed: true },
        { id: 'l7', title: 'Quantum Superposition', duration: '18:45', completed: true },
        { id: 'l8', title: 'Quantum Tunneling Explained', duration: '22:15', completed: false },
      ],
      quiz: { id: 'sq2', title: 'Section 2 Quiz', questions: 8, passed: false },
    },
    {
      id: 's3',
      title: 'Quantum States and Operators',
      lectures: [
        { id: 'l9', title: 'Quantum States Introduction', duration: '16:30', completed: false },
        { id: 'l10', title: 'Operators and Observables', duration: '19:45', completed: false },
        { id: 'l11', title: 'Bra-Ket Notation', duration: '21:00', completed: false },
        { id: 'l12', title: 'Measurement Theory', duration: '24:15', completed: false },
      ],
      quiz: { id: 'sq3', title: 'Section 3 Quiz', questions: 7, passed: false, locked: true },
    },
    {
      id: 's4',
      title: 'Applications and Experiments',
      lectures: [
        { id: 'l13', title: 'Quantum Computing Basics', duration: '28:00', completed: false },
        { id: 'l14', title: 'Quantum Cryptography', duration: '22:30', completed: false },
        { id: 'l15', title: 'Real-World Applications', duration: '20:15', completed: false },
      ],
      quiz: { id: 'sq4', title: 'Section 4 Quiz', questions: 6, passed: false, locked: true },
    },
  ],
  final_quiz: { id: 'fq1', title: 'Final Course Quiz', questions: 15, passed: false, locked: true },
};

export default function CourseDetailsPage() {
  const [expandedSections, setExpandedSections] = useState<string[]>(['s1', 's2']);

  const totalLectures = mockCourseData.sections.reduce((acc, s) => acc + s.lectures.length, 0);
  const totalQuizzes = mockCourseData.sections.length + 1; // sections + final
  const completedLectures = mockCourseData.sections.reduce(
    (acc, s) => acc + s.lectures.filter(l => l.completed).length,
    0
  );

  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
  };

  const toggleSection = (sectionId: string) => {
    setExpandedSections(prev =>
      prev.includes(sectionId)
        ? prev.filter(id => id !== sectionId)
        : [...prev, sectionId]
    );
  };

  const difficultyColors: Record<string, string> = {
    beginner: 'bg-green-100 text-green-700',
    intermediate: 'bg-amber-100 text-amber-700',
    advanced: 'bg-red-100 text-red-700',
  };

  const statusLabels: Record<string, string> = {
    not_started: 'Not Started',
    in_progress: 'In Progress',
    completed: 'Completed',
  };

  const statusColors: Record<string, string> = {
    not_started: 'bg-gray-100 text-gray-700',
    in_progress: 'bg-primary-100 text-primary-700',
    completed: 'bg-green-100 text-green-700',
  };

  return (
    <div className="min-h-screen bg-[#FAFAFC]">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-xl border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link to = "/courses" data-nav="courses" className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-secondary-500 flex items-center justify-center">
              <Zap className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold text-gray-900">GenLearn</span>
          </Link>
          <div className="flex items-center gap-3">
            <Link to = "/upload" data-nav="upload">
              <Button variant="ghost" size="sm">Upload PDF</Button>
            </Link>
            <button className="relative p-2 rounded-xl hover:bg-gray-100 transition-colors">
              <Bell className="w-5 h-5 text-gray-600" />
              <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-primary-500" />
            </button>
            <Link to = "/profile" data-nav="profile" className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-400 to-secondary-400 flex items-center justify-center text-white font-semibold hover:scale-105 transition-transform">
              JP
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Back Button */}
        <Link to = "/courses" data-nav="courses" className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6">
          <ArrowLeft className="w-4 h-4" />
          Back to Courses
        </Link>

        {/* Course Header */}
        <Card className="!p-0 overflow-hidden mb-8">
          <div className="flex flex-col lg:flex-row">
            {/* Thumbnail */}
            <div className="lg:w-96 flex-shrink-0">
              <div className="relative aspect-video lg:aspect-auto lg:h-full">
                <img
                  src={mockCourseData.thumbnail}
                  alt={mockCourseData.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent lg:bg-gradient-to-r" />

                {/* Circular Progress on Image */}
                <div className="absolute bottom-4 left-4 lg:bottom-auto lg:top-1/2 lg:left-1/2 lg:-translate-x-1/2 lg:-translate-y-1/2">
                  <div className="relative">
                    <CircularProgress
                      value={mockCourseData.progress_percent}
                      size={80}
                      strokeWidth={6}
                      showValue={true}
                      colorClass={String(mockCourseData.status) === 'completed' ? 'text-green-500' : 'text-white'}
                    />
                    <div className="absolute inset-0 rounded-full bg-black/20 backdrop-blur-sm -z-10" />
                  </div>
                </div>
              </div>
            </div>

            {/* Content */}
            <div className="flex-1 p-6 lg:p-8">
              <div className="flex flex-wrap gap-2 mb-4">
                <Badge className={difficultyColors[mockCourseData.difficulty]}>
                  {mockCourseData.difficulty.charAt(0).toUpperCase() + mockCourseData.difficulty.slice(1)}
                </Badge>
                <Badge className={statusColors[mockCourseData.status]}>
                  {statusLabels[mockCourseData.status]}
                </Badge>
              </div>

              <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 mb-4">
                {mockCourseData.title}
              </h1>
              <p className="text-gray-600 mb-6 leading-relaxed">
                {mockCourseData.description}
              </p>

              {/* Stats */}
              <div className="flex flex-wrap gap-6 mb-6">
                <div className="flex items-center gap-2 text-gray-600">
                  <BookOpen className="w-5 h-5" />
                  <span>{mockCourseData.sections.length} Sections</span>
                </div>
                <div className="flex items-center gap-2 text-gray-600">
                  <Film className="w-5 h-5" />
                  <span>{totalLectures} Lectures</span>
                </div>
                <div className="flex items-center gap-2 text-gray-600">
                  <Clock className="w-5 h-5" />
                  <span>{formatDuration(mockCourseData.total_duration_minutes)}</span>
                </div>
                <div className="flex items-center gap-2 text-gray-600">
                  <Award className="w-5 h-5" />
                  <span>{totalQuizzes} Quizzes</span>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="mb-6">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-gray-600">Course Progress</span>
                  <span className="text-lg font-bold text-gray-900">{mockCourseData.progress_percent}%</span>
                </div>
                <LinearProgress
                  value={mockCourseData.progress_percent}
                  colorClass={String(mockCourseData.status) === 'completed' ? 'from-green-500 to-green-600' : 'from-primary-500 to-secondary-500'}
                />
                <p className="text-sm text-gray-500 mt-2">
                  {completedLectures} of {totalLectures} lectures completed
                </p>
              </div>

              {/* Action Button */}
              <Link to = "/lecture" data-nav="lecture">
                <Button size="lg" className="w-full sm:w-auto">
                  <Play className="w-5 h-5" />
                  {String(mockCourseData.status) === 'not_started' ? 'Start Course' : 'Continue Learning'}
                </Button>
              </Link>
            </div>
          </div>
        </Card>

        {/* Course Content Section */}
        <Card>
          <div className="flex items-center justify-between mb-6 pb-4 border-b border-gray-100">
            <h2 className="text-xl font-bold text-gray-900">Course Content</h2>
            <div className="flex items-center gap-4 text-sm text-gray-600">
              <span>{mockCourseData.sections.length} sections</span>
              <span className="w-1 h-1 rounded-full bg-gray-300" />
              <span>{totalLectures} lectures</span>
            </div>
          </div>

          {/* Sections Accordion */}
          <div className="space-y-4">
            {mockCourseData.sections.map((section, sIndex) => {
              const isExpanded = expandedSections.includes(section.id);
              const completedInSection = section.lectures.filter(l => l.completed).length;
              const sectionProgress = Math.round((completedInSection / section.lectures.length) * 100);

              return (
                <div key={section.id} className="border border-gray-100 rounded-2xl overflow-hidden">
                  {/* Section Header */}
                  <button
                    onClick={() => toggleSection(section.id)}
                    className="w-full flex items-center justify-between p-4 text-left hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                        sectionProgress === 100
                          ? 'bg-green-100 text-green-600'
                          : sectionProgress > 0
                          ? 'bg-primary-100 text-primary-600'
                          : 'bg-gray-100 text-gray-400'
                      }`}>
                        {sectionProgress === 100 ? (
                          <CheckCircle2 className="w-5 h-5" />
                        ) : (
                          <span className="text-sm font-bold">{sIndex + 1}</span>
                        )}
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900">{section.title}</h3>
                        <p className="text-sm text-gray-500">
                          {section.lectures.length} lectures • {completedInSection} completed
                        </p>
                      </div>
                    </div>
                    <ChevronDown
                      className={`w-5 h-5 text-gray-400 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
                    />
                  </button>

                  {/* Section Content */}
                  {isExpanded && (
                    <div className="border-t border-gray-100 bg-gray-50/50">
                      {/* Lectures */}
                      {section.lectures.map((lecture) => (
                        <div
                          key={lecture.id}
                          className="flex items-center justify-between px-4 py-3 border-b border-gray-100 last:border-b-0 hover:bg-gray-100/50 transition-colors"
                        >
                          <div className="flex items-center gap-3">
                            <div className="flex-shrink-0">
                              {lecture.completed ? (
                                <CheckCircle2 className="w-5 h-5 text-green-500" />
                              ) : (
                                <Circle className="w-5 h-5 text-gray-300" />
                              )}
                            </div>
                            <Film className="w-4 h-4 text-gray-400" />
                            <span className={`text-sm ${lecture.completed ? 'text-gray-600' : 'text-gray-900'}`}>
                              {lecture.title}
                            </span>
                          </div>
                          <div className="flex items-center gap-4">
                            <span className="text-xs text-gray-500">{lecture.duration}</span>
                            <Link to = "/lecture" data-nav="lecture">
                              <Button variant="ghost" size="sm" className="text-xs !px-2 !py-1">
                                {lecture.completed ? 'Rewatch' : 'Watch'}
                              </Button>
                            </Link>
                          </div>
                        </div>
                      ))}

                      {/* Section Quiz */}
                      {section.quiz && (
                        <div
                          className={`flex items-center justify-between px-4 py-3 ${
                            section.quiz.locked ? 'opacity-50' : 'hover:bg-amber-50/50'
                          } transition-colors`}
                        >
                          <div className="flex items-center gap-3">
                            <div className="flex-shrink-0">
                              {section.quiz.passed ? (
                                <CheckCircle2 className="w-5 h-5 text-green-500" />
                              ) : (
                                <Award className="w-5 h-5 text-amber-500" />
                              )}
                            </div>
                            <div>
                              <span className={`text-sm font-medium ${section.quiz.passed ? 'text-gray-600' : 'text-gray-900'}`}>
                                {section.quiz.title}
                              </span>
                              <span className="text-xs text-gray-500 ml-2">
                                {section.quiz.questions} questions
                              </span>
                            </div>
                          </div>
                          {!section.quiz.locked && (
                            <Link to = "/quiz" data-nav="quiz">
                              <Button
                                variant={section.quiz.passed ? 'ghost' : 'secondary'}
                                size="sm"
                                className="text-xs !px-2 !py-1"
                              >
                                {section.quiz.passed ? 'Review' : 'Solve'}
                              </Button>
                            </Link>
                          )}
                          {section.quiz.locked && (
                            <span className="text-xs text-gray-400">Complete previous section</span>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}

            {/* Final Quiz */}
            <div className={`border-2 border-primary-100 rounded-2xl overflow-hidden bg-primary-50/30 ${
              mockCourseData.final_quiz.locked ? 'opacity-50' : ''
            }`}>
              <div className="flex items-center justify-between p-4">
                <div className="flex items-center gap-4">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                    mockCourseData.final_quiz.passed
                      ? 'bg-green-100 text-green-600'
                      : 'bg-primary-100 text-primary-600'
                  }`}>
                    <Award className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">{mockCourseData.final_quiz.title}</h3>
                    <p className="text-sm text-gray-500">
                      {mockCourseData.final_quiz.questions} questions • Complete all sections to unlock
                    </p>
                  </div>
                </div>
                {!mockCourseData.final_quiz.locked && (
                  <Link to = "/quiz" data-nav="quiz">
                    <Button
                      variant={mockCourseData.final_quiz.passed ? 'ghost' : 'primary'}
                      size="sm"
                    >
                      {mockCourseData.final_quiz.passed ? 'Review' : 'Start Final Quiz'}
                    </Button>
                  </Link>
                )}
                {mockCourseData.final_quiz.locked && (
                  <span className="text-sm text-gray-400">Locked</span>
                )}
              </div>
            </div>
          </div>
        </Card>
      </main>
    </div>
  );
}
