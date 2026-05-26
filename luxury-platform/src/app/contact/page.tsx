import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import Link from 'next/link';

export default function ContactPage() {
  return (
    <>
      <Navbar />
      <main className="pt-24">
        <section className="py-20 px-6 text-center">
          <p className="luxury-subheading mb-4">Get in Touch</p>
          <h1 className="luxury-heading text-5xl md:text-6xl mb-4">Contact Us</h1>
          <div className="gold-line mx-auto mt-4 mb-8" />
          <p className="text-gray-400 max-w-2xl mx-auto">
            Our dedicated concierge team is available around the clock. 
            Reach out through any channel that suits you best.
          </p>
        </section>

        <section className="px-6 pb-24">
          <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="luxury-card text-center">
              <div className="text-3xl mb-4">📧</div>
              <h3 className="font-serif text-lg font-semibold mb-2">Email</h3>
              <p className="text-gold-500 text-sm">concierge@luxeelite.com</p>
              <p className="text-gray-500 text-xs mt-2">Response within 2 hours</p>
            </div>
            <div className="luxury-card text-center">
              <div className="text-3xl mb-4">📞</div>
              <h3 className="font-serif text-lg font-semibold mb-2">Phone</h3>
              <p className="text-gold-500 text-sm">+1 (888) 999-LUXE</p>
              <p className="text-gray-500 text-xs mt-2">Available 24/7</p>
            </div>
            <div className="luxury-card text-center">
              <div className="text-3xl mb-4">💬</div>
              <h3 className="font-serif text-lg font-semibold mb-2">WhatsApp</h3>
              <p className="text-gold-500 text-sm">+1 (888) 999-0000</p>
              <p className="text-gray-500 text-xs mt-2">Instant messaging</p>
            </div>
          </div>

          <div className="max-w-2xl mx-auto mt-12 text-center">
            <div className="luxury-card">
              <h3 className="font-serif text-xl font-semibold mb-4 text-gold-500">Prefer a Personal Touch?</h3>
              <p className="text-gray-400 text-sm mb-6">
                Submit a detailed inquiry and our team will create a personalized proposal for you within 24 hours.
              </p>
              <Link href="/inquiry" className="luxury-button inline-block">Submit Inquiry</Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
