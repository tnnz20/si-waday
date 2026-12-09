import { useEffect, useRef, useState } from 'react';

import { useFetcher } from 'react-router';
import { toast } from 'sonner';
import { revokeBlobUrls } from '~/lib/ticket-form';

import { CSAT_ASPECT_OPTIONS } from '@/constants/aspirations';

/**
 * Revokes preview blob: object URLs on component unmount without touching refs during render.
 */
export function useRevokeBlobUrlsOnUnmount(urls: Array<string | null | undefined>): void {
  const urlsRef = useRef(urls);

  useEffect(() => {
    urlsRef.current = urls;
  }, [urls]);

  useEffect(() => {
    return () => revokeBlobUrls(urlsRef.current);
  }, []);
}

const DEFAULT_SELECTED_ASPECTS = [CSAT_ASPECT_OPTIONS[0], CSAT_ASPECT_OPTIONS[1]];

/**
 * Shared citizen satisfaction survey hook handling submission state,
 * server error handling, and in-page completion state without exposing ticket numbers.
 */
export function useTicketSurvey() {
  const surveyFetcher = useFetcher<{ success: boolean; error?: string }>();
  const prevStateRef = useRef(surveyFetcher.state);
  const pendingTicketRef = useRef('');

  const [feedbackRating, setFeedbackRating] = useState(5);
  const [feedbackAspects, setFeedbackAspects] = useState<string[]>(DEFAULT_SELECTED_ASPECTS);
  const [feedbackComment, setFeedbackComment] = useState('');
  const [clearedSurveyData, setClearedSurveyData] = useState<unknown>(null);

  useEffect(() => {
    const prevState = prevStateRef.current;
    prevStateRef.current = surveyFetcher.state;

    if (prevState !== 'idle' && surveyFetcher.state === 'idle' && pendingTicketRef.current) {
      pendingTicketRef.current = '';

      if (surveyFetcher.data?.success) {
        toast.success('Terima kasih atas penilaian Anda!', {
          description: 'Laporan dan penilaian Anda telah berhasil diterima oleh SI-WADAY.',
        });
      } else {
        toast.error('Gagal Menyimpan Survei', {
          description:
            surveyFetcher.data?.error ||
            'Terjadi kesalahan saat menyimpan ulasan. Silakan coba lagi.',
        });
      }
    }
  }, [surveyFetcher.state, surveyFetcher.data]);

  const submitSurvey = (ticketNumber: string) => {
    if (!ticketNumber || surveyFetcher.state !== 'idle') return;
    pendingTicketRef.current = ticketNumber;
    if (clearedSurveyData !== null) {
      setClearedSurveyData(null);
    }

    const formData = new FormData();
    formData.append('intent', 'submit_survey');
    formData.append('ticketNumber', ticketNumber);
    formData.append('rating', String(feedbackRating));
    formData.append('aspects', JSON.stringify(feedbackAspects));
    formData.append('feedback', feedbackComment);

    surveyFetcher.submit(formData, { method: 'post' });
  };

  const resetSurvey = () => {
    pendingTicketRef.current = '';
    setClearedSurveyData(surveyFetcher.data ?? null);
    setFeedbackRating(5);
    setFeedbackAspects(DEFAULT_SELECTED_ASPECTS);
    setFeedbackComment('');
  };

  return {
    feedbackRating,
    feedbackAspects,
    feedbackComment,
    isSurveySubmitting: surveyFetcher.state !== 'idle',
    isSurveySubmitted: Boolean(
      surveyFetcher.data?.success &&
      surveyFetcher.state === 'idle' &&
      surveyFetcher.data !== clearedSurveyData
    ),
    updateFeedback: (updates: { rating?: number; aspects?: string[]; feedback?: string }) => {
      if (updates.rating !== undefined) setFeedbackRating(updates.rating);
      if (updates.aspects !== undefined) setFeedbackAspects(updates.aspects);
      if (updates.feedback !== undefined) setFeedbackComment(updates.feedback);
    },
    submitSurvey,
    resetSurvey,
  };
}
