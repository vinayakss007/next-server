import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import Link from 'next/link';

export default function AboutPage() {
  return (
    <>
      <Navbar />
      <main className="pt-24">
        {/* Hero */}
        <section className="py-20 px-6 text-center">
          <p className="luxury-subheading mb-4">About Us</p>
          <h1 className="luxury-heading text-5xl md:text-6xl mb-4">The LUXE ELITE Story</h1>
          <div className="gold-line mx-auto mt-4" />
        </section>

        {/* Content */}
        <section className="px-6 pb-24">
          <div className="max-w-4xl mx-auto">
            <div className="luxury-card mb-12">
              <h2 className="font-serif text-2xl font-semibold text-gold-500 mb-4">Our Philosophy</h2>
              <p className="text-gray-300 leading-relaxed mb-4">
                At LUXE ELITE, we believe that true luxury isn&apos;t about price — it&apos;s about access. 
                Access to the impossible reservation, the unseen collection, the experience money alone cannot buy.
              </p>
              <p className="text-gray-300 leading-relaxed">
                We serve as the bridge between the world&apos;s most discerning individuals and an exclusive network 
                of verified suppliers, artisans, and service providers who operate at the highest echelon of their craft.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
              <div className="luxury-card text-center">
                <div className="text-3xl mb-3">🎯</div>
                <h3 className="font-serif text-lg font-semibold mb-2">Curated Network</h3>
                <p className="text-gray-400 text-sm">Every supplier is personally vetted for excellence, discretion, and reliability.</p>
              </div>
              <div className="luxury-card text-center">
                <div className="text-3xl mb-3">🔒</div>
                <h3 className="font-serif text-lg font-semibold mb-2">Total Discretion</h3>
                <p className="text-gray-400 text-sm">Your privacy is paramount. All interactions remain strictly confidential.</p>
              </div>
              <div className="luxury-card text-center">
                <div className="text-3xl mb-3">⚡</div>
                <h3 className="font-serif text-lg font-semibold mb-2">24/7 Availability</h3>
                <p className="text-gray-400 text-sm">Your personal concierge is always available, regardless of time zone or hour.</p>
              </div>
            </div>

            <div className="luxury-card">
              <h2 className="font-serif text-2xl font-semibold text-gold-500 mb-4">How It Works</h2>
              <div className="space-y-6">
                <div className="flex gap-4">
                  <div className="w-8 h-8 bg-gradient-gold rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-luxury-black font-bold text-sm">1</span>
                  </div>
                  <div>
                    <h4 className="font-semibold mb-1">Submit Your Request</h4>
                    <p className="text-gray-400 text-sm">Tell us what you&apos;re looking for — no matter how rare or complex.</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="w-8 h-8 bg-gradient-gold rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-luxury-black font-bold text-sm">2</span>
                  </div>
                  <div>
                    <h4 className="font-semibold mb-1">We Source & Curate</h4>
                    <p className="text-gray-400 text-sm">Our team activates our network to find the perfect solution at the best terms.</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="w-8 h-8 bg-gradient-gold rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-luxury-black font-bold text-sm">3</span>
                  </div>
                  <div>
                    <h4 className="font-semibold mb-1">Personalized Proposal</h4>
                    <p className="text-gray-400 text-sm">Receive a bespoke proposal with pricing, timeline, and all details.</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="w-8 h-8 bg-gradient-gold rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-luxury-black font-bold text-sm">4</span>
                  </div>
                  <div>
                    <h4 className="font-semibold mb-1">Seamless Delivery</h4>
                    <p className="text-gray-400 text-sm">We manage everything end-to-end. You simply enjoy the result.</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="text-center mt-12">
              <Link href="/inquiry" className="luxury-button">Start Your Journey</Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
