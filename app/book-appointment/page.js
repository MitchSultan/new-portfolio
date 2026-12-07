import Navbar from '../components/navbar';
import Footer from '../components/footer';
import BookingCalendar from './BookingCalendar';
import { pageMetadata } from '../../lib/seo';

export const metadata = pageMetadata({
  title: 'Book an Appointment',
  description:
    'Book a 30-minute introductory call with Mitch Sultan. Choose a weekday time that works for you, Nairobi time.',
  path: '/book-appointment',
});

export default function BookAppointmentPage() {
  return (
    <div className='flex min-h-screen flex-col bg-white text-neutral-900'>
      <Navbar />
      <main className='mx-auto w-full max-w-[1120px] flex-1 px-4 py-10 md:px-8 md:py-16'>
        <div className='mb-8 border-t border-neutral-900 pt-5 md:mb-10'>
          <p className='mb-3 text-sm text-neutral-500'>Let&apos;s talk</p>
          <h1 className='font-display text-4xl font-semibold leading-tight tracking-tight md:text-6xl'>
            Book an appointment
          </h1>
          <p className='mt-3 max-w-xl text-base leading-relaxed text-neutral-600 md:text-lg'>
            Pick a time for a quick introduction. We&apos;ll confirm your
            appointment over WhatsApp.
          </p>
        </div>
        <BookingCalendar />
      </main>
      <Footer />
    </div>
  );
}
