import React, { useEffect, useRef, useState } from 'react';
import { CheckCircle2, FileText, ShieldCheck, Upload, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { gsap, prefersReducedMotion } from '../utils/gsapMotion';

export const PrescriptionModal = () => {
  const { isPrescriptionModalOpen, setIsPrescriptionModalOpen, uploadPrescription } =
    useStore();
  const [fileName, setFileName] = useState('');
  const [fileSize, setFileSize] = useState('');
  const [doctorName, setDoctorName] = useState('');
  const [notes, setNotes] = useState('');
  const [submitted, setSubmitted] = useState(false);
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
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    const kb = Math.max(12, Math.round(file.size / 1024));
    setFileSize(kb >= 1024 ? `${(kb / 1024).toFixed(1)} MB` : `${kb} KB`);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!fileName) return;
    uploadPrescription({
      fileName,
      fileSize: fileSize || '340 KB',
      doctorName,
      notes,
    });
    setSubmitted(true);
    window.setTimeout(() => {
      setSubmitted(false);
      setFileName('');
      setFileSize('');
      setDoctorName('');
      setNotes('');
      setIsPrescriptionModalOpen(false);
    }, 1200);
  };

  return (
    <div
      ref={backdropRef}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F172A]/50 backdrop-blur-xs"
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
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#E2E8F0]">
          <div>
            <h2 className="text-xl font-bold text-[#0F172A]">Upload Doctor Prescription</h2>
            <p className="text-xs text-[#64748B] mt-1">
              Reviewed confidentially by a licensed MediFlow pharmacist prior to dispensing.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIsPrescriptionModalOpen(false)}
            aria-label="Close prescription upload"
            className="w-8 h-8 rounded-full hover:bg-[#F8FAFC] flex items-center justify-center text-[#64748B] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {submitted ? (
          <div className="py-10 text-center space-y-3">
            <div className="w-12 h-12 rounded-full bg-[#DCFCE7] text-[#16A34A] flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-[#0F172A]">Prescription Uploaded</h3>
            <p className="text-sm text-[#64748B]">
              Saved to your MediFlow account and linked to prescription items in your cart.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <label className="block border-2 border-dashed border-[#2563EB]/35 bg-[#EFF6FF]/60 hover:bg-[#EFF6FF] rounded-xl p-6 text-center cursor-pointer transition-colors">
              <input
                type="file"
                accept=".jpg,.jpeg,.png,.pdf"
                onChange={handleFileChange}
                className="sr-only"
              />
              {fileName ? (
                <div className="flex flex-col items-center gap-1.5">
                  <FileText className="w-8 h-8 text-[#2563EB]" />
                  <span className="text-sm font-semibold text-[#0F172A]">{fileName}</span>
                  <span className="text-xs text-[#64748B]">{fileSize} · Click to replace</span>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-2">
                  <Upload className="w-8 h-8 text-[#2563EB]" />
                  <span className="text-sm font-semibold text-[#0F172A]">
                    Select prescription photo or PDF
                  </span>
                  <span className="text-xs text-[#64748B]">
                    Accepted formats: JPG, PNG, PDF (max 10 MB)
                  </span>
                </div>
              )}
            </label>

            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                Prescribing Doctor Name (Optional)
              </label>
              <input
                type="text"
                value={doctorName}
                onChange={(e) => setDoctorName(e.target.value)}
                placeholder="e.g., Dr. Kamran Siddiqui"
                className="w-full h-11 px-3.5 rounded-xl border border-[#E2E8F0] text-sm focus:border-[#2563EB] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                Dispensing Notes for Pharmacist (Optional)
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g., Refill for 30 days, preferred delivery time"
                className="w-full p-3 rounded-xl border border-[#E2E8F0] text-sm focus:border-[#2563EB] focus:outline-none"
              />
            </div>

            <div className="flex items-start gap-2 text-xs text-[#64748B] bg-[#F8FAFC] p-3 rounded-xl">
              <ShieldCheck className="w-4 h-4 text-[#16A34A] shrink-0 mt-0.5" />
              <span>
                Prescription must display patient name, doctor signature, dosage, and valid issue date.
              </span>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setIsPrescriptionModalOpen(false)}
                className="px-4 h-11 rounded-xl border border-[#E2E8F0] text-sm font-semibold text-[#0F172A] hover:bg-[#F8FAFC] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={!fileName}
                className="px-5 h-11 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] disabled:bg-slate-200 disabled:text-slate-500 text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                Submit Prescription
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
