import { useState, useMemo } from 'react';
import {
  Search,
  Filter,
  Grid,
  List,
  Clock,
  BookOpen,
  Play,
  Zap,
  Bell,
} from 'lucide-react';
import { Button, Card, LinearProgress } from '../ui';
import { Link } from 'react-router-dom';

// Mock data for demonstration
const mockCourses = [
  {
    id: '1',
    title: 'Quantum Physics Fundamentals',
    description: 'Master the fundamental concepts of quantum mechanics, from wave-particle duality to quantum tunneling.',
    thumbnail: 'https://images.pexels.com/photos/8438980/pexels-photo-8438980.jpeg?auto=compress&cs=tinysrgb&w=800',
    difficulty: 'advanced' as const,
    total_duration_minutes: 270,
    sections_count: 4,
    lectures_count: 12,
    status: 'in_progress' as const,
    progress_percent: 67,
    last_lecture_title: 'Lecture 8: Quantum Tunneling',
  },
  {
    id: '2',
    title: 'Molecular Biology Essentials',
    description: 'Explore the molecular basis of life, covering DNA replication, protein synthesis, and cellular processes.',
    thumbnail: 'https://images.pexels.com/photos/2280547/pexels-photo-2280547.jpeg?auto=compress&cs=tinysrgb&w=800',
    difficulty: 'intermediate' as const,
    total_duration_minutes: 320,
    sections_count: 5,
    lectures_count: 18,
    status: 'in_progress' as const,
    progress_percent: 45,
    last_lecture_title: 'Lecture 5: Enzyme Mechanics',
  },
  {
    id: '3',
    title: 'Machine Learning Basics',
    description: 'Learn the fundamentals of machine learning including supervised and unsupervised learning techniques.',
    thumbnail: 'https://images.pexels.com/photos/8438980/pexels-photo-8438980.jpeg?auto=compress&cs=tinysrgb&w=800',
    difficulty: 'beginner' as const,
    total_duration_minutes: 375,
    sections_count: 6,
    lectures_count: 22,
    status: 'completed' as const,
    progress_percent: 100,
    last_lecture_title: 'Final Quiz Completed',
  },
  {
    id: '4',
    title: 'Organic Chemistry Reactions',
    description: 'Understand organic reaction mechanisms, stereochemistry, and synthesis strategies.',
    thumbnail: 'https://images.pexels.com/photos/2280547/pexels-photo-2280547.jpeg?auto=compress&cs=tinysrgb&w=800',
    difficulty: 'intermediate' as const,
    total_duration_minutes: 270,
    sections_count: 4,
    lectures_count: 15,
    status: 'not_started' as const,
    progress_percent: 20,
    last_lecture_title: null,
  },
  {
    id: '5',
    title: 'Advanced Thermodynamics',
    description: 'Deep dive into thermodynamic laws, entropy, and energy transformations in physical systems.',
    thumbnail: 'https://images.pexels.com/photos/8438980/pexels-photo-8438980.jpeg?auto=compress&cs=tinysrgb&w=800',
    difficulty: 'advanced' as const,
    total_duration_minutes: 240,
    sections_count: 3,
    lectures_count: 10,
    status: 'not_started' as const,
    progress_percent: 40,
    last_lecture_title: null,
  },
  {
    id: '6',
    title: 'Neuroscience Fundamentals',
    description: 'Explore the nervous system, brain function, and neural signaling mechanisms.',
    thumbnail: 'https://images.pexels.com/photos/2280547/pexels-photo-2280547.jpeg?auto=compress&cs=tinysrgb&w=800',
    difficulty: 'intermediate' as const,
    total_duration_minutes: 300,
    sections_count: 5,
    lectures_count: 16,
    status: 'in_progress' as const,
    progress_percent: 20,
    last_lecture_title: 'Lecture 2: Neural Architecture',
  },
];

type ViewMode = 'grid' | 'list';
type SortOption = 'recent' | 'title' | 'progress' | 'duration';
type DifficultyFilter = 'all' | 'beginner' | 'intermediate' | 'advanced';
type StatusFilter = 'all' | 'not_started' | 'in_progress' | 'completed';

export default function CoursesPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [sortBy, setSortBy] = useState<SortOption>('recent');
  const [difficultyFilter, setDifficultyFilter] = useState<DifficultyFilter>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [showFilters, setShowFilters] = useState(false);

  const filteredCourses = useMemo(() => {
    let courses = [...mockCourses];

    // Search filter
    if (searchQuery) {
      courses = courses.filter(c =>
        c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.description.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Difficulty filter
    if (difficultyFilter !== 'all') {
      courses = courses.filter(c => c.difficulty === difficultyFilter);
    }

    // Status filter
    if (statusFilter !== 'all') {
      courses = courses.filter(c => c.status === statusFilter);
    }

    // Sorting
    switch (sortBy) {
      case 'title':
        courses.sort((a, b) => a.title.localeCompare(b.title));
        break;
      case 'progress':
        courses.sort((a, b) => b.progress_percent - a.progress_percent);
        break;
      case 'duration':
        courses.sort((a, b) => a.total_duration_minutes - b.total_duration_minutes);
        break;
      case 'recent':
      default:
        courses.sort((a, b) => {
          const statusOrder = { in_progress: 0, not_started: 1, completed: 2 };
          return statusOrder[a.status] - statusOrder[b.status];
        });
    }

    return courses;
  }, [searchQuery, difficultyFilter, statusFilter, sortBy]);

  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
  };

  return (
    <div className="min-h-screen bg-[#FAFAFC]">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-xl border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <Link to ="/" data-nav="" className="flex items-center gap-2">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-secondary-500 flex items-center justify-center">
                  <Zap className="w-5 h-5 text-white" />
                </div>
                <span className="text-xl font-bold text-gray-900">GenLearn</span>
              </Link>
            </div>
            <div className="flex items-center gap-3">
              <Link to ="/upload" data-nav="upload">
                <Button variant="ghost" size="sm">Upload PDF</Button>
              </Link>
              <button className="relative p-2 rounded-xl hover:bg-gray-100 transition-colors">
                <Bell className="w-5 h-5 text-gray-600" />
                <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-primary-500" />
              </button>
              <Link to ="/profile" data-nav="profile" className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-400 to-secondary-400 flex items-center justify-center text-white font-semibold hover:scale-105 transition-transform">
                JP
              </Link>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Page Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">My Courses</h1>
          <p className="text-gray-600">Continue learning from your generated courses</p>
        </div>

        {/* Search and Filters */}
        <div className="mb-6 space-y-4">
          {/* Search Bar */}
          <div className="flex gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search courses..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-4 py-3 rounded-2xl border border-gray-200 bg-white focus:border-primary-300 focus:ring-2 focus:ring-primary-500/20 transition-all"
              />
            </div>
            <Button
              variant="secondary"
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center gap-2"
            >
              <Filter className="w-4 h-4" />
              Filters
              {(difficultyFilter !== 'all' || statusFilter !== 'all') && (
                <span className="w-2 h-2 rounded-full bg-primary-500" />
              )}
            </Button>
            <div className="flex rounded-xl border border-gray-200 overflow-hidden">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-3 ${viewMode === 'grid' ? 'bg-primary-50 text-primary-600' : 'bg-white text-gray-600 hover:bg-gray-50'}`}
              >
                <Grid className="w-5 h-5" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-3 ${viewMode === 'list' ? 'bg-primary-50 text-primary-600' : 'bg-white text-gray-600 hover:bg-gray-50'}`}
              >
                <List className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Filter Panel */}
          {showFilters && (
            <div className="flex flex-wrap gap-4 p-4 bg-white rounded-2xl border border-gray-200">
              {/* Difficulty Filter */}
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-gray-700">Difficulty:</span>
                <div className="flex gap-2">
                  {(['all', 'beginner', 'intermediate', 'advanced'] as const).map((diff) => (
                    <button
                      key={diff}
                      onClick={() => setDifficultyFilter(diff)}
                      className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                        difficultyFilter === diff
                          ? 'bg-primary-100 text-primary-700'
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      }`}
                    >
                      {diff.charAt(0).toUpperCase() + diff.slice(1)}
                    </button>
                  ))}
                </div>
              </div>

              {/* Status Filter */}
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-gray-700">Status:</span>
                <div className="flex gap-2">
                  {(['all', 'not_started', 'in_progress', 'completed'] as const).map((status) => (
                    <button
                      key={status}
                      onClick={() => setStatusFilter(status)}
                      className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                        statusFilter === status
                          ? 'bg-primary-100 text-primary-700'
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      }`}
                    >
                      {status === 'all' ? 'All' : status.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                    </button>
                  ))}
                </div>
              </div>

              {/* Sort */}
              <div className="flex items-center gap-2 ml-auto">
                <span className="text-sm font-medium text-gray-700">Sort by:</span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  className="px-3 py-1.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/20"
                >
                  <option value="recent">Recently Viewed</option>
                  <option value="title">Title</option>
                  <option value="progress">Progress</option>
                  <option value="duration">Duration</option>
                </select>
              </div>
            </div>
          )}
        </div>

        {/* Results Count */}
        <p className="text-sm text-gray-500 mb-4">
          {filteredCourses.length} course{filteredCourses.length !== 1 ? 's' : ''} found
        </p>

        {/* Courses Grid/List */}
        {filteredCourses.length === 0 ? (
          <div className="text-center py-16">
            <BookOpen className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No courses found</h3>
            <p className="text-gray-500 mb-6">Try adjusting your filters or search query</p>
            <Link to ="/upload" data-nav="upload">
              <Button>Upload a new PDF</Button>
            </Link>
          </div>
        ) : viewMode === 'grid' ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCourses.map((course) => (
              <CourseCard key={course.id} course={course} formatDuration={formatDuration} />
            ))}
          </div>
        ) : (
          <div className="space-y-4">
            {filteredCourses.map((course) => (
              <CourseListItem key={course.id} course={course} formatDuration={formatDuration} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

function CourseCard({ course, formatDuration }: { course: typeof mockCourses[0]; formatDuration: (m: number) => string }) {
  const difficultyColors = {
    beginner: 'bg-green-100 text-green-700',
    intermediate: 'bg-amber-100 text-amber-700',
    advanced: 'bg-red-100 text-red-700',
  };

  const statusLabels = {
    not_started: 'Not Started',
    in_progress: 'In Progress',
    completed: 'Completed',
  };

  return (
    <Link to={`/course/${course.id}`} data-nav="course" className="group">
      <Card className="!p-0 overflow-hidden hover:shadow-soft-lg transition-all">
        {/* Thumbnail */}
        <div className="relative aspect-video">
          <img
            src={course.thumbnail}
            alt={course.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
            <div className="w-14 h-14 rounded-full bg-white/90 flex items-center justify-center shadow-lg">
              <Play className="w-6 h-6 text-primary-600 ml-1" />
            </div>
          </div>
          <div className="absolute top-3 left-3 flex gap-2">
            <span className={`px-2 py-1 rounded-lg text-xs font-medium ${difficultyColors[course.difficulty]}`}>
              {course.difficulty.charAt(0).toUpperCase() + course.difficulty.slice(1)}
            </span>
          </div>
          <div className="absolute bottom-3 right-3">
            <span className="flex items-center gap-1 text-white text-xs font-medium bg-black/50 backdrop-blur-sm rounded-lg px-2 py-1">
              <Clock className="w-3 h-3" />
              {formatDuration(course.total_duration_minutes)}
            </span>
          </div>
        </div>

        {/* Content */}
        <div className="p-5">
          <h3 className="font-bold text-gray-900 mb-1 line-clamp-1 group-hover:text-primary-600 transition-colors">
            {course.title}
          </h3>
          <p className="text-sm text-gray-500 line-clamp-2 mb-4">{course.description}</p>

          <div className="flex items-center gap-4 text-sm text-gray-500 mb-4">
            <span className="flex items-center gap-1">
              <BookOpen className="w-4 h-4" />
              {course.lectures_count} lectures
            </span>
            <span>{course.sections_count} sections</span>
          </div>

          {/* Progress */}
          {course.status !== 'not_started' && (
            <div className="mb-4">
              <div className="flex items-center justify-between text-sm mb-1">
                <span className="text-gray-600">{statusLabels[course.status]}</span>
                <span className="font-medium text-gray-900">{course.progress_percent}%</span>
              </div>
              <LinearProgress
                value={course.progress_percent}
                colorClass={course.status === 'completed' ? 'from-green-500 to-green-600' : 'from-primary-500 to-secondary-500'}
              />
            </div>
          )}

          {/* Last viewed */}
          {course.last_lecture_title && (
            <p className="text-xs text-gray-500 truncate">
              Last: {course.last_lecture_title}
            </p>
          )}
        </div>
      </Card>
    </Link>
  );
}

function CourseListItem({ course, formatDuration }: { course: typeof mockCourses[0]; formatDuration: (m: number) => string }) {
  const difficultyColors = {
    beginner: 'bg-green-100 text-green-700',
    intermediate: 'bg-amber-100 text-amber-700',
    advanced: 'bg-red-100 text-red-700',
  };

  const statusLabels = {
    not_started: 'Not Started',
    in_progress: 'In Progress',
    completed: 'Completed',
  };

  return (
    <Link to={`/course/${course.id}`} data-nav="course" className="block">
      <Card className="flex gap-6 hover:shadow-soft-lg transition-all">
        {/* Thumbnail */}
        <div className="w-48 flex-shrink-0">
          <div className="relative aspect-video rounded-xl overflow-hidden">
            <img
              src={course.thumbnail}
              alt={course.title}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
              <div className="w-12 h-12 rounded-full bg-white/90 flex items-center justify-center shadow-lg">
                <Play className="w-5 h-5 text-primary-600 ml-0.5" />
              </div>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-4 mb-2">
            <div>
              <h3 className="font-bold text-gray-900 text-lg hover:text-primary-600 transition-colors">
                {course.title}
              </h3>
              <p className="text-sm text-gray-500 line-clamp-1 mt-1">{course.description}</p>
            </div>
            <span className={`px-3 py-1 rounded-lg text-xs font-medium flex-shrink-0 ${difficultyColors[course.difficulty]}`}>
              {course.difficulty.charAt(0).toUpperCase() + course.difficulty.slice(1)}
            </span>
          </div>

          <div className="flex items-center gap-6 text-sm text-gray-500 mb-3">
            <span className="flex items-center gap-1">
              <BookOpen className="w-4 h-4" />
              {course.lectures_count} lectures
            </span>
            <span>{course.sections_count} sections</span>
            <span className="flex items-center gap-1">
              <Clock className="w-4 h-4" />
              {formatDuration(course.total_duration_minutes)}
            </span>
          </div>

          {/* Progress */}
          <div className="flex items-center gap-4">
            <div className="flex-1 max-w-xs">
              <LinearProgress
                value={course.progress_percent}
                colorClass={course.status === 'completed' ? 'from-green-500 to-green-600' : 'from-primary-500 to-secondary-500'}
              />
            </div>
            <span className="text-sm font-medium text-gray-900">
              {course.status === 'not_started' ? statusLabels[course.status] : `${course.progress_percent}%`}
            </span>
          </div>

          {course.last_lecture_title && (
            <p className="text-xs text-gray-500 mt-2">
              Last viewed: {course.last_lecture_title}
            </p>
          )}
        </div>
      </Card>
    </Link>
  );
}
