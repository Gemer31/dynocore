import { useEffect, useRef, useState } from 'react';
import { CallChannelIcon, MessengerIcon, messengerLabels } from '../icons/MessengerIcon';
import { readUtmParams, trackEvent } from '../../lib/analytics';
import { leadGoals, leadSchema } from '../../lib/forms';
import { siteConfig } from '../../data/site';

type Channel = 'telegram' | 'viber' | 'phone';

type FormValues = {
  brand: string;
  model: string;
  engine: string;
  year: string;
  goal: string;
  phone: string;
  messenger: Channel;
  comment: string;
  consent: boolean;
  website: string;
};

const initialValues: FormValues = {
  brand: '',
  model: '',
  engine: '',
  year: '',
  goal: leadGoals[0],
  phone: '',
  messenger: 'telegram',
  comment: '',
  consent: false,
  website: ''
};

/** DOM order, used to focus the first invalid field. */
const fieldOrder = ['brand', 'model', 'engine', 'year', 'goal', 'phone', 'messenger', 'comment', 'consent'] as const;

const fieldId = (name: string) => `lead-${name}`;
const errorId = (name: string) => `lead-${name}-error`;

const inputClass =
  'focus-ring w-full rounded border border-white/10 bg-ink/70 px-4 py-3 text-base text-text placeholder:text-muted/70 transition-colors focus:border-blue md:text-sm';

export default function LeadForm() {
  const [values, setValues] = useState<FormValues>(initialValues);
  const [utm, setUtm] = useState<Record<string, string>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');
  const [sentChannel, setSentChannel] = useState<Channel>('telegram');
  const successRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setUtm(readUtmParams());
  }, []);

  useEffect(() => {
    if (status === 'success') successRef.current?.focus();
  }, [status]);

  const updateField = (name: keyof FormValues, value: string | boolean) => {
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: '' }));
  };

  const submit = async (event: { preventDefault: () => void }) => {
    event.preventDefault();
    setStatus('loading');
    setMessage('');

    const payload = {
      ...values,
      page: window.location.pathname,
      utm
    };
    const parsed = leadSchema.safeParse(payload);

    if (!parsed.success) {
      const nextErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0]?.toString() ?? 'form';
        nextErrors[key] ??= issue.message;
      }
      setErrors(nextErrors);
      setStatus('error');
      setMessage('Проверьте выделенные поля формы.');
      trackEvent({ name: 'lead_form_validation_error' });

      const firstInvalid = fieldOrder.find((name) => nextErrors[name]);
      if (firstInvalid) document.getElementById(fieldId(firstInvalid))?.focus();
      return;
    }

    try {
      const response = await fetch('/api/lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(parsed.data)
      });
      const data = (await response.json()) as { message?: string };

      if (!response.ok) {
        throw new Error(data.message ?? 'Не удалось отправить заявку');
      }

      setSentChannel(values.messenger);
      setValues(initialValues);
      setErrors({});
      setStatus('success');
      setMessage('Заявка отправлена.');
      trackEvent({ name: 'lead_form_submit', params: { goal: parsed.data.goal } });
    } catch (error) {
      setStatus('error');
      setMessage(error instanceof Error ? error.message : 'Не удалось отправить заявку. Напишите в мессенджер.');
      trackEvent({ name: 'lead_form_error' });
    }
  };

  const describedBy = (name: string, hint?: boolean) =>
    [hint ? `${fieldId(name)}-hint` : '', errors[name] ? errorId(name) : ''].filter(Boolean).join(' ') || undefined;

  const fieldProps = (name: keyof FormValues, hint?: boolean) => ({
    id: fieldId(name),
    'aria-invalid': errors[name] ? (true as const) : undefined,
    'aria-describedby': describedBy(name, hint)
  });

  const fieldError = (name: string) =>
    errors[name] ? (
      <span id={errorId(name)} className="mt-1 block text-sm text-red-300">
        {errors[name]}
      </span>
    ) : null;

  const labelClass = 'block text-sm font-semibold';
  const hintClass = 'mt-1 block text-sm font-normal text-muted';

  const channels: { value: Channel; label: string }[] = [
    { value: 'telegram', label: messengerLabels.telegram },
    { value: 'viber', label: messengerLabels.viber },
    { value: 'phone', label: messengerLabels.phone }
  ];

  const followUp = sentChannel === 'viber' ? { label: 'Написать в Viber', href: siteConfig.messengers.viber } : { label: 'Написать в Telegram', href: siteConfig.messengers.telegram };

  return (
    <div id="lead-form">
      {status === 'success' ? (
        <div ref={successRef} tabIndex={-1} className="panel panel--ticks p-5 outline-none md:p-8" aria-labelledby="lead-success-title">
          <h2 id="lead-success-title" className="text-2xl font-semibold tracking-tight text-text md:text-3xl">
            Заявка отправлена
          </h2>
          <ol className="row-list mt-5">
            <li>
              <span className="tick tick--ok" aria-hidden="true"></span>Посмотрим данные автомобиля и цель обращения.
            </li>
            <li>
              <span className="tick tick--ok" aria-hidden="true"></span>Свяжемся в рабочее время выбранным способом.
            </li>
            <li>
              <span className="tick tick--ok" aria-hidden="true"></span>Уточним, что нужно для диагностики.
            </li>
          </ol>
          <p className="mt-5 text-[0.9375rem] leading-6 text-muted">Если хотите ускорить, можно написать нам самим:</p>
          <a className="btn btn--primary focus-ring mt-3" href={followUp.href} data-analytics-event="messenger_click" data-analytics-label="lead_success_messenger">
            {followUp.label}
          </a>
        </div>
      ) : (
        <form className="panel panel--ticks p-5 md:p-8" onSubmit={submit} noValidate aria-labelledby="lead-form-title">
          <div className="mb-6">
            <h2 id="lead-form-title" className="text-2xl font-semibold tracking-tight text-text md:text-3xl">
              Оставить заявку
            </h2>
            <p className="mt-2 text-sm text-muted">Обязательные поля отмечены звездочкой. Остальное можно уточнить позже.</p>
          </div>

          <input
            className="hidden"
            tabIndex={-1}
            autoComplete="off"
            name="website"
            value={values.website}
            onChange={(event) => updateField('website', event.target.value)}
            aria-hidden="true"
          />

          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className={labelClass} htmlFor={fieldId('brand')}>
                Марка <span aria-hidden="true">*</span>
              </label>
              <input
                {...fieldProps('brand')}
                className={`${inputClass} mt-2`}
                value={values.brand}
                onChange={(event) => updateField('brand', event.target.value)}
                placeholder="BMW"
                autoComplete="off"
                required
              />
              {fieldError('brand')}
            </div>
            <div>
              <label className={labelClass} htmlFor={fieldId('model')}>
                Модель <span aria-hidden="true">*</span>
              </label>
              <input
                {...fieldProps('model')}
                className={`${inputClass} mt-2`}
                value={values.model}
                onChange={(event) => updateField('model', event.target.value)}
                placeholder="X5, A6, Passat"
                autoComplete="off"
                required
              />
              {fieldError('model')}
            </div>
            <div>
              <label className={labelClass} htmlFor={fieldId('engine')}>
                Двигатель <span className="font-normal text-muted">(необязательно)</span>
              </label>
              <input
                {...fieldProps('engine', true)}
                className={`${inputClass} mt-2`}
                value={values.engine}
                onChange={(event) => updateField('engine', event.target.value)}
                placeholder="2.0 TDI, 3.0d, 2.0 TFSI"
                autoComplete="off"
              />
              <span id={`${fieldId('engine')}-hint`} className={hintClass}>
                Можно уточнить позже
              </span>
              {fieldError('engine')}
            </div>
            <div>
              <label className={labelClass} htmlFor={fieldId('year')}>
                Год <span className="font-normal text-muted">(необязательно)</span>
              </label>
              <input
                {...fieldProps('year', true)}
                className={`${inputClass} mt-2`}
                value={values.year}
                onChange={(event) => updateField('year', event.target.value)}
                placeholder="2018"
                inputMode="numeric"
                autoComplete="off"
              />
              <span id={`${fieldId('year')}-hint`} className={hintClass}>
                Можно уточнить позже
              </span>
              {fieldError('year')}
            </div>
            <div className="md:col-span-2">
              <label className={labelClass} htmlFor={fieldId('goal')}>
                Что вас интересует <span aria-hidden="true">*</span>
              </label>
              <select
                {...fieldProps('goal')}
                className={`${inputClass} mt-2`}
                value={values.goal}
                onChange={(event) => updateField('goal', event.target.value)}
                required
              >
                {leadGoals.map((goal) => (
                  <option key={goal} value={goal}>
                    {goal}
                  </option>
                ))}
              </select>
              {fieldError('goal')}
            </div>
            <div>
              <label className={labelClass} htmlFor={fieldId('phone')}>
                Номер телефона <span aria-hidden="true">*</span>
              </label>
              <input
                {...fieldProps('phone', true)}
                className={`${inputClass} mt-2`}
                type="tel"
                autoComplete="tel"
                value={values.phone}
                onChange={(event) => updateField('phone', event.target.value)}
                placeholder="+375 29 000-00-00"
                required
              />
              <span id={`${fieldId('phone')}-hint`} className={hintClass}>
                На него позвоним или напишем в выбранный мессенджер
              </span>
              {fieldError('phone')}
            </div>
            <fieldset className="min-w-0">
              <legend className={labelClass}>
                Как с вами связаться <span aria-hidden="true">*</span>
              </legend>
              <div className="mt-2 flex flex-wrap gap-2">
                {channels.map(({ value, label }, index) => (
                  <label key={value} className="relative cursor-pointer">
                    <input
                      {...(index === 0 ? { id: fieldId('messenger') } : {})}
                      className="peer sr-only"
                      type="radio"
                      name="messenger"
                      value={value}
                      checked={values.messenger === value}
                      onChange={() => updateField('messenger', value)}
                    />
                    <span className="inline-flex h-11 items-center gap-2 rounded border border-white/10 px-3 text-sm font-semibold text-muted transition-colors hover:border-white/20 hover:text-text peer-checked:border-blue peer-checked:bg-blue/15 peer-checked:text-text peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-blue">
                      {value === 'phone' ? <CallChannelIcon className="h-5 w-5 shrink-0" /> : <MessengerIcon messenger={value} className="h-5 w-5 shrink-0" />}
                      {label}
                    </span>
                  </label>
                ))}
              </div>
              {fieldError('messenger')}
            </fieldset>
          </div>

          <div className="mt-4">
            <label className={labelClass} htmlFor={fieldId('comment')}>
              Комментарий <span className="font-normal text-muted">(необязательно)</span>
            </label>
            <textarea
              {...fieldProps('comment')}
              className={`${inputClass} mt-2 min-h-28`}
              value={values.comment}
              onChange={(event) => updateField('comment', event.target.value)}
              placeholder="Симптомы, ошибки, что хотите изменить"
            />
            {fieldError('comment')}
          </div>

          <div className="mt-5 flex gap-3 text-sm leading-6 text-muted">
            <input
              {...fieldProps('consent')}
              className="focus-ring mt-1 h-5 w-5 shrink-0 rounded border-white/20 bg-ink"
              type="checkbox"
              checked={values.consent}
              onChange={(event) => updateField('consent', event.target.checked)}
              required
            />
            <label htmlFor={fieldId('consent')}>
              Согласен на обработку данных для связи по заявке (<a className="underline underline-offset-4 hover:text-text" href="/politika-konfidencialnosti/" target="_blank" rel="noopener">политика конфиденциальности</a>
              ). <span aria-hidden="true">*</span>
            </label>
          </div>
          {fieldError('consent')}

          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
            <button className="btn btn--primary focus-ring disabled:cursor-not-allowed disabled:opacity-70" disabled={status === 'loading'}>
              {status === 'loading' ? 'Отправляем...' : 'Отправить'}
            </button>
            <p className="text-sm leading-5 text-muted">Свяжемся в рабочее время. Данные используются только для связи по заявке.</p>
          </div>
        </form>
      )}

      <div role="status" aria-live="polite" className="mt-4 empty:hidden">
        {message && (
          <p className={`rounded border px-4 py-3 text-sm ${status === 'success' ? 'border-success/30 bg-success/10 text-green-200' : 'border-red-300/30 bg-red-950/30 text-red-200'}`}>
            {message}
          </p>
        )}
      </div>
    </div>
  );
}
