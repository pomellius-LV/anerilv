import React, { useEffect, useState } from 'react';
import { Language } from '../types';
import { dataService, FeedbackReasonId } from '../services/dataService';
import { ThumbsUp, ThumbsDown, CheckCircle2, Send, X } from 'lucide-react';

interface SiteFeedbackCardProps {
  lang: Language;
  pagePath: string;
}

const REASON_OPTIONS: Array<{
  id: FeedbackReasonId;
  labels: Record<Language, string>;
}> = [
  {
    id: 'hard_to_find_prices',
    labels: {
      lv: 'Grūti atrast cenas',
      ru: 'Сложно найти цены',
      en: 'Hard to find prices'
    }
  },
  {
    id: 'need_more_photos',
    labels: {
      lv: 'Trūkst darbu un rezultātu foto',
      ru: 'Не хватает фото работ',
      en: 'Need more work photos'
    }
  },
  {
    id: 'want_online_booking',
    labels: {
      lv: 'Vēlos tiešsaistes pierakstu',
      ru: 'Нужна онлайн-запись',
      en: 'Want online booking'
    }
  },
  {
    id: 'want_card_payment',
    labels: {
      lv: 'Vēlos apmaksu ar karti',
      ru: 'Хотелось бы оплату картой',
      en: 'Prefer card payment'
    }
  },
  {
    id: 'mobile_navigation',
    labels: {
      lv: 'Neērta lietošana telefonā',
      ru: 'Неудобно с телефона',
      en: 'Mobile navigation'
    }
  },
  {
    id: 'other',
    labels: {
      lv: 'Cits iemesls',
      ru: 'Другое',
      en: 'Other'
    }
  }
];

const COPY: Record<
  Language,
  {
    eyebrow: string;
    question: string;
    subtitle: string;
    yesBtn: string;
    noBtn: string;
    noHeading: string;
    commentLabel: string;
    commentPlaceholder: string;
    validationError: string;
    submitError: string;
    submitBtn: string;
    sendingBtn: string;
    cancelBtn: string;
    thankYesTitle: string;
    thankYesBody: string;
    thankNoTitle: string;
    thankNoBody: string;
    resetBtn: string;
  }
> = {
  lv: {
    eyebrow: 'Jūsu viedoklis palīdz uzlabot vietni',
    question: 'Vai Jums patika mūsu mājaslapa?',
    subtitle: 'Īsa atbilde palīdzēs padarīt cenas, pierakstu un informāciju vēl ērtāku.',
    yesBtn: 'Jā, patika',
    noBtn: 'Nē, var uzlabot',
    noHeading: 'Kas traucēja vai nepatika? (izvēlieties vienu vai vairākus)',
    commentLabel: 'Komentārs vai ieteikums (neobligāti)',
    commentPlaceholder: 'Piemēram, kādu informāciju vai funkciju vēlētos redzēt...',
    validationError: 'Lūdzu, atzīmējiet vismaz vienu iemeslu vai ierakstiet īsu komentāru.',
    submitError: 'Neizdevās nosūtīt atsauksmi. Lūdzu, mēģiniet vēlreiz.',
    submitBtn: 'Nosūtīt atsauksmi',
    sendingBtn: 'Sūta...',
    cancelBtn: 'Atcelt',
    thankYesTitle: 'Paldies par vērtējumu!',
    thankYesBody: 'Priecājamies, ka mūsu mājaslapa Jums šķita ērta un pārskatāma.',
    thankNoTitle: 'Paldies par godīgo atsauksmi!',
    thankNoBody: 'Jūsu ieteikums ir saglabāts — izmantosim to, lai uzlabotu mājaslapu.',
    resetBtn: 'Mainīt atbildi'
  },
  ru: {
    eyebrow: 'Ваше мнение помогает улучшить сайт',
    question: 'Понравился ли вам наш сайт?',
    subtitle: 'Короткий ответ поможет сделать цены, навигацию и запись ещё удобнее.',
    yesBtn: 'Да, всё удобно',
    noBtn: 'Нет, есть замечания',
    noHeading: 'Что мешало или не понравилось? (можно выбрать несколько)',
    commentLabel: 'Комментарий или пожелание (необязательно)',
    commentPlaceholder: 'Напишите, что раздражало или чего не хватило...',
    validationError: 'Выберите хотя бы один вариант или напишите короткий комментарий.',
    submitError: 'Не удалось сохранить отзыв. Попробуйте ещё раз.',
    submitBtn: 'Отправить отзыв',
    sendingBtn: 'Отправка...',
    cancelBtn: 'Отмена',
    thankYesTitle: 'Спасибо за оценку!',
    thankYesBody: 'Рады, что сайт оказался для вас удобным и понятным.',
    thankNoTitle: 'Спасибо за честный отзыв!',
    thankNoBody: 'Мы получили ваш комментарий и учтём его при улучшении сайта.',
    resetBtn: 'Изменить ответ'
  },
  en: {
    eyebrow: 'Help us improve your experience',
    question: 'Did you like our website?',
    subtitle: 'Your quick feedback helps us make prices and salon info clearer.',
    yesBtn: 'Yes, liked it',
    noBtn: 'No, can improve',
    noHeading: 'What felt inconvenient or missing? (select one or more)',
    commentLabel: 'Optional comment or suggestion',
    commentPlaceholder: 'Tell us what bothered you or what you would add...',
    validationError: 'Please choose at least one tag or write a short comment.',
    submitError: 'Could not save feedback right now. Please try again.',
    submitBtn: 'Send feedback',
    sendingBtn: 'Sending...',
    cancelBtn: 'Cancel',
    thankYesTitle: 'Thank you for rating!',
    thankYesBody: 'Glad our website made it easy to explore Salons Aneri.',
    thankNoTitle: 'Thank you for your honest feedback!',
    thankNoBody: 'Your note has been saved and will help us improve the site.',
    resetBtn: 'Change answer'
  }
};

const STORAGE_VOTED_KEY = 'aneri_site_feedback_voted';

const SiteFeedbackCard: React.FC<SiteFeedbackCardProps> = ({ lang, pagePath }) => {
  const copy = COPY[lang] || COPY.lv;

  const [step, setStep] = useState<'prompt' | 'negativeForm' | 'submitted'>('prompt');
  const [submittedVote, setSubmittedVote] = useState<'yes' | 'no' | null>(null);
  const [selectedReasons, setSelectedReasons] = useState<FeedbackReasonId[]>([]);
  const [comment, setComment] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  // Restore gentle state if visitor already voted in this browser
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_VOTED_KEY);
      if (saved === 'yes' || saved === 'no') {
        setSubmittedVote(saved);
        setStep('submitted');
      }
    } catch {
      // Ignore storage access restrictions
    }
  }, []);

  const persistVotedState = (vote: 'yes' | 'no') => {
    try {
      window.localStorage.setItem(STORAGE_VOTED_KEY, vote);
    } catch {
      // Ignore storage errors
    }
  };

  const handlePositiveVote = async () => {
    if (isSubmitting) return;
    setErrorMsg('');
    setIsSubmitting(true);
    const res = await dataService.submitSiteFeedback({
      vote: 'yes',
      reasons: [],
      pagePath,
      lang
    });
    setIsSubmitting(false);

    if (res.ok) {
      persistVotedState('yes');
      setSubmittedVote('yes');
      setStep('submitted');
    } else {
      setErrorMsg(copy.submitError);
    }
  };

  const handleOpenNegativeForm = () => {
    setErrorMsg('');
    setStep('negativeForm');
  };

  const toggleReason = (id: FeedbackReasonId) => {
    setErrorMsg('');
    setSelectedReasons(prev =>
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const handleSubmitNegative = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    const trimmedComment = comment.trim();
    if (selectedReasons.length === 0 && !trimmedComment) {
      setErrorMsg(copy.validationError);
      return;
    }

    setErrorMsg('');
    setIsSubmitting(true);
    const res = await dataService.submitSiteFeedback({
      vote: 'no',
      reasons: selectedReasons,
      comment: trimmedComment || undefined,
      pagePath,
      lang
    });
    setIsSubmitting(false);

    if (res.ok) {
      persistVotedState('no');
      setSubmittedVote('no');
      setStep('submitted');
    } else {
      setErrorMsg(copy.submitError);
    }
  };

  const handleReset = () => {
    try {
      window.localStorage.removeItem(STORAGE_VOTED_KEY);
    } catch {
      // Ignore
    }
    setSubmittedVote(null);
    setSelectedReasons([]);
    setComment('');
    setErrorMsg('');
    setStep('prompt');
  };

  return (
    <section
      aria-label={copy.question}
      className="bg-[#F5F6F8] border-t border-slate-200/90 py-10 md:py-12"
    >
      <div className="container mx-auto px-4 md:px-6 max-w-4xl">
        <div className="bg-white rounded-2xl border border-slate-200/90 px-6 py-6 sm:px-8 sm:py-7">
          {step === 'prompt' && (
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-5">
              <div className="space-y-1">
                <p className="text-[11px] uppercase tracking-[0.22em] text-[#8E1B32] font-semibold">
                  {copy.eyebrow}
                </p>
                <h2 className="text-xl sm:text-2xl font-serif font-semibold text-[#25282E]">
                  {copy.question}
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 font-light">
                  {copy.subtitle}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <button
                  type="button"
                  onClick={handlePositiveVote}
                  disabled={isSubmitting}
                  className="min-h-[44px] px-5 py-2.5 rounded-full bg-[#8E1B32] hover:bg-[#3A3E45] disabled:opacity-60 text-white text-xs font-semibold uppercase tracking-[0.14em] inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <ThumbsUp size={15} />
                  <span>{copy.yesBtn}</span>
                </button>
                <button
                  type="button"
                  onClick={handleOpenNegativeForm}
                  disabled={isSubmitting}
                  className="min-h-[44px] px-5 py-2.5 rounded-full bg-[#F5F6F8] hover:bg-slate-200/80 border border-slate-300 text-[#25282E] text-xs font-semibold uppercase tracking-[0.14em] inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <ThumbsDown size={15} className="text-slate-600" />
                  <span>{copy.noBtn}</span>
                </button>
              </div>
            </div>
          )}

          {step === 'negativeForm' && (
            <form onSubmit={handleSubmitNegative} className="space-y-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-[11px] uppercase tracking-[0.22em] text-[#8E1B32] font-semibold mb-1">
                    {copy.eyebrow}
                  </p>
                  <h2 className="text-lg sm:text-xl font-serif font-semibold text-[#25282E]">
                    {copy.noHeading}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setStep('prompt')}
                  aria-label={copy.cancelBtn}
                  className="min-w-[40px] min-h-[40px] rounded-full text-slate-400 hover:text-[#25282E] hover:bg-slate-100 flex items-center justify-center transition-colors"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="flex flex-wrap gap-2.5">
                {REASON_OPTIONS.map(opt => {
                  const active = selectedReasons.includes(opt.id);
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => toggleReason(opt.id)}
                      className={`min-h-[44px] px-4 py-2 rounded-xl border text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#8E1B32] border-[#8E1B32] text-white'
                          : 'bg-[#F5F6F8] border-slate-200 text-[#25282E] hover:border-[#8E1B32]/50'
                      }`}
                    >
                      {opt.labels[lang] || opt.labels.lv}
                    </button>
                  );
                })}
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="site-feedback-comment"
                  className="block text-xs font-semibold text-slate-600"
                >
                  {copy.commentLabel}
                </label>
                <textarea
                  id="site-feedback-comment"
                  rows={3}
                  maxLength={600}
                  value={comment}
                  onChange={(e) => {
                    setErrorMsg('');
                    setComment(e.target.value);
                  }}
                  placeholder={copy.commentPlaceholder}
                  className="w-full rounded-xl border border-slate-200 bg-[#F5F6F8] px-4 py-3 text-sm text-[#25282E] placeholder:text-slate-400 focus:bg-white focus:outline-none focus:border-[#8E1B32]"
                />
                <div className="text-right text-[11px] text-slate-400 tabular-nums">
                  {comment.length} / 600
                </div>
              </div>

              {errorMsg && (
                <p className="text-xs font-medium text-[#8E1B32]" role="alert">
                  {errorMsg}
                </p>
              )}

              <div className="flex flex-wrap items-center justify-end gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setErrorMsg('');
                    setStep('prompt');
                  }}
                  className="min-h-[44px] px-5 py-2.5 rounded-full border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 text-xs font-semibold uppercase tracking-[0.14em] transition-colors cursor-pointer"
                >
                  {copy.cancelBtn}
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="min-h-[44px] px-6 py-2.5 rounded-full bg-[#8E1B32] hover:bg-[#3A3E45] disabled:opacity-60 text-white text-xs font-semibold uppercase tracking-[0.14em] inline-flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <Send size={14} />
                  <span>{isSubmitting ? copy.sendingBtn : copy.submitBtn}</span>
                </button>
              </div>
            </form>
          )}

          {step === 'submitted' && (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3.5">
                <CheckCircle2 size={20} className="text-[#8E1B32] shrink-0 mt-0.5" />
                <div>
                  <h2 className="text-base sm:text-lg font-serif font-semibold text-[#25282E]">
                    {submittedVote === 'no' ? copy.thankNoTitle : copy.thankYesTitle}
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-600 font-light mt-0.5">
                    {submittedVote === 'no' ? copy.thankNoBody : copy.thankYesBody}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleReset}
                className="self-start sm:self-center text-xs font-semibold text-slate-500 hover:text-[#8E1B32] underline underline-offset-4 transition-colors cursor-pointer shrink-0"
              >
                {copy.resetBtn}
              </button>
            </div>
          )}

          {errorMsg && step === 'prompt' && (
            <p className="text-xs font-medium text-[#8E1B32] mt-3" role="alert">
              {errorMsg}
            </p>
          )}
        </div>
      </div>
    </section>
  );
};

export default SiteFeedbackCard;
