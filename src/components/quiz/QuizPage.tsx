import { useState, useEffect, useCallback } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  XCircle,
  Clock,
  ChevronRight,
  RotateCcw,
  Award,
  Sparkles,
} from 'lucide-react';
import { Button, Badge, Card, LinearProgress } from '../ui';

// Mock quiz data
const mockQuiz = {
  id: 'q1',
  title: 'Wave-Particle Duality Quiz',
  description: 'Test your understanding of wave-particle duality concepts',
  quiz_type: 'section' as const,
  passing_score: 70,
  time_limit_minutes: 10,
  max_attempts: 3,
  questions: [
    {
      id: '1',
      question_text: 'What phenomenon demonstrates the wave-like nature of particles?',
      options: [
        'Photoelectric effect',
        'Double-slit interference',
        'Nuclear decay',
        'Gravitational attraction',
      ],
      correct_answer_index: 1,
      explanation: 'The double-slit experiment demonstrates wave-like behavior by showing interference patterns, which is a characteristic property of waves. This experiment revealed that particles like electrons can exhibit wave-like behavior under certain conditions.',
    },
    {
      id: '2',
      question_text: 'What is the de Broglie wavelength related to?',
      options: [
        'The speed of light',
        'The mass and velocity of a particle',
        'The electromagnetic spectrum',
        'The temperature of the particle',
      ],
      correct_answer_index: 1,
      explanation: "de Broglie's hypothesis states that all matter exhibits wave-like behavior, with a wavelength λ = h/p, where h is Planck's constant and p is momentum (mass × velocity).",
    },
    {
      id: '3',
      question_text: 'In the photoelectric effect, what determines the kinetic energy of ejected electrons?',
      options: [
        'The intensity of the light',
        'The frequency (wavelength) of the light',
        'The duration of illumination',
        'The color of the metal surface',
      ],
      correct_answer_index: 1,
      explanation: "Einstein's explanation of the photoelectric effect showed that the kinetic energy of ejected electrons depends on the frequency of the incident light, not its intensity. This was key evidence for the particle nature of light.",
    },
    {
      id: '4',
      question_text: 'What is quantum superposition?',
      options: [
        'The sum of all quantum states',
        'The ability of a quantum system to exist in multiple states simultaneously until measured',
        'The overlay of electromagnetic waves',
        'The addition of particle velocities',
      ],
      correct_answer_index: 1,
      explanation: 'Quantum superposition is a fundamental principle where a quantum system can exist in multiple states at the same time until it is measured, at which point it collapses to a single definite state.',
    },
    {
      id: '5',
      question_text: 'What happens to a particle during quantum tunneling?',
      options: [
        'It gains energy to overcome the barrier',
        'It passes through a barrier it classically could not surmount',
        'It reflects completely from the barrier',
        'It transforms into a different particle',
      ],
      correct_answer_index: 1,
      explanation: 'Quantum tunneling allows particles to pass through potential barriers even when they do not have enough energy to overcome them classically. This is possible due to the wave-like nature of quantum particles.',
    },
  ],
};

type QuizState = 'intro' | 'in-progress' | 'completed' | 'review';

interface QuizAnswer {
  questionId: string;
  selectedIndex: number | null;
  isCorrect: boolean;
}

export default function QuizPage() {
  const [quizState, setQuizState] = useState<QuizState>('intro');
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<QuizAnswer[]>([]);
  const [timeRemaining, setTimeRemaining] = useState(mockQuiz.time_limit_minutes * 60);
  const [timerActive, setTimerActive] = useState(false);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);

  // Calculate score
  const calculateScore = useCallback(() => {
    const correctAnswers = answers.filter(a => a.isCorrect).length;
    return Math.round((correctAnswers / mockQuiz.questions.length) * 100);
  }, [answers]);

  const isPassed = calculateScore() >= mockQuiz.passing_score;

  // Timer effect
  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (timerActive && timeRemaining > 0) {
      interval = setInterval(() => {
        setTimeRemaining(prev => {
          if (prev <= 1) {
            setTimerActive(false);
            handleFinishQuiz();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [timerActive, timeRemaining]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const startQuiz = () => {
    setQuizState('in-progress');
    setTimerActive(true);
    setAnswers(mockQuiz.questions.map(q => ({
      questionId: q.id,
      selectedIndex: null,
      isCorrect: false,
    })));
  };

  const handleSelectOption = (index: number) => {
    if (showFeedback) return;
    setSelectedOption(index);
  };

  const handleSubmitAnswer = () => {
    if (selectedOption === null) return;

    const currentQuestion = mockQuiz.questions[currentQuestionIndex];
    const isCorrect = selectedOption === currentQuestion.correct_answer_index;

    setAnswers(prev => prev.map((a, i) =>
      i === currentQuestionIndex
        ? { ...a, selectedIndex: selectedOption, isCorrect }
        : a
    ));

    setShowFeedback(true);
  };

  const handleNextQuestion = () => {
    if (currentQuestionIndex < mockQuiz.questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
      setSelectedOption(null);
      setShowFeedback(false);
    } else {
      handleFinishQuiz();
    }
  };

  const handleFinishQuiz = () => {
    setTimerActive(false);
    setQuizState('completed');
  };

  const handleReviewAnswers = () => {
    setQuizState('review');
    setCurrentQuestionIndex(0);
    setSelectedOption(null);
    setShowFeedback(false);
  };

  const handleRetryQuiz = () => {
    setQuizState('intro');
    setCurrentQuestionIndex(0);
    setAnswers([]);
    setTimeRemaining(mockQuiz.time_limit_minutes * 60);
    setSelectedOption(null);
    setShowFeedback(false);
  };

  const currentQuestion = mockQuiz.questions[currentQuestionIndex];
  const currentAnswer = answers[currentQuestionIndex];

  // Intro Screen
  if (quizState === 'intro') {
    return (
      <div className="min-h-screen bg-[#FAFAFC] flex items-center justify-center p-8">
        <Card className="max-w-xl w-full">
          <div className="text-center mb-8">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-500 to-secondary-500 flex items-center justify-center mx-auto mb-4 shadow-glow">
              <Award className="w-8 h-8 text-white" />
            </div>
            <Badge variant="primary" className="mb-4">{mockQuiz.quiz_type.charAt(0).toUpperCase() + mockQuiz.quiz_type.slice(1)} Quiz</Badge>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">{mockQuiz.title}</h1>
            <p className="text-gray-600">{mockQuiz.description}</p>
          </div>

          <div className="grid grid-cols-3 gap-4 mb-8">
            <div className="text-center p-4 bg-gray-50 rounded-xl">
              <p className="text-2xl font-bold text-gray-900">{mockQuiz.questions.length}</p>
              <p className="text-sm text-gray-500">Questions</p>
            </div>
            <div className="text-center p-4 bg-gray-50 rounded-xl">
              <p className="text-2xl font-bold text-gray-900">{mockQuiz.passing_score}%</p>
              <p className="text-sm text-gray-500">To Pass</p>
            </div>
            <div className="text-center p-4 bg-gray-50 rounded-xl">
              <p className="text-2xl font-bold text-gray-900">{mockQuiz.time_limit_minutes}m</p>
              <p className="text-sm text-gray-500">Time Limit</p>
            </div>
          </div>

          <div className="space-y-4">
            <Button onClick={startQuiz} className="w-full">
              Start Quiz
              <ChevronRight className="w-5 h-5" />
            </Button>
            <a href="javascript:history.back()" className="block">
              <Button variant="ghost" className="w-full">
                <ArrowLeft className="w-4 h-4" />
                Go Back
              </Button>
            </a>
          </div>
        </Card>
      </div>
    );
  }

  // Completed Screen
  if (quizState === 'completed') {
    const score = calculateScore();
    const correctCount = answers.filter(a => a.isCorrect).length;

    return (
      <div className="min-h-screen bg-[#FAFAFC] flex items-center justify-center p-8">
        <Card className="max-w-xl w-full text-center">
          {/* Result Icon */}
          <div className={`w-24 h-24 rounded-full mx-auto mb-6 flex items-center justify-center ${
            isPassed
              ? 'bg-gradient-to-br from-green-400 to-green-600 shadow-glow'
              : 'bg-gradient-to-br from-amber-400 to-amber-600'
          }`}>
            {isPassed ? (
              <CheckCircle2 className="w-12 h-12 text-white" />
            ) : (
              <XCircle className="w-12 h-12 text-white" />
            )}
          </div>

          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            {isPassed ? 'Congratulations!' : 'Almost There!'}
          </h1>
          <p className="text-gray-600 mb-8">
            {isPassed
              ? 'You passed the quiz. Great work!'
              : `You need ${mockQuiz.passing_score}% to pass. Try again to improve your score.`}
          </p>

          {/* Score Display */}
          <div className="mb-8">
            <div className="text-6xl font-extrabold text-gray-900 mb-2">{score}%</div>
            <p className="text-gray-500">
              {correctCount} out of {mockQuiz.questions.length} correct
            </p>
          </div>

          {/* XP Earned */}
          {isPassed && (
            <div className="bg-gradient-to-r from-primary-50 to-secondary-50 rounded-xl p-4 mb-6 flex items-center justify-center gap-3">
              <Sparkles className="w-6 h-6 text-primary-500" />
              <span className="text-lg font-semibold text-gray-900">+50 XP Earned!</span>
            </div>
          )}

          <div className="space-y-3">
            <Button onClick={handleReviewAnswers} variant="secondary" className="w-full">
              Review Answers
            </Button>
            {!isPassed && (
              <Button onClick={handleRetryQuiz} className="w-full">
                <RotateCcw className="w-4 h-4" />
                Retry Quiz
              </Button>
            )}
            {isPassed && (
              <a href="#!/course/1" data-nav="lecture" className="block">
                <Button className="w-full">
                  Continue Learning
                  <ChevronRight className="w-5 h-5" />
                </Button>
              </a>
            )}
          </div>
        </Card>
      </div>
    );
  }

  // In Progress / Review
  return (
    <div className="min-h-screen bg-[#FAFAFC]">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white border-b border-gray-100">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <a href="javascript:history.back()" className="flex items-center gap-2 text-gray-600 hover:text-gray-900">
              <ArrowLeft className="w-4 h-4" />
              Exit
            </a>
            <div className="flex items-center gap-4">
              {quizState === 'in-progress' && timerActive && (
                <div className={`flex items-center gap-2 px-4 py-2 rounded-xl ${
                  timeRemaining < 60 ? 'bg-red-50 text-red-600' : 'bg-gray-100 text-gray-600'
                }`}>
                  <Clock className="w-4 h-4" />
                  <span className="font-medium">{formatTime(timeRemaining)}</span>
                </div>
              )}
              {quizState === 'review' && (
                <Badge variant="primary">Review Mode</Badge>
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8">
        {/* Progress */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-600">
              Question {currentQuestionIndex + 1} of {mockQuiz.questions.length}
            </span>
            <div className="flex items-center gap-1">
              {answers.map((a, i) => (
                <div
                  key={i}
                  className={`w-2 h-2 rounded-full ${
                    i < currentQuestionIndex
                      ? a.isCorrect ? 'bg-green-500' : 'bg-red-500'
                      : i === currentQuestionIndex
                      ? 'bg-primary-500'
                      : 'bg-gray-200'
                  }`}
                />
              ))}
            </div>
          </div>
          <LinearProgress
            value={((currentQuestionIndex + 1) / mockQuiz.questions.length) * 100}
            className="mb-4"
          />
        </div>

        {/* Question Card */}
        <Card className="mb-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">
            {currentQuestion.question_text}
          </h2>

          {/* Options */}
          <div className="space-y-3">
            {currentQuestion.options.map((option, index) => {
              const isSelected = selectedOption === index;
              const isCorrect = index === currentQuestion.correct_answer_index;
              const showResult = quizState === 'review' || showFeedback;

              let optionClass = 'border-gray-200 hover:border-primary-300 hover:bg-primary-50';
              if (showResult) {
                if (isCorrect) {
                  optionClass = 'border-green-500 bg-green-50';
                } else if (isSelected && !isCorrect) {
                  optionClass = 'border-red-500 bg-red-50';
                }
              } else if (isSelected) {
                optionClass = 'border-primary-500 bg-primary-50';
              }

              return (
                <button
                  key={index}
                  onClick={() => handleSelectOption(index)}
                  disabled={showResult}
                  className={`w-full flex items-center gap-4 p-4 rounded-xl border-2 text-left transition-all ${optionClass} ${
                    showResult ? 'cursor-default' : 'cursor-pointer'
                  }`}
                >
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-medium text-sm ${
                    showResult && isCorrect
                      ? 'bg-green-500 text-white'
                      : showResult && isSelected && !isCorrect
                      ? 'bg-red-500 text-white'
                      : isSelected
                      ? 'bg-primary-500 text-white'
                      : 'bg-gray-100 text-gray-600'
                  }`}>
                    {String.fromCharCode(65 + index)}
                  </div>
                  <span className="flex-1 text-gray-900">{option}</span>
                  {showResult && isCorrect && (
                    <CheckCircle2 className="w-5 h-5 text-green-500" />
                  )}
                  {showResult && isSelected && !isCorrect && (
                    <XCircle className="w-5 h-5 text-red-500" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Explanation */}
          {(showFeedback || quizState === 'review') && (
            <div className={`mt-6 p-4 rounded-xl ${
              currentAnswer?.isCorrect ? 'bg-green-50 border border-green-200' : 'bg-amber-50 border border-amber-200'
            }`}>
              <p className="text-sm font-medium text-gray-900 mb-1">
                {currentAnswer?.isCorrect ? 'Correct!' : 'Incorrect'}
              </p>
              <p className="text-sm text-gray-600">{currentQuestion.explanation}</p>
            </div>
          )}
        </Card>

        {/* Navigation */}
        <div className="flex items-center justify-between">
          <Button
            variant="ghost"
            onClick={() => {
              if (currentQuestionIndex > 0) {
                setCurrentQuestionIndex(prev => prev - 1);
                setSelectedOption(answers[currentQuestionIndex - 1]?.selectedIndex ?? null);
                setShowFeedback(quizState === 'review');
              }
            }}
            disabled={currentQuestionIndex === 0}
          >
            <ArrowLeft className="w-4 h-4" />
            Previous
          </Button>

          {quizState === 'in-progress' ? (
            showFeedback ? (
              <Button onClick={handleNextQuestion}>
                {currentQuestionIndex < mockQuiz.questions.length - 1 ? 'Next Question' : 'Finish Quiz'}
                <ChevronRight className="w-5 h-5" />
              </Button>
            ) : (
              <Button onClick={handleSubmitAnswer} disabled={selectedOption === null}>
                Submit Answer
              </Button>
            )
          ) : (
            <Button
              onClick={() => {
                if (currentQuestionIndex < mockQuiz.questions.length - 1) {
                  setCurrentQuestionIndex(prev => prev + 1);
                  setSelectedOption(answers[currentQuestionIndex + 1]?.selectedIndex ?? null);
                } else {
                  handleRetryQuiz();
                }
              }}
            >
              {currentQuestionIndex < mockQuiz.questions.length - 1 ? 'Next Question' : 'Back to Results'}
              <ChevronRight className="w-5 h-5" />
            </Button>
          )}
        </div>
      </main>
    </div>
  );
}
