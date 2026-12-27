import { useEffect, useState } from 'react';

import { Link, useFetcher } from 'react-router';
import { toast } from 'sonner';
import { useRevokeBlobUrlsOnUnmount, useTicketSurvey } from '~/hooks/use-ticket-survey';
import { buildTicketSubmissionFormData, revokeBlobUrls } from '~/lib/ticket-form';
import { createTicket, handleSurveyAction } from '~/lib/ticket.server';
import { extractTicketAttachments } from '~/lib/upload.server';
import { INITIAL_IDENTITY_DATA, complaintStepSchema, identityStepSchema } from '~/schema/form';

import { buildSeoMeta, resolveSiteOrigin } from '@/lib/seo';

import { FeedbackAlertDialog } from '@/components/aspiration/feedback-alert-dialog';
import { FormStepper } from '@/components/aspiration/form-stepper';
import { IdentityStep } from '@/components/aspiration/identity-step';
import { PublicComplaintStep } from '@/components/aspiration/public-complaint-step';
import { SubmissionSuccessCard } from '@/components/aspiration/submission-success-card';

import type { IdentityFormData, PublicComplaintFormData } from '@/types/aspiration';

import { APP_NAME } from '@/constants/index';
import { TAPIN_CENTER } from '@/constants/tapin';

import { ArrowLeft, Landmark } from 'lucide-react';

import type { Route } from './+types/complaint';

export const meta: Route.MetaFunction = ({ matches }) =>
  buildSeoMeta({
    title: `Formulir Aduan Masyarakat - ${APP_NAME}`,
    description:
      'Layanan resmi pengaduan masyarakat untuk pengawasan Komisi DPRD dan Pemerintah Kabupaten Tapin.',
    path: '/form/complaint',
    origin: resolveSiteOrigin(matches),
  });

export async function action({ request }: Route.ActionArgs) {
  const formData = await request.formData();
  const intent = formData.get('intent');

  if (intent === 'submit_survey') {
    return handleSurveyAction(formData);
  }

  // Primary action: Create public complaint ticket
  let identityData: unknown;
  let complaintData: unknown;

  try {
    identityData = JSON.parse(String(formData.get('identityData') || '{}'));
    complaintData = JSON.parse(String(formData.get('complaintData') || '{}'));
  } catch {
    return Response.json(
      { success: false, error: 'Format data formulir tidak valid.' },
      { status: 400 }
    );
  }

  const identityParsed = identityStepSchema.safeParse(identityData);
  if (!identityParsed.success) {
    const fieldErrors = identityParsed.error.flatten().fieldErrors;
    return Response.json(
      { success: false, error: 'Data identitas pelapor tidak valid.', fieldErrors },
      { status: 400 }
    );
  }

  const complaintParsed = complaintStepSchema.safeParse(complaintData);
  if (!complaintParsed.success) {
    const fieldErrors = complaintParsed.error.flatten().fieldErrors;
    return Response.json(
      { success: false, error: 'Data keluhan aduan tidak valid.', fieldErrors },
      { status: 400 }
    );
  }

  try {
    const rawComplaint = complaintData as PublicComplaintFormData;
    const rawIdentity = identityData as IdentityFormData;

    const fallbackPhotoUrls = rawComplaint.photos?.map((p) => p.previewUrl) || [];

    const attachments = await extractTicketAttachments(formData, {
      idCardUrl: rawIdentity.idCardPreviewUrl,
      documentUrl: rawComplaint.documentFileName,
      photoUrls: fallbackPhotoUrls,
    });

    if (attachments.errors.length > 0) {
      return Response.json({ success: false, error: attachments.errors[0] }, { status: 400 });
    }

    const { idCardUrl, documentUrl, photos } = attachments;

    const newTicket = await createTicket({
      type: 'masyarakat',
      reporterNik: identityParsed.data.nik,
      reporterName: identityParsed.data.fullName,
      reporterPhone: identityParsed.data.phone,
      reporterEmail: identityParsed.data.email || null,
      reporterAddress: identityParsed.data.ktpAddress,
      idCardUrl,
      kabupaten: 'KABUPATEN TAPIN',
      kecamatan: complaintParsed.data.kecamatan,
      kelurahan: complaintParsed.data.kelurahan,
      alamatLokasi: complaintParsed.data.alamatLokasi,
      latitude: complaintParsed.data.latitude,
      longitude: complaintParsed.data.longitude,
      title: complaintParsed.data.title,
      description: complaintParsed.data.content,
      agency: complaintParsed.data.agency,
      category: complaintParsed.data.category,
      photos,
      documentUrl,
    });

    return Response.json({
      success: true,
      ticketNumber: newTicket.ticketNumber,
    });
  } catch (error) {
    console.error('Failed to register complaint ticket:', error);
    return Response.json(
      {
        success: false,
        error: 'Terjadi kesalahan sistem saat menyimpan tiket aduan. Silakan coba lagi.',
      },
      { status: 500 }
    );
  }
}

export default function FormComplaintPage() {
  const submitFetcher = useFetcher<{
    success: boolean;
    ticketNumber?: string;
    error?: string;
    fieldErrors?: Record<string, string[]>;
  }>();
  const {
    feedbackRating,
    feedbackAspects,
    feedbackComment,
    isSurveySubmitting,
    isSurveySubmitted,
    updateFeedback,
    submitSurvey,
    resetSurvey,
  } = useTicketSurvey();

  // Wizard Step: 1 = Identitas & KTP, 2 = Form Aduan
  const [currentStep, setCurrentStep] = useState<1 | 2>(1);
  const [dismissedTicketNumber, setDismissedTicketNumber] = useState('');

  // Step 1: Data Diri & Tanda Pengenal (KTP)
  const [identityData, setIdentityData] = useState<IdentityFormData>(INITIAL_IDENTITY_DATA);

  // Step 2: Form Aduan Masyarakat ke DPRD Kabupaten Tapin
  const createInitialComplaintData = (): PublicComplaintFormData => ({
    category: '',
    agency: '',
    title: '',
    content: '',
    latitude: TAPIN_CENTER.lat,
    longitude: TAPIN_CENTER.lng,
    alamatLokasi: '',
    kabupaten: 'Kabupaten Tapin',
    kecamatan: '',
    kelurahan: '',
    photos: [],
    documentFileName: '',
    documentFile: null,
  });

  const [complaintData, setComplaintData] = useState<PublicComplaintFormData>(
    createInitialComplaintData
  );

  useRevokeBlobUrlsOnUnmount([
    identityData.idCardPreviewUrl,
    ...(complaintData.photos?.map((p) => p.previewUrl) || []),
  ]);

  const isSubmitting = submitFetcher.state !== 'idle';
  const rawTicketNumber = submitFetcher.data?.ticketNumber || '';
  const ticketNumber =
    rawTicketNumber && rawTicketNumber !== dismissedTicketNumber ? rawTicketNumber : '';
  const isFeedbackDialogOpen = Boolean(ticketNumber) && !isSurveySubmitted;

  useEffect(() => {
    if (submitFetcher.data && !submitFetcher.data.success && submitFetcher.data.error) {
      toast.error('Gagal Mengirim Aduan', {
        description: submitFetcher.data.error,
      });
    }
  }, [submitFetcher.data]);

  const handleIdentityChange = (updates: Partial<IdentityFormData>) => {
    setIdentityData((prev) => ({ ...prev, ...updates }));
  };

  const handleComplaintChange = (updates: Partial<PublicComplaintFormData>) => {
    setComplaintData((prev) => ({ ...prev, ...updates }));
  };

  const handleGoToStepTwo = () => {
    setCurrentStep(2);
    window.scrollTo({ top: 100, behavior: 'smooth' });
    toast.info('Data diri & identitas terverifikasi.', {
      description:
        'Silakan isi rincian keluhan untuk ditindaklanjuti dan diawasi DPRD Kabupaten Tapin.',
    });
  };

  const handleBackToIdentity = () => {
    setCurrentStep(1);
    window.scrollTo({ top: 100, behavior: 'smooth' });
  };

  const handleSubmitMasyarakat = (e: React.FormEvent) => {
    e.preventDefault();
    const payload = buildTicketSubmissionFormData({
      intent: 'create_complaint',
      payloadKey: 'complaintData',
      identityData,
      payloadData: complaintData,
      documentKey: 'documentFile',
      documentFile: complaintData.documentFile,
      photos: complaintData.photos,
    });

    submitFetcher.submit(payload, {
      method: 'post',
      encType: 'multipart/form-data',
    });
  };

  const handleFeedbackSubmit = () => {
    submitSurvey(ticketNumber);
  };

  const handleCreateAnother = () => {
    revokeBlobUrls([
      identityData.idCardPreviewUrl,
      ...(complaintData.photos?.map((p) => p.previewUrl) || []),
    ]);
    setDismissedTicketNumber(rawTicketNumber);
    resetSurvey();
    setCurrentStep(1);
    setIdentityData(INITIAL_IDENTITY_DATA);
    setComplaintData(createInitialComplaintData());
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="py-8 sm:py-12 md:py-16">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        {/* Context Navigation & Switch Link */}
        {!isSurveySubmitted ? (
          <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div className="flex items-center gap-2 text-xs">
              <Link
                to="/"
                className="text-darknavy-900 hover:text-accent-500 inline-flex items-center gap-1.5 font-bold transition-colors"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>Kembali ke Beranda</span>
              </Link>
              <span className="text-slate-300">/</span>
              <span className="font-medium text-slate-500">Aduan Pengawasan Masyarakat</span>
            </div>

            <Link
              to="/form/aspiration"
              className="border-warm-300 inline-flex items-center gap-2 rounded-full border bg-white px-4 py-2 text-xs font-bold text-slate-600 shadow-xs transition-all hover:border-emerald-300 hover:bg-emerald-50/50 hover:text-emerald-700"
            >
              <Landmark className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
              <span>Ingin usulan pokok pikiran dewan? Tulis Aspirasi Dapil &rarr;</span>
            </Link>
          </div>
        ) : null}

        {isSurveySubmitted ? (
          <SubmissionSuccessCard
            type="masyarakat"
            rating={feedbackRating}
            onCreateAnother={handleCreateAnother}
          />
        ) : (
          <>
            {/* Stepper Progress Bar */}
            <FormStepper
              currentStep={currentStep}
              onStepClick={(step) => {
                if (step === 1) handleBackToIdentity();
                else handleGoToStepTwo();
              }}
              reporterName={identityData.fullName}
              canGoToStepTwo={Boolean(identityData.fullName && identityData.nik)}
              stepTwoTitle="Formulir Aduan Masyarakat"
              stepTwoSubtitle="Tujuan Komisi & Pengawasan DPRD Tapin"
            />

            {/* Dynamic Step View */}
            {currentStep === 1 ? (
              <IdentityStep
                data={identityData}
                aspirationType="masyarakat"
                onChange={handleIdentityChange}
                onNext={handleGoToStepTwo}
              />
            ) : (
              <PublicComplaintStep
                data={complaintData}
                onChange={handleComplaintChange}
                onBack={handleBackToIdentity}
                onSubmit={handleSubmitMasyarakat}
                isSubmitting={isSubmitting}
              />
            )}
          </>
        )}

        {/* Post-Form Mandatory Feedback Alert Dialog */}
        <FeedbackAlertDialog
          isOpen={isFeedbackDialogOpen}
          aspirationType="masyarakat"
          rating={feedbackRating}
          aspects={feedbackAspects}
          feedback={feedbackComment}
          isSubmitting={isSurveySubmitting}
          onChange={updateFeedback}
          onSubmit={handleFeedbackSubmit}
        />
      </div>
    </div>
  );
}
