import { useEffect, useRef, useState } from 'react';
import { CheckCircle2, FileText, ShieldCheck, Upload, X } from 'lucide-react';
import { useStore } from '../controllers/StoreController';
import { gsap, prefersReducedMotion } from '../utils/gsapMotion';

export const PrescriptionModal = () => {
  const { isPrescriptionModalOpen, setIsPrescriptionModalOpen, uploadPrescription, user } =
    useStore();
  const [file, setFile] = useState(null);
  const [fileSize, setFileSize] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const backdropRef = useRef(null);
  const cardRef = useRef(null);

  useEffect(() => {
    if (!isPrescriptionModalOpen || prefersReducedMotion()) return;
    if (backdropRef.current) {
      gsap.fromTo(backdropRef.current, { opacity: 0 }, { opacity: 1, duration: 0.2, ease: 'power1.out' });
    }
    if (cardRef.current) {
      gsap.fromTo(
        cardRef.current,
        { y: 18, scale: 0.96, opacity: 0 },
        { y: 0, scale: 1, opacity: 1, duration: 0.25, ease: 'power3.out', clearProps: 'transform,opacity' }
      );
    }
  }, [isPrescriptionModalOpen]);

  if (!isPrescriptionModalOpen) return null;

  const handleFileChange = (e) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;
    if (selectedFile.size > 2 * 1024 * 1024) {
      setError('The prescription must be 2 MB or smaller.');
      setFile(null);
      return;
    }
    if (!['image/jpeg', 'image/png', 'image/webp', 'application/pdf'].includes(selectedFile.type)) {
      setError('Choose a JPG, PNG, WebP, or PDF file.');
      setFile(null);
      return;
    }
    setError('');
    setFile(selectedFile);
    const kb = Math.max(1, Math.round(selectedFile.size / 1024));
    setFileSize(kb >= 1024 ? `${(kb / 1024).toFixed(1)} MB` : `${kb} KB`);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file || !user) return;
    setSubmitting(true);
    setError('');
    try {
      await uploadPrescription(file);
      setSubmitted(true);
      window.setTimeout(() => {
        setSubmitted(false);
        setFile(null);
        setFileSize('');
        setIsPrescriptionModalOpen(false);
      }, 1200);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      ref={backdropRef}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy/50 backdrop-blur-xs"
      onClick={() => setIsPrescriptionModalOpen(false)}
      role="dialog"
      aria-modal="true"
      aria-label="Upload Prescription"
    >
      <div
        ref={cardRef}
        className="bg-white rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-5 sm:p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-border">
          <div>
            <h2 className="text-xl font-bold text-navy">Upload Doctor Prescription</h2>
            <p className="text-xs text-muted mt-1">
              Your file is uploaded privately for pharmacist review and can be attached at checkout.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIsPrescriptionModalOpen(false)}
            aria-label="Close prescription upload"
            className="w-8 h-8 rounded-full hover:bg-canvas flex items-center justify-center text-muted cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {submitted ? (
          <div className="py-10 text-center space-y-3">
            <div className="w-12 h-12 rounded-full bg-green-100 text-success flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-navy">Prescription Uploaded</h3>
            <p className="text-sm text-muted">
              It is ready to attach to prescription items in your cart.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            {!user && (
              <p role="alert" className="rounded-xl bg-amber-50 p-3 text-sm text-amber-800">
                Sign in to upload a prescription.
              </p>
            )}
            {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
            <label className="block border-2 border-dashed border-primary/35 bg-tint/60 hover:bg-tint rounded-xl p-6 text-center cursor-pointer transition-colors">
              <input
                type="file"
                accept=".jpg,.jpeg,.png,.webp,.pdf"
                disabled={!user || submitting}
                onChange={handleFileChange}
                className="sr-only"
              />
              {file ? (
                <div className="flex flex-col items-center gap-1.5">
                  <FileText className="w-8 h-8 text-primary" />
                  <span className="text-sm font-semibold text-navy">{file.name}</span>
                  <span className="text-xs text-muted">{fileSize} · Click to replace</span>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-2">
                  <Upload className="w-8 h-8 text-primary" />
                  <span className="text-sm font-semibold text-navy">
                    Select prescription photo or PDF
                  </span>
                  <span className="text-xs text-muted">
                    Accepted formats: JPG, PNG, WebP, PDF (max 2 MB)
                  </span>
                </div>
              )}
            </label>

            <div className="flex items-start gap-2 text-xs text-muted bg-canvas p-3 rounded-xl">
              <ShieldCheck className="w-4 h-4 text-success shrink-0 mt-0.5" />
              <span>
                Prescription must display patient name, doctor signature, dosage, and valid issue date.
              </span>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setIsPrescriptionModalOpen(false)}
                className="px-4 h-11 rounded-xl border border-border text-sm font-semibold text-navy hover:bg-canvas cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={!file || !user || submitting}
                className="px-5 h-11 rounded-xl bg-primary hover:bg-primary-hover disabled:bg-slate-200 disabled:text-slate-500 text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                {submitting ? 'Uploading…' : 'Submit Prescription'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
