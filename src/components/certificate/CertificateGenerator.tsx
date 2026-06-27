import { Download, Share2, Award, Calendar, Hash } from 'lucide-react';
import { Button, Card } from '../ui';

interface CertificateProps {
  studentName: string;
  courseName: string;
  completionDate: Date;
  certificateId: string;
  instructorName?: string;
}

export function Certificate({ studentName, courseName, completionDate, certificateId, instructorName = 'Dr. Sarah Chen' }: CertificateProps) {

  const formattedDate = completionDate.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <div className="bg-white p-12 rounded-2xl border-4 border-primary-200 shadow-lg max-w-3xl mx-auto">
      {/* Header */}
      <div className="text-center mb-8">
        <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-primary-500 to-secondary-500 flex items-center justify-center mx-auto mb-4">
          <Award className="w-10 h-10 text-white" />
        </div>
        <h1 className="text-4xl font-serif text-gray-900 tracking-wide">Certificate of Completion</h1>
        <p className="text-gray-500 mt-2">This certifies that</p>
      </div>

      {/* Student Name */}
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-primary-600 font-serif">{studentName}</h2>
      </div>

      {/* Course Details */}
      <div className="text-center mb-8">
        <p className="text-gray-600">has successfully completed the course</p>
        <h3 className="text-2xl font-bold text-gray-900 mt-2">{courseName}</h3>
      </div>

      {/* Date and ID */}
      <div className="flex justify-between items-end border-t border-gray-200 pt-6">
        <div className="flex items-center gap-2 text-gray-600">
          <Calendar className="w-4 h-4" />
          <span className="text-sm">{formattedDate}</span>
        </div>
        <div className="flex items-center gap-2 text-gray-600">
          <Hash className="w-4 h-4" />
          <span className="text-sm font-mono">{certificateId}</span>
        </div>
      </div>

      {/* Signature */}
      <div className="mt-6 text-center">
        <div className="inline-block border-t border-primary-400 pt-2 px-8">
          <p className="text-sm text-gray-600">Instructor</p>
          <p className="font-semibold text-gray-900">{instructorName}</p>
        </div>
      </div>

      {/* QR Code placeholder */}
      <div className="absolute bottom-4 right-4 opacity-30">
        <div className="w-16 h-16 bg-gray-900 rounded" style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 4 4'%3E%3Crect fill='white' width='4' height='4'/%3E%3Crect fill='black' x='0' y='0' width='2' height='2'/%3E%3Crect fill='black' x='2' y='2' width='2' height='2'/%3E%3C/svg%3E")`,
          backgroundSize: '4px 4px',
        }} />
      </div>
    </div>
  );
}

export function CertificatePage() {
  const mockCertificate = {
    studentName: 'John Park',
    courseName: 'Quantum Physics Fundamentals',
    completionDate: new Date(),
    certificateId: 'GL-2026-' + Math.random().toString(36).substr(2, 9).toUpperCase(),
  };

  const handleDownload = () => {
    // In production, this would generate a PDF
    alert('Certificate download would be triggered here. In production, use a library like html2canvas or a server-side PDF generator.');
  };

  return (
    <div className="min-h-screen bg-[#FAFAFC] py-12">
      <div className="max-w-5xl mx-auto px-6">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">Congratulations!</h1>
          <p className="text-gray-600 mb-6">You've completed the course! Download your certificate below.</p>
          <div className="flex justify-center gap-4">
            <Button onClick={handleDownload}>
              <Download className="w-4 h-4" />
              Download Certificate
            </Button>
            <Button variant="secondary">
              <Share2 className="w-4 h-4" />
              Share on LinkedIn
            </Button>
          </div>
        </div>

        <div className="relative" style={{ transform: 'scale(0.9)', transformOrigin: 'top center' }}>
          <Certificate {...mockCertificate} />
        </div>

        {/* Verification Info */}
        <Card className="mt-8 text-center">
          <p className="text-sm text-gray-600">
            Certificate ID: <code className="font-mono text-gray-900">{mockCertificate.certificateId}</code>
          </p>
          <p className="text-sm text-gray-500 mt-2">
            Verify authenticity at <code className="text-primary-600">genlearn.ai/verify/{mockCertificate.certificateId}</code>
          </p>
        </Card>
      </div>
    </div>
  );
}
