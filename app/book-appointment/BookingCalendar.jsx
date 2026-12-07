'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  Clock3,
  MapPin,
} from 'lucide-react';

const TIME_ZONE = 'Africa/Nairobi';
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function getDateParts(date) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date);

  return Object.fromEntries(
    parts
      .filter(({ type }) => type !== 'literal')
      .map(({ type, value }) => [type, Number(value)])
  );
}

function dateKey({ year, month, day }) {
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

function addDays(key, days) {
  const [year, month, day] = key.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day + days));
  return dateKey({
    year: date.getUTCFullYear(),
    month: date.getUTCMonth() + 1,
    day: date.getUTCDate(),
  });
}

function monthStart(key) {
  const [year, month] = key.split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, 1));
}

function monthKey(date) {
  return date.getUTCFullYear() * 12 + date.getUTCMonth();
}

function findNextWeekday(today) {
  let date = addDays(today, 1);
  while (new Date(`${date}T00:00:00Z`).getUTCDay() % 6 === 0) {
    date = addDays(date, 1);
  }
  return date;
}

function formatDate(key, options) {
  return new Intl.DateTimeFormat('en-US', {
    timeZone: 'UTC',
    ...options,
  }).format(new Date(`${key}T12:00:00Z`));
}

const timeSlots = Array.from({ length: 20 }, (_, index) => {
  const minutesAfterMidnight = 8 * 60 + index * 30;
  const date = new Date(Date.UTC(
    2020,
    0,
    1,
    Math.floor(minutesAfterMidnight / 60),
    minutesAfterMidnight % 60
  ));
  return new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
    timeZone: 'UTC',
  }).format(date);
});

function getCalendarDays(date) {
  const year = date.getUTCFullYear();
  const month = date.getUTCMonth();
  const firstDay = new Date(Date.UTC(year, month, 1)).getUTCDay();
  const daysInMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();

  return [
    ...Array(firstDay).fill(null),
    ...Array.from({ length: daysInMonth }, (_, index) => {
      const day = index + 1;
      return {
        day,
        key: dateKey({ year, month: month + 1, day }),
        weekday: new Date(Date.UTC(year, month, day)).getUTCDay(),
      };
    }),
  ];
}

export default function BookingCalendar() {
  const [today, setToday] = useState(null);
  const [visibleMonth, setVisibleMonth] = useState(null);
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedTime, setSelectedTime] = useState('');
  const [requestUrl, setRequestUrl] = useState('');
  const [contact, setContact] = useState({ name: '', email: '', phone: '' });

  useEffect(() => {
    const todayKey = dateKey(getDateParts(new Date()));
    const initialDate = findNextWeekday(todayKey);
    setToday(todayKey);
    setVisibleMonth(monthStart(initialDate));
    setSelectedDate(initialDate);
  }, []);

  const maxDate = today ? addDays(today, 60) : null;
  const calendarDays = useMemo(
    () => (visibleMonth ? getCalendarDays(visibleMonth) : []),
    [visibleMonth]
  );
  const minMonth = today ? monthStart(today) : null;
  const maxMonth = maxDate ? monthStart(maxDate) : null;
  const monthLabel = visibleMonth
    ? new Intl.DateTimeFormat('en-US', {
        month: 'long',
        year: 'numeric',
        timeZone: 'UTC',
      }).format(visibleMonth)
    : 'Loading dates…';

  const canGoPrevious =
    visibleMonth && minMonth && monthKey(visibleMonth) > monthKey(minMonth);
  const canGoNext =
    visibleMonth && maxMonth && monthKey(visibleMonth) < monthKey(maxMonth);

  const changeMonth = (amount) => {
    if (!visibleMonth) return;
    setVisibleMonth(
      new Date(Date.UTC(
        visibleMonth.getUTCFullYear(),
        visibleMonth.getUTCMonth() + amount,
        1
      ))
    );
    setSelectedDate(null);
    setSelectedTime('');
    setRequestUrl('');
  };

  const chooseDate = (key) => {
    setSelectedDate(key);
    setSelectedTime('');
    setRequestUrl('');
  };

  const selectTime = (time) => {
    setSelectedTime(time);
    setRequestUrl('');
  };

  const handleContactChange = (event) => {
    const { name, value } = event.target;
    setContact((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!selectedDate || !selectedTime) return;

    const message = [
      'Hi Mitch, I would like to request an appointment.',
      `Name: ${contact.name}`,
      `Email: ${contact.email}`,
      `Phone: ${contact.phone}`,
      `Date: ${formatDate(selectedDate, {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })}`,
      `Time: ${selectedTime} EAT (Nairobi time)`,
      'Length: 30 minutes',
    ].join('\n');
    const url = `https://wa.me/254703666366?text=${encodeURIComponent(message)}`;
    setRequestUrl(url);
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <section
      aria-label='Choose an appointment time'
      className='grid overflow-hidden border border-neutral-300 bg-white shadow-sm lg:grid-cols-12'
    >
      <aside className='border-b border-neutral-300 bg-neutral-50 p-6 md:p-8 lg:col-span-4 lg:border-b-0 lg:border-r'>
        <div className='mb-8 flex h-12 w-12 items-center justify-center rounded-full bg-blaze-orange text-lg font-semibold'>
          M
        </div>
        <p className='text-sm font-medium text-neutral-500'>Mitch Sultan</p>
        <h2 className='mt-2 font-display text-2xl font-semibold tracking-tight md:text-3xl'>
          Introductory call
        </h2>
        <ul className='mt-6 space-y-4 text-sm text-neutral-600'>
          <li className='flex items-center gap-3'>
            <Clock3 size={18} aria-hidden='true' />
            <span>30 minutes</span>
          </li>
          <li className='flex items-center gap-3'>
            <MapPin size={18} aria-hidden='true' />
            <span>WhatsApp · Nairobi time (EAT, UTC+3)</span>
          </li>
          {selectedDate && selectedTime && (
            <li className='flex items-start gap-3'>
              <CalendarDays size={18} className='mt-0.5 shrink-0' aria-hidden='true' />
              <span>
                {formatDate(selectedDate, {
                  weekday: 'long',
                  month: 'long',
                  day: 'numeric',
                  year: 'numeric',
                })}
                <br />
                {selectedTime}
              </span>
            </li>
          )}
        </ul>
        <p className='mt-8 border-t border-neutral-300 pt-5 text-sm leading-relaxed text-neutral-500'>
          Choose a weekday, then select a time between 8:00 AM and 6:00 PM.
          Your request is confirmed personally over WhatsApp.
        </p>
      </aside>

      <div className='p-5 md:p-8 lg:col-span-8'>
        <div className='grid gap-8 md:grid-cols-[minmax(0,1fr)_220px]'>
          <div>
            <div className='mb-5 flex items-center justify-between'>
              <h3 className='font-display text-lg font-semibold'>{monthLabel}</h3>
              <div className='flex gap-2'>
                <button
                  type='button'
                  aria-label='Previous month'
                  disabled={!canGoPrevious}
                  onClick={() => changeMonth(-1)}
                  className='flex h-9 w-9 items-center justify-center rounded-full border border-neutral-300 transition-colors hover:bg-neutral-100 disabled:cursor-not-allowed disabled:opacity-30'
                >
                  <ArrowLeft size={16} aria-hidden='true' />
                </button>
                <button
                  type='button'
                  aria-label='Next month'
                  disabled={!canGoNext}
                  onClick={() => changeMonth(1)}
                  className='flex h-9 w-9 items-center justify-center rounded-full border border-neutral-300 transition-colors hover:bg-neutral-100 disabled:cursor-not-allowed disabled:opacity-30'
                >
                  <ArrowRight size={16} aria-hidden='true' />
                </button>
              </div>
            </div>

            <div className='grid grid-cols-7 text-center'>
              {DAYS.map((day) => (
                <span
                  key={day}
                  className='pb-3 text-xs font-medium text-neutral-500'
                >
                  {day}
                </span>
              ))}
              {calendarDays.map((date, index) => {
                if (!date) {
                  return <span key={`empty-${index}`} aria-hidden='true' />;
                }

                const available =
                  date.weekday > 0 &&
                  date.weekday < 6 &&
                  date.key > today &&
                  date.key <= maxDate;
                const selected = date.key === selectedDate;

                return (
                  <button
                    key={date.key}
                    type='button'
                    aria-label={formatDate(date.key, {
                      weekday: 'long',
                      month: 'long',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                    aria-pressed={selected}
                    disabled={!available}
                    onClick={() => chooseDate(date.key)}
                    className={`mx-auto mb-1 flex h-10 w-10 items-center justify-center rounded-full text-sm transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900 ${
                      selected
                        ? 'bg-neutral-900 font-semibold text-white'
                        : available
                          ? 'text-blue-700 hover:bg-blue-50'
                          : 'cursor-not-allowed text-neutral-300'
                    }`}
                  >
                    {date.day}
                  </button>
                );
              })}
            </div>
            <p className='mt-3 text-center text-xs text-neutral-500'>
              Times are shown in Nairobi time (EAT)
            </p>
          </div>

          <div>
            <h3 className='mb-3 text-sm font-semibold'>
              {selectedDate
                ? formatDate(selectedDate, {
                    weekday: 'short',
                    month: 'short',
                    day: 'numeric',
                  })
                : 'Select a date'}
            </h3>
            <div className='max-h-[300px] space-y-2 overflow-y-auto pr-1'>
              {selectedDate ? (
                timeSlots.map((time) => (
                  <button
                    key={time}
                    type='button'
                    aria-pressed={selectedTime === time}
                    onClick={() => selectTime(time)}
                    className={`flex min-h-11 w-full items-center justify-between rounded-md border px-3 text-sm font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900 ${
                      selectedTime === time
                        ? 'border-neutral-900 bg-neutral-900 text-white'
                        : 'border-neutral-300 text-blue-700 hover:border-blue-700 hover:bg-blue-50'
                    }`}
                  >
                    {time}
                    {selectedTime === time && <Check size={16} aria-hidden='true' />}
                  </button>
                ))
              ) : (
                <p className='rounded-md bg-neutral-50 p-4 text-sm leading-relaxed text-neutral-500'>
                  Choose an available weekday to see appointment times.
                </p>
              )}
            </div>
          </div>
        </div>

        {selectedDate && selectedTime && (
          <form
            onSubmit={handleSubmit}
            className='mt-8 border-t border-neutral-300 pt-6'
          >
            <h3 className='font-display text-xl font-semibold'>
              Your details
            </h3>
            <p className='mt-1 text-sm text-neutral-500'>
              Add your contact details to continue to WhatsApp.
            </p>
            <div className='mt-5 grid gap-4 sm:grid-cols-2'>
              <label className='text-sm font-medium sm:col-span-2'>
                Name
                <input
                  required
                  autoComplete='name'
                  name='name'
                  value={contact.name}
                  onChange={handleContactChange}
                  className='mt-2 min-h-11 w-full rounded-md border border-neutral-300 px-3 font-normal outline-none transition focus:border-neutral-900 focus:ring-2 focus:ring-neutral-900/10'
                />
              </label>
              <label className='text-sm font-medium'>
                Email
                <input
                  required
                  type='email'
                  autoComplete='email'
                  name='email'
                  value={contact.email}
                  onChange={handleContactChange}
                  className='mt-2 min-h-11 w-full rounded-md border border-neutral-300 px-3 font-normal outline-none transition focus:border-neutral-900 focus:ring-2 focus:ring-neutral-900/10'
                />
              </label>
              <label className='text-sm font-medium'>
                Phone number
                <input
                  required
                  type='tel'
                  autoComplete='tel'
                  name='phone'
                  value={contact.phone}
                  onChange={handleContactChange}
                  className='mt-2 min-h-11 w-full rounded-md border border-neutral-300 px-3 font-normal outline-none transition focus:border-neutral-900 focus:ring-2 focus:ring-neutral-900/10'
                />
              </label>
            </div>
            <button
              type='submit'
              className='mt-6 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-md bg-neutral-900 px-5 text-sm font-semibold text-white transition-colors hover:bg-neutral-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900 sm:w-auto'
            >
              Continue with WhatsApp
              <ArrowRight size={16} aria-hidden='true' />
            </button>
            {requestUrl && (
              <p role='status' className='mt-4 text-sm leading-relaxed text-neutral-600'>
                Your request is ready in WhatsApp. Send the message there to
                request the appointment; it isn&apos;t confirmed until you
                receive a reply.{' '}
                <a
                  href={requestUrl}
                  target='_blank'
                  rel='noopener noreferrer'
                  className='font-semibold text-blue-700 underline underline-offset-2'
                >
                  Open WhatsApp
                </a>
              </p>
            )}
          </form>
        )}
      </div>
    </section>
  );
}
