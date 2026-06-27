import { useMemo } from 'react';
import {
  Zap,
  BookOpen,
  Clock,
  TrendingUp,
  Flame,
  Trophy,
  Target,
  ChevronRight,
  Play,
  Upload,
  Sparkles,
  Bell,
} from 'lucide-react';
import { Button, Card, Badge, CircularProgress, LinearProgress } from '../ui';
import { Link } from 'react-router-dom';

// Mock data
const continueLearningCourses = [
  {
    id: 1,
    title: 'Quantum Physics Fundamentals',
    chapter: 'Wave-Particle Duality',
    progress: 67,
    nextLecture: 'Lecture 8: Quantum Tunneling',
    thumbnail: 'https://images.pexels.com/photos/8438980/pexels-photo-8438980.jpeg?auto=compress&cs=tinysrgb&w=400',
    duration: '12 min left',
  },
  {
    id: 2,
    title: 'Molecular Biology Essentials',
    chapter: 'DNA Replication',
    progress: 45,
    nextLecture: 'Lecture 5: Enzyme Mechanics',
    thumbnail: 'https://images.pexels.com/photos/2280547/pexels-photo-2280547.jpeg?auto=compress&cs=tinysrgb&w=400',
    duration: '18 min left',
  },
];

const processingJobs = [
  {
    id: 1,
    title: 'Advanced Thermodynamics',
    status: 'generating_videos',
    progress: 42,
    stages: {
      uploading: 100,
      extracting: 100,
      structuring: 100,
      videos: 42,
      quizzes: 0,
      finalizing: 0,
    },
  },
  {
    id: 2,
    title: 'Neuroscience Basics',
    status: 'extracting',
    progress: 78,
    stages: {
      uploading: 100,
      extracting: 78,
      structuring: 0,
      videos: 0,
      quizzes: 0,
      finalizing: 0,
    },
  },
];

const weeklyStats = {
  days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
  values: [45, 90, 30, 60, 120, 75, 45],
};

const achievements = [
  { id: 1, name: 'First Steps', icon: '🎯', earned: true, description: 'Complete your first lecture' },
  { id: 2, name: 'Week Warrior', icon: '🔥', earned: true, description: '7-day learning streak' },
  { id: 3, name: 'Quiz Master', icon: '🧠', earned: true, description: 'Pass 50 quizzes' },
  { id: 4, name: 'Deep Diver', icon: '📚', earned: false, description: 'Complete a 10+ hour course' },
  { id: 5, name: 'Speed Demon', icon: '⚡', earned: false, description: 'Finish a course in one day' },
  { id: 6, name: 'Perfectionist', icon: '💎', earned: false, description: 'Score 100% on all quizzes' },
];

const recommendedCourses = [
  {
    id: 1,
    title: 'Introduction to Astrophysics',
    reason: 'Based on your interest in Physics',
    thumbnail: 'https://images.pexels.com/photos/2166/night-dark-astronomy-stars.jpg?auto=compress&cs=tinysrgb&w=400',
    lectures: 16,
    duration: '4h 20m',
  },
  {
    id: 2,
    title: 'Genetic Engineering',
    reason: 'Popular in Biology',
    thumbnail: 'https://images.pexels.com/photos/2280547/pexels-photo-2280547.jpeg?auto=compress&cs=tinysrgb&w=400',
    lectures: 12,
    duration: '3h 15m',
  },
];

export default function Dashboard() {
  const totalMinutesThisWeek = useMemo(() => weeklyStats.values.reduce((a, b) => a + b, 0), []);

  const maxMinutes = useMemo(() => Math.max(...weeklyStats.values), []);

  return (
    <div className="min-h-screen bg-[#FAFAFC]">
      {/* Top Bar */}
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-xl border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link to ="/" data-nav="" className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-secondary-500 flex items-center justify-center">
              <Zap className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold text-gray-900">GenLearn</span>
          </Link>

          <div className="flex items-center gap-3">
            <Link to ="/upload" data-nav="upload">
              <Button variant="ghost" size="sm">
                <Upload className="w-4 h-4" />
                Upload PDF
              </Button>
            </Link>
            <Link to ="/courses" data-nav="courses">
              <Button variant="ghost" size="sm">
                <BookOpen className="w-4 h-4" />
                My Courses
              </Button>
            </Link>
            <button className="relative p-2 rounded-xl hover:bg-gray-100 transition-colors">
              <Bell className="w-5 h-5 text-gray-600" />
              <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-primary-500" />
            </button>
            <Link to ="/profile" data-nav="profile" className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-400 to-secondary-400 flex items-center justify-center text-white font-semibold cursor-pointer hover:scale-105 transition-transform">
              JP
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Welcome back, John!</h1>
          <p className="text-gray-600">You're on a 7-day streak! Keep learning to maintain it.</p>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[
            { icon: Flame, label: 'Streak', value: '7 days', color: 'from-orange-500 to-red-500' },
            { icon: Clock, label: 'This Week', value: `${totalMinutesThisWeek}m`, color: 'from-primary-500 to-secondary-500' },
            { icon: BookOpen, label: 'Completed', value: '3 courses', color: 'from-primary-500 to-primary-600' },
            { icon: Trophy, label: 'XP Points', value: '2,450', color: 'from-amber-500 to-amber-600' },
          ].map((stat, i) => (
            <Card key={i} className="flex items-center gap-4 !p-4">
              <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center shadow-lg`}>
                <stat.icon className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-sm text-gray-500">{stat.label}</p>
                <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
              </div>
            </Card>
          ))}
        </div>

        {/* Main Grid */}
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Left Column */}
          <div className="lg:col-span-2 space-y-6">
            {/* Continue Learning */}
            <Card className="!p-0 overflow-hidden">
              <div className="p-6 border-b border-gray-100">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Play className="w-5 h-5 text-primary-500" />
                    <h2 className="text-lg font-bold text-gray-900">Continue Learning</h2>
                  </div>
                  <Button variant="ghost" size="sm">
                    View All <ChevronRight className="w-4 h-4" />
                  </Button>
                </div>
              </div>
              <div className="divide-y divide-gray-100">
                {continueLearningCourses.map((course) => (
                  <Link key={course.id} to ="/course" data-nav="course" className="p-6 flex gap-4 hover:bg-gray-50 transition-colors cursor-pointer block">
                    <img
                      src={course.thumbnail}
                      alt={course.title}
                      className="w-24 h-16 rounded-xl object-cover"
                    />
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-gray-900 truncate">{course.title}</h3>
                      <p className="text-sm text-gray-500 truncate">{course.nextLecture}</p>
                      <div className="mt-2 flex items-center gap-3">
                        <LinearProgress value={course.progress} className="flex-1 !mb-0" />
                        <span className="text-sm font-medium text-gray-600">{course.progress}%</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <Badge variant="gray">{course.duration}</Badge>
                    </div>
                  </Link>
                ))}
              </div>
            </Card>

            {/* AI Processing Jobs */}
            <Card className="!p-0 overflow-hidden">
              <div className="p-6 border-b border-gray-100">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="relative">
                      <Sparkles className="w-5 h-5 text-primary-500" />
                      <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                    </div>
                    <h2 className="text-lg font-bold text-gray-900">AI Processing</h2>
                  </div>
                  <Badge variant="success">{processingJobs.length} Active</Badge>
                </div>
              </div>
              <div className="divide-y divide-gray-100">
                {processingJobs.map((job) => (
                  <div key={job.id} className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="font-semibold text-gray-900">{job.title}</h3>
                      <Badge variant={job.status === 'generating_videos' ? 'primary' : 'secondary'}>
                        {job.status === 'generating_videos' ? 'Generating Videos' : 'Extracting Content'}
                      </Badge>
                    </div>
                    <div className="flex gap-1.5 mb-3">
                      {['uploading', 'extracting', 'structuring', 'videos', 'quizzes', 'finalizing'].map((stage) => (
                        <div
                          key={stage}
                          className={`h-2 flex-1 rounded-full ${
                            job.stages[stage as keyof typeof job.stages] === 100
                              ? 'bg-primary-500'
                              : job.stages[stage as keyof typeof job.stages] > 0
                              ? 'bg-gradient-to-r from-primary-500 to-secondary-500'
                              : 'bg-gray-200'
                          }`}
                        />
                      ))}
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-500">Est. 5 minutes remaining</span>
                      <span className="text-sm font-medium text-primary-600">View Details</span>
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            {/* Weekly Learning Heatmap */}
            <Card>
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <TrendingUp className="w-5 h-5 text-primary-500" />
                  <h2 className="text-lg font-bold text-gray-900">Weekly Activity</h2>
                </div>
                <span className="text-sm text-gray-500">This week</span>
              </div>
              <div className="flex items-end justify-between gap-2 h-32">
                {weeklyStats.days.map((day, i) => (
                  <div key={day} className="flex-1 flex flex-col items-center gap-2">
                    <div
                      className={`w-full rounded-t-lg bg-gradient-to-t from-primary-500 to-secondary-500 transition-all`}
                      style={{ height: `${(weeklyStats.values[i] / maxMinutes) * 100}%` }}
                    />
                    <span className="text-xs text-gray-500">{day}</span>
                  </div>
                ))}
              </div>
              <div className="mt-4 pt-4 border-t border-gray-100 flex items-center justify-between">
                <span className="text-sm text-gray-500">Total: {totalMinutesThisWeek} minutes</span>
                <span className="text-sm font-medium text-primary-600">+23% from last week</span>
              </div>
            </Card>
          </div>

          {/* Right Column */}
          <div className="space-y-6">
            {/* Learning Streak */}
            <Card className="bg-gradient-to-br from-primary-500 to-secondary-500 !text-white">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Flame className="w-6 h-6" />
                  <span className="text-lg font-bold">7 Day Streak!</span>
                </div>
                <div className="text-3xl font-extrabold">7</div>
              </div>
              <div className="flex gap-1 mb-4">
                {weeklyStats.days.map((day, i) => (
                  <div
                    key={day}
                    className={`flex-1 aspect-square rounded-lg ${
                      weeklyStats.values[i] > 0 ? 'bg-white/30' : 'bg-white/10'
                    } flex items-center justify-center`}
                  >
                    <span className="text-xs font-medium">{day[0]}</span>
                  </div>
                ))}
              </div>
              <p className="text-sm text-white/80">Keep learning to maintain your streak!</p>
            </Card>

            {/* Level Progress */}
            <Card>
              <div className="flex items-center gap-4 mb-4">
                <CircularProgress value={72} size={64} strokeWidth={5} showValue={false} />
                <div>
                  <p className="text-sm text-gray-500">Level 8</p>
                  <p className="text-2xl font-bold text-gray-900">2,450 XP</p>
                </div>
              </div>
              <LinearProgress value={72} />
              <p className="text-sm text-gray-500 mt-2">550 XP to Level 9</p>
            </Card>

            {/* Achievements */}
            <Card>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Trophy className="w-5 h-5 text-amber-500" />
                  <h3 className="font-bold text-gray-900">Achievements</h3>
                </div>
                <span className="text-sm text-gray-500">3/20</span>
              </div>
              <div className="grid grid-cols-3 gap-3">
                {achievements.slice(0, 6).map((achievement) => (
                  <div
                    key={achievement.id}
                    className={`aspect-square rounded-xl flex items-center justify-center text-2xl ${
                      achievement.earned
                        ? 'bg-gradient-to-br from-amber-100 to-amber-50 border border-amber-200'
                        : 'bg-gray-100 opacity-50 grayscale'
                    }`}
                    title={achievement.name}
                  >
                    {achievement.icon}
                  </div>
                ))}
              </div>
            </Card>

            {/* Recommended Courses */}
            <Card>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Target className="w-5 h-5 text-primary-500" />
                  <h3 className="font-bold text-gray-900">Recommended</h3>
                </div>
              </div>
              <div className="space-y-3">
                {recommendedCourses.map((course) => (
                  <div key={course.id} className="flex gap-3 p-2 -mx-2 rounded-xl hover:bg-gray-50 cursor-pointer transition-colors">
                    <img
                      src={course.thumbnail}
                      alt={course.title}
                      className="w-16 h-12 rounded-lg object-cover"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-gray-900 truncate">{course.title}</p>
                      <p className="text-xs text-gray-500">{course.reason}</p>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
