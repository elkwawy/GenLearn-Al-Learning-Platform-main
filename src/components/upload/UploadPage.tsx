import { useState, useCallback, useRef } from 'react';
import {
  Upload as UploadIcon,
  FileText,
  Brain,
  Video,
  FileQuestion,
  Sparkles,
  CheckCircle2,
  Loader2,
  ChevronRight,
  Zap,
  ArrowLeft,
} from 'lucide-react';
import { Button, Card, Badge } from '../ui';
import { Link } from 'react-router-dom';

type ProcessingStage = 'idle' | 'uploading' | 'extracting' | 'structuring' | 'generating_videos' | 'generating_quizzes' | 'finalizing' | 'complete';

interface StageInfo {
  id: ProcessingStage;
  label: string;
  description: string;
  icon: typeof UploadIcon;
}

const stages: StageInfo[] = [
  { id: 'uploading', label: 'Uploading', description: 'Securing your document...', icon: UploadIcon },
  { id: 'extracting', label: 'Extracting Content', description: 'AI is reading your document...', icon: FileText },
  { id: 'structuring', label: 'Generating Structure', description: 'Building course outline...', icon: Brain },
  { id: 'generating_videos', label: 'Creating Videos', description: 'AI is generating video lectures...', icon: Video },
  { id: 'generating_quizzes', label: 'Generating Quizzes', description: 'Creating intelligent quizzes...', icon: FileQuestion },
  { id: 'finalizing', label: 'Finalizing Course', description: 'Putting everything together...', icon: Sparkles },
];

export default function UploadPage() {
  const [isDragOver, setIsDragOver] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [processingStage, setProcessingStage] = useState<ProcessingStage>('idle');
  const [stageProgress, setStageProgress] = useState<Record<ProcessingStage, number>>({
    idle: 0,
    uploading: 0,
    extracting: 0,
    structuring: 0,
    generating_videos: 0,
    generating_quizzes: 0,
    finalizing: 0,
    complete: 100,
  });
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  }, []);

  const processFile = useCallback((uploadedFile: File) => {
    setFile(uploadedFile);

    // Simulate processing stages
    const stageSequence: ProcessingStage[] = ['uploading', 'extracting', 'structuring', 'generating_videos', 'generating_quizzes', 'finalizing'];

    stageSequence.forEach((stage, stageIndex) => {
      // Start stage
      setTimeout(() => {
        setProcessingStage(stage);
        setStageProgress(prev => ({ ...prev, [stage]: 0 }));

        // Progress through stage
        let progress = 0;
        const progressInterval = setInterval(() => {
          progress += Math.random() * 15 + 5;
          if (progress >= 100) {
            progress = 100;
            clearInterval(progressInterval);
            setStageProgress(prev => ({ ...prev, [stage]: 100 }));

            // Move to next stage or complete
            if (stageIndex === stageSequence.length - 1) {
              setTimeout(() => setProcessingStage('complete'), 500);
            }
          } else {
            setStageProgress(prev => ({ ...prev, [stage]: Math.min(progress, 95) }));
          }
        }, 200);
      }, stageIndex * 3000);
    });
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);

    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile && droppedFile.type === 'application/pdf') {
      processFile(droppedFile);
    }
  }, [processFile]);

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      processFile(selectedFile);
    }
  }, [processFile]);

  const currentStageIndex = stages.findIndex(s => s.id === processingStage);
  const overallProgress = currentStageIndex >= 0
    ? ((currentStageIndex * 100 + stageProgress[processingStage]) / (stages.length * 100)) * 100
    : 0;

  const resetUpload = () => {
    setFile(null);
    setProcessingStage('idle');
    setStageProgress({
      idle: 0,
      uploading: 0,
      extracting: 0,
      structuring: 0,
      generating_videos: 0,
      generating_quizzes: 0,
      finalizing: 0,
      complete: 100,
    });
  };

  return (
    <div className="min-h-screen bg-[#FAFAFC] relative overflow-hidden">
      {/* Background Effects */}
      <div className="absolute inset-0 grid-pattern opacity-30" />
      <div className="absolute inset-0 dot-pattern opacity-20" />
      <div className="floating-orb w-96 h-96 bg-primary-400 top-0 right-0 opacity-20" />
      <div className="floating-orb w-80 h-80 bg-secondary-400 bottom-0 left-0 opacity-20" style={{ animationDelay: '3s' }} />

      {/* Top Bar */}
      <header className="relative z-10 bg-white/80 backdrop-blur-xl border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link to="/dashboard" data-nav="dashboard">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="w-4 h-4" />
                Back
              </Button>
            </Link>
          </div>
          <Link to="/landing" data-nav="landing" className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-secondary-500 flex items-center justify-center">
              <Zap className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold text-gray-900">GenLearn</span>
          </Link>
          <div className="w-20" />
        </div>
      </header>

      <main className="relative z-10 max-w-6xl mx-auto px-6 py-12">
        {/* Idle State - Upload Area */}
        {processingStage === 'idle' && (
          <div className="max-w-2xl mx-auto">
            <div className="text-center mb-12">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary-50 border border-primary-100 mb-6">
                <UploadIcon className="w-4 h-4 text-primary-500" />
                <span className="text-sm font-medium text-primary-700">Upload Your Document</span>
              </div>
              <h1 className="text-4xl lg:text-5xl font-extrabold text-gray-900 mb-4">
                Transform Your PDF Into a{' '}
                <span className="text-gradient-animated">Complete Course</span>
              </h1>
              <p className="text-lg text-gray-600 max-w-xl mx-auto">
                Upload any scientific textbook, research paper, or PDF. Our AI will create video lectures, quizzes, and learning materials in minutes.
              </p>
            </div>

            {/* Drop Zone */}
            <div
              className={`relative border-3 border-dashed rounded-3xl p-12 text-center transition-all duration-300 cursor-pointer group ${isDragOver
                  ? 'border-primary-400 bg-primary-50 scale-[1.02]'
                  : 'border-gray-200 bg-white hover:border-primary-300 hover:bg-gray-50'
                }`}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf"
                className="hidden"
                onChange={handleFileSelect}
              />

              {/* Upload Animation */}
              <div className="w-24 h-24 mx-auto mb-6 relative">
                <div className={`absolute inset-0 rounded-2xl bg-gradient-to-br from-primary-500 to-secondary-500 opacity-20 ${isDragOver ? 'animate-pulse' : ''}`} />
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className={`w-16 h-16 rounded-xl bg-gradient-to-br from-primary-500 to-secondary-500 flex items-center justify-center transition-transform group-hover:scale-110 ${isDragOver ? 'animate-float' : ''}`}>
                    <UploadIcon className="w-7 h-7 text-white" />
                  </div>
                </div>
              </div>

              <h3 className="text-xl font-bold text-gray-900 mb-2">
                {isDragOver ? 'Drop your PDF here' : 'Drag & drop your PDF'}
              </h3>
              <p className="text-gray-500 mb-6">or click to browse from your computer</p>

              <Button className="pointer-events-none">
                <UploadIcon className="w-5 h-5" />
                Select PDF File
              </Button>

              <p className="text-sm text-gray-400 mt-4">
                Supports: PDF files up to 100MB
              </p>
            </div>

            {/* Tips */}
            <div className="mt-8 grid sm:grid-cols-3 gap-4">
              {[
                { icon: FileText, title: 'Textbooks', desc: 'Any scientific textbook works great' },
                { icon: Brain, title: 'Research Papers', desc: 'Transform papers into courses' },
                { icon: FileQuestion, title: 'Lecture Notes', desc: 'Convert notes to interactive content' },
              ].map((tip, i) => (
                <div key={i} className="bg-white rounded-2xl p-4 border border-gray-100">
                  <tip.icon className="w-5 h-5 text-primary-500 mb-2" />
                  <p className="font-medium text-gray-900">{tip.title}</p>
                  <p className="text-sm text-gray-500">{tip.desc}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Processing State */}
        {processingStage !== 'idle' && processingStage !== 'complete' && (
          <div className="max-w-3xl mx-auto">
            {/* File Info */}
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-xl bg-red-100 flex items-center justify-center">
                  <FileText className="w-7 h-7 text-red-600" />
                </div>
                <div>
                  <p className="font-semibold text-gray-900">{file?.name || 'Document.pdf'}</p>
                  <p className="text-sm text-gray-500">{file ? `${(file.size / 1024 / 1024).toFixed(2)} MB` : 'Processing...'}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                <span className="text-sm font-medium text-green-600">Processing</span>
              </div>
            </div>

            {/* Main Processing Visualization */}
            <Card className="!p-0 overflow-hidden mb-8">
              <div className="p-8 bg-gradient-to-br from-primary-500/5 to-secondary-500/5">
                {/* AI Visualization */}
                <div className="relative w-48 h-48 mx-auto mb-8">
                  {/* Outer Ring */}
                  <div className="absolute inset-0 rounded-full border-4 border-primary-100 animate-spin-slow" />
                  {/* Middle Ring */}
                  <div className="absolute inset-4 rounded-full border-4 border-primary-200 animate-spin-slow" style={{ animationDirection: 'reverse' }} />
                  {/* Inner Ring */}
                  <div className="absolute inset-8 rounded-full border-4 border-dashed border-primary-300 animate-spin-slow" />

                  {/* Center Icon */}
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary-500 to-secondary-500 flex items-center justify-center shadow-glow-lg animate-pulse">
                      <Brain className="w-10 h-10 text-white" />
                    </div>
                  </div>

                  {/* Floating Particles */}
                  {[...Array(8)].map((_, i) => (
                    <div
                      key={i}
                      className="absolute w-3 h-3 rounded-full bg-primary-400 animate-float"
                      style={{
                        top: `${50 + 40 * Math.cos((i * Math.PI * 2) / 8)}%`,
                        left: `${50 + 40 * Math.sin((i * Math.PI * 2) / 8)}%`,
                        animationDelay: `${i * 0.2}s`,
                        opacity: 0.6,
                      }}
                    />
                  ))}
                </div>

                {/* Current Stage */}
                <div className="text-center">
                  <div className="flex items-center justify-center gap-2 mb-2">
                    {(() => {
                      const stage = stages.find(s => s.id === processingStage);
                      if (!stage) return null;
                      return (
                        <>
                          <Loader2 className="w-5 h-5 text-primary-500 animate-spin" />
                          <span className="text-xl font-bold text-gray-900">{stage.label}</span>
                        </>
                      );
                    })()}
                  </div>
                  <p className="text-gray-500">
                    {stages.find(s => s.id === processingStage)?.description}
                  </p>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="px-8 py-4 bg-white border-t border-gray-100">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-700">Overall Progress</span>
                  <span className="text-lg font-bold text-primary-600">{Math.round(overallProgress)}%</span>
                </div>
                <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-primary-500 to-secondary-500 rounded-full transition-all duration-500"
                    style={{ width: `${overallProgress}%` }}
                  />
                </div>
                <p className="text-sm text-gray-500 mt-3">
                  Estimated time remaining: {Math.ceil((100 - overallProgress) / 10)} minutes
                </p>
              </div>
            </Card>

            {/* Stage Timeline */}
            <div className="relative">
              <div className="absolute top-6 left-6 right-6 h-0.5 bg-gray-100" />
              <div className="grid grid-cols-6 gap-4">
                {stages.map((stage) => {
                  const isActive = stage.id === processingStage;
                  const isComplete = stageProgress[stage.id] === 100;
                  const StageIcon = stage.icon;

                  return (
                    <div key={stage.id} className="relative">
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center relative z-10 mx-auto ${isComplete
                          ? 'bg-gradient-to-br from-primary-500 to-secondary-500 shadow-glow'
                          : isActive
                            ? 'bg-white border-2 border-primary-300 shadow-soft'
                            : 'bg-white border-2 border-gray-200'
                        }`}>
                        {isComplete ? (
                          <CheckCircle2 className="w-6 h-6 text-white" />
                        ) : isActive ? (
                          <Loader2 className="w-5 h-5 text-primary-500 animate-spin" />
                        ) : (
                          <StageIcon className="w-5 h-5 text-gray-400" />
                        )}
                      </div>
                      <p className={`text-xs font-medium mt-3 text-center ${isActive || isComplete ? 'text-gray-900' : 'text-gray-400'
                        }`}>
                        {stage.label.split(' ')[0]}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Complete State */}
        {processingStage === 'complete' && (
          <div className="max-w-2xl mx-auto text-center">
            <div className="mb-8 relative inline-block">
              <div className="w-32 h-32 rounded-full bg-gradient-to-br from-green-400 to-green-600 flex items-center justify-center mx-auto shadow-glow-lg animate-scale-in">
                <CheckCircle2 className="w-16 h-16 text-white" />
              </div>
              {/* Particle effects */}
              {[...Array(12)].map((_, i) => (
                <div
                  key={i}
                  className="absolute w-2 h-2 rounded-full bg-green-400 animate-fade-in"
                  style={{
                    top: `${50 + 50 * Math.cos((i * Math.PI * 2) / 12)}%`,
                    left: `${50 + 50 * Math.sin((i * Math.PI * 2) / 12)}%`,
                    animationDelay: `${i * 0.1}s`,
                  }}
                />
              ))}
            </div>

            <h2 className="text-3xl font-extrabold text-gray-900 mb-4 animate-slide-up">
              Your Course is Ready!
            </h2>
            <p className="text-lg text-gray-600 mb-8 animate-slide-up" style={{ animationDelay: '0.1s' }}>
              AI has successfully transformed your PDF into an interactive learning experience.
            </p>

            <div className="bg-white rounded-3xl border border-gray-100 shadow-soft text-left overflow-hidden mb-8 animate-slide-up" style={{ animationDelay: '0.2s' }}>
              <div className="p-6 flex gap-4">
                <div className="w-20 h-20 rounded-xl bg-gradient-to-br from-primary-500 to-secondary-500 flex items-center justify-center flex-shrink-0">
                  <Video className="w-8 h-8 text-white" />
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-gray-900 mb-1">{file?.name.replace('.pdf', '') || 'Course'}</h3>
                  <p className="text-gray-500 text-sm mb-3">Generated from your uploaded document</p>
                  <div className="flex items-center gap-4 text-sm">
                    <Badge variant="primary">12 Lectures</Badge>
                    <Badge variant="secondary">4h 30m</Badge>
                    <Badge variant="success">8 Quizzes</Badge>
                  </div>
                </div>
              </div>
              <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 flex items-center justify-between">
                <span className="text-sm text-gray-500">Ready to start learning</span>
                <Link to="/course" data-nav="course">
                  <Button size="sm">
                    Start Course <ChevronRight className="w-4 h-4" />
                  </Button>
                </Link>
              </div>
            </div>

            <div className="flex gap-4 justify-center animate-fade-in" style={{ animationDelay: '0.3s' }}>
              <Button variant="secondary" onClick={resetUpload}>
                Upload Another PDF
              </Button>
              <Link to="/dashboard" data-nav="dashboard">
                <Button>
                  Go to Dashboard
                </Button>
              </Link>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

