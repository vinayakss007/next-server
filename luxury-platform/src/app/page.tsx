import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import Link from 'next/link';

async function getCategories() {
  try {
    const { default: db } = await import('@/lib/db');
    return db.prepare('SELECT * FROM categories WHERE is_active = 1 ORDER BY display_order').all() as any[];
  } catch { return []; }
}

async function getFeaturedServices() {
  try {
    const { default: db } = await import('@/lib/db');
    return db.prepare('SELECT s.*, c.name as category_name FROM services s JOIN categories c ON s.category_id = c.id WHERE s.is_featured = 1 AND s.is_active = 1 ORDER BY s.display_order LIMIT 6').all() as any[];
  } catch { return []; }
}

async function getTestimonials() {
  try {
    const { default: db } = await import('@/lib/db');
    return db.prepare('SELECT * FROM testimonials WHERE is_active = 1 LIMIT 3').all() as any[];
  } catch { return []; }
}

async function getSettings() {
  try {
    const { default: db } = await import('@/lib/db');
    const rows = db.prepare('SELECT * FROM site_settings').all() as { key: string; value: string }[];
    const obj: Record<string, string> = {};
    rows.forEach(r => { obj[r.key] = r.value; });
    return obj;
  } catch { return {} as Record<string, string>; }
}

const iconMap: Record<string, string> = {
  ShoppingBag: '🛍️',
  Crown: '👑',
  Plane: '✈️',
  Megaphone: '📢',
  BookOpen: '📖',
  Sparkles: '✨',
  Home: '🏛️',
};

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const [categories, featuredServices, testimonials, settings] = await Promise.all([
    getCategories(), getFeaturedServices(), getTestimonials(), getSettings()
  ]);

  return (
    <>
      <Navbar />
      <main>
        {/* HERO SECTION */}
        <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
          {/* Background */}
          <div className="absolute inset-0 bg-gradient-luxury" />
          <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNDOEE5NTEiIGZpbGwtb3BhY2l0eT0iMC4wMyI+PHBhdGggZD0iTTM2IDM0djJoLTJ2LTJoMnptMC00aDJ2MmgtMnYtMnptLTQgNGgydjJoLTJ2LTJ6Ii8+PC9nPjwvZz48L3N2Zz4=')] opacity-50" />
          
          {/* Gold accent lines */}
          <div className="absolute top-0 left-1/4 w-px h-full bg-gradient-to-b from-transparent via-gold-500/20 to-transparent" />
          <div className="absolute top-0 right-1/4 w-px h-full bg-gradient-to-b from-transparent via-gold-500/20 to-transparent" />
          
          <div className="relative z-10 text-center px-6 max-w-5xl mx-auto">
            <p className="luxury-subheading mb-6 animate-fade-in">Exclusive Luxury Services</p>
            <h1 className="luxury-heading text-5xl md:text-7xl lg:text-8xl mb-8 leading-tight animate-slide-up">
              {settings.hero_title || 'The Art of Extraordinary Living'}
            </h1>
            <p className="text-gray-400 text-lg md:text-xl max-w-2xl mx-auto mb-12 font-light leading-relaxed animate-fade-in">
              {settings.hero_subtitle || 'Access the world\'s most exclusive services, curated for those who demand nothing less than perfection.'}
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center animate-fade-in">
              <Link href="/services" className="luxury-button">Explore Services</Link>
              <Link href="/inquiry" className="luxury-button-outline">Book Consultation</Link>
            </div>
            
            {/* Stats */}
            <div className="mt-20 grid grid-cols-3 gap-8 max-w-lg mx-auto">
              <div className="text-center">
                <p className="font-serif text-3xl font-bold luxury-gradient-text">7+</p>
                <p className="text-gray-500 text-xs uppercase tracking-wider mt-1">Categories</p>
              </div>
              <div className="text-center">
                <p className="font-serif text-3xl font-bold luxury-gradient-text">50+</p>
                <p className="text-gray-500 text-xs uppercase tracking-wider mt-1">Premium Services</p>
              </div>
              <div className="text-center">
                <p className="font-serif text-3xl font-bold luxury-gradient-text">24/7</p>
                <p className="text-gray-500 text-xs uppercase tracking-wider mt-1">Availability</p>
              </div>
            </div>
          </div>

          {/* Scroll indicator */}
          <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce">
            <div className="w-6 h-10 border-2 border-gold-500/50 rounded-full flex items-start justify-center p-1">
              <div className="w-1.5 h-3 bg-gold-500 rounded-full" />
            </div>
          </div>
        </section>

        {/* CATEGORIES SECTION */}
        <section className="py-24 px-6">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-16">
              <p className="luxury-subheading mb-4">Our World</p>
              <h2 className="luxury-heading text-4xl md:text-5xl mb-4">Curated Excellence</h2>
              <div className="gold-line mx-auto mt-4" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {categories.map((cat: any) => (
                <Link key={cat.id} href={`/services?category=${cat.slug}`} className="luxury-card group cursor-pointer text-center">
                  <div className="text-4xl mb-4">{iconMap[cat.icon] || '✦'}</div>
                  <h3 className="font-serif text-lg font-semibold mb-2 group-hover:text-gold-500 transition-colors">{cat.name}</h3>
                  <p className="text-gray-400 text-sm leading-relaxed">{cat.description}</p>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* FEATURED SERVICES */}
        <section className="py-24 px-6 bg-luxury-dark/50">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-16">
              <p className="luxury-subheading mb-4">Featured</p>
              <h2 className="luxury-heading text-4xl md:text-5xl mb-4">Signature Services</h2>
              <div className="gold-line mx-auto mt-4" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {featuredServices.map((svc: any) => (
                <div key={svc.id} className="luxury-card group">
                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-xs text-gold-500 uppercase tracking-widest">{svc.category_name}</span>
                  </div>
                  <h3 className="font-serif text-xl font-semibold mb-3 group-hover:text-gold-500 transition-colors">{svc.name}</h3>
                  <p className="text-gray-400 text-sm leading-relaxed mb-4">{svc.short_description}</p>
                  <div className="flex items-center justify-between pt-4 border-t border-gold-500/10">
                    <span className="text-gold-500 font-semibold text-sm">
                      From ${svc.price_from?.toLocaleString()}
                    </span>
                    <Link href="/inquiry" className="text-xs text-gray-400 hover:text-gold-500 transition-colors uppercase tracking-wider">
                      Inquire &rarr;
                    </Link>
                  </div>
                </div>
              ))}
            </div>

            <div className="text-center mt-12">
              <Link href="/services" className="luxury-button-outline">View All Services</Link>
            </div>
          </div>
        </section>

        {/* TESTIMONIALS */}
        <section className="py-24 px-6">
          <div className="max-w-5xl mx-auto">
            <div className="text-center mb-16">
              <p className="luxury-subheading mb-4">Testimonials</p>
              <h2 className="luxury-heading text-4xl md:text-5xl mb-4">Words From Our Clientele</h2>
              <div className="gold-line mx-auto mt-4" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {testimonials.map((t: any) => (
                <div key={t.id} className="luxury-card text-center">
                  <div className="text-gold-500 text-3xl mb-4">&ldquo;</div>
                  <p className="text-gray-300 text-sm leading-relaxed italic mb-6">{t.content}</p>
                  <div className="flex items-center justify-center gap-1 mb-2">
                    {[...Array(t.rating)].map((_, i) => (
                      <span key={i} className="text-gold-500">★</span>
                    ))}
                  </div>
                  <p className="font-serif font-semibold text-white">{t.client_name}</p>
                  <p className="text-gold-500 text-xs uppercase tracking-wider">{t.client_title}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA SECTION */}
        <section className="py-24 px-6 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-luxury-black via-luxury-dark to-luxury-black" />
          <div className="absolute inset-0 border-y border-gold-500/20" />
          <div className="relative z-10 max-w-3xl mx-auto text-center">
            <p className="luxury-subheading mb-4">Begin Your Journey</p>
            <h2 className="luxury-heading text-4xl md:text-5xl mb-6">Experience Unmatched Luxury</h2>
            <p className="text-gray-400 text-lg mb-10 leading-relaxed">
              Whether you seek the rarest jewels, impossible reservations, or a lifestyle beyond imagination — 
              our dedicated team awaits your command.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/inquiry" className="luxury-button">Submit Inquiry</Link>
              <a href={`https://wa.me/${settings.whatsapp || ''}`} target="_blank" className="luxury-button-outline">
                WhatsApp Concierge
              </a>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
