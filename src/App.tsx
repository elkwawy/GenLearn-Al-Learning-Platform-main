import { useEffect } from 'react';
import { AuthProvider } from './hooks/useAuth';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';

// Landing Page Components
import { Header, Hero, TrustedBy, HowItWorks, Features, SampleCourses, Statistics, Testimonials, FAQ, Footer } from './components/landing';

// Auth Pages
import { SignInPage, SignUpPage, ForgotPasswordPage, ResetPasswordPage } from './components/auth';

// Main Pages
import Dashboard from './components/dashboard/Dashboard';
import { CoursesPage } from './components/courses';
import UploadPage from './components/upload/UploadPage';
import { LecturePlayerPage } from './components/lecture';
import { QuizPage } from './components/quiz';
import CourseDetailsPage from './components/course/CourseDetailsPage';
import ProfilePage from './components/profile/ProfilePage';

// Static Pages
import { AboutPage, ContactPage, PrivacyPage, TermsPage, NotFoundPage } from './components/static';

// Certificate
import { CertificatePage } from './components/certificate';

// Chatbot
import { AIChatbot } from './components/chatbot';
import ScrollToTop from './components/ScrollToTop';

function LandingPage() {
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      const target = e.target as HTMLAnchorElement;
      if (target.tagName === 'A' && target.getAttribute('href')?.startsWith('#') && !target.getAttribute('href')?.startsWith('#!/')) {
        const id = target.getAttribute('href')?.slice(1);
        const element = document.getElementById(id || '');
        if (element) {
          e.preventDefault();
          element.scrollIntoView({ behavior: 'smooth' });
        }
      }
    };

    document.addEventListener('click', handleClick);
    return () => document.removeEventListener('click', handleClick);
  }, []);

  return (
    <div className="min-h-screen bg-[#FAFAFC]">
      <Header />
      <Hero />
      <TrustedBy />
      <HowItWorks />
      <Features />
      <SampleCourses />
      <Statistics />
      <Testimonials />
      <FAQ />
      <Footer />
    </div>
  );
}

function AppContent() {
  const location = useLocation();

  // Pages that should show the chatbot
  const showChatbot = ['dashboard', 'courses', 'course', 'lecture', 'quiz', 'profile'].some(
    path => location.pathname === `/${path}` || location.pathname.startsWith(`/${path}/`)
  );

  return (
    <>
      <Routes>

        <Route path="/" element={<LandingPage />} />
        <Route path="/sign-in" element={<SignInPage />} />
        <Route path="/sign-up" element={<SignUpPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/courses" element={<CoursesPage />} />
        <Route path="/upload" element={<UploadPage />} />
        <Route path="/course" element={<CourseDetailsPage />} />
        <Route path="/course/:id" element={<CourseDetailsPage />} />
        <Route path="/lecture" element={<LecturePlayerPage />} />
        <Route path="/lecture/:id" element={<LecturePlayerPage />} />
        <Route path="/quiz" element={<QuizPage />} />
        <Route path="/quiz/:id" element={<QuizPage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/privacy" element={<PrivacyPage />} />
        <Route path="/terms" element={<TermsPage />} />
        <Route path="/certificate" element={<CertificatePage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
      {showChatbot && <AIChatbot />}
    </>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <ScrollToTop />
        <AppContent />
      </BrowserRouter>
    </AuthProvider>
  );
}

