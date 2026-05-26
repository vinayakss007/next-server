import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import Link from 'next/link';

async function getCategories() {
  const { default: db } = await import('@/lib/db');
  return db.prepare('SELECT * FROM categories WHERE is_active = 1 ORDER BY display_order').all() as any[];
}

async function getServices() {
  const { default: db } = await import('@/lib/db');
  return db.prepare('SELECT s.*, c.name as category_name, c.slug as category_slug FROM services s JOIN categories c ON s.category_id = c.id WHERE s.is_active = 1 ORDER BY s.display_order').all() as any[];
}

export const dynamic = 'force-dynamic';

export default async function ServicesPage({ searchParams }: { searchParams: Promise<{ category?: string }> }) {
  const { category } = await searchParams;
  const [categories, allServices] = await Promise.all([getCategories(), getServices()]);
  
  const services = category 
    ? allServices.filter((s: any) => s.category_slug === category) 
    : allServices;

  const activeCategory = categories.find((c: any) => c.slug === category);

  return (
    <>
      <Navbar />
      <main className="pt-24">
        {/* Header */}
        <section className="py-16 px-6 text-center">
          <p className="luxury-subheading mb-4">Our Services</p>
          <h1 className="luxury-heading text-5xl md:text-6xl mb-4">
            {activeCategory ? activeCategory.name : 'All Services'}
          </h1>
          <div className="gold-line mx-auto mt-4 mb-8" />
          <p className="text-gray-400 max-w-2xl mx-auto">
            {activeCategory ? activeCategory.description : 'Explore our comprehensive suite of luxury services, each crafted to exceed the expectations of our distinguished clientele.'}
          </p>
        </section>

        {/* Category Filter */}
        <section className="px-6 mb-12">
          <div className="max-w-7xl mx-auto flex flex-wrap justify-center gap-3">
            <Link 
              href="/services" 
              className={`px-5 py-2 rounded-sm text-xs uppercase tracking-wider border transition-all ${!category ? 'bg-gold-500 text-luxury-black border-gold-500' : 'border-gold-500/30 text-gray-400 hover:border-gold-500 hover:text-gold-500'}`}
            >
              All
            </Link>
            {categories.map((cat: any) => (
              <Link 
                key={cat.id}
                href={`/services?category=${cat.slug}`}
                className={`px-5 py-2 rounded-sm text-xs uppercase tracking-wider border transition-all ${category === cat.slug ? 'bg-gold-500 text-luxury-black border-gold-500' : 'border-gold-500/30 text-gray-400 hover:border-gold-500 hover:text-gold-500'}`}
              >
                {cat.name}
              </Link>
            ))}
          </div>
        </section>

        {/* Services Grid */}
        <section className="px-6 pb-24">
          <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {services.map((svc: any) => {
              const features = typeof svc.features === 'string' ? JSON.parse(svc.features) : (svc.features || []);
              return (
                <div key={svc.id} className="luxury-card group">
                  <span className="text-xs text-gold-500 uppercase tracking-widest">{svc.category_name}</span>
                  <h3 className="font-serif text-xl font-semibold mt-2 mb-3 group-hover:text-gold-500 transition-colors">
                    {svc.name}
                  </h3>
                  <p className="text-gray-400 text-sm leading-relaxed mb-4">{svc.short_description}</p>
                  
                  {/* Features */}
                  {features.length > 0 && (
                    <ul className="space-y-2 mb-6">
                      {features.map((f: string, i: number) => (
                        <li key={i} className="flex items-center gap-2 text-sm text-gray-300">
                          <span className="text-gold-500 text-xs">◆</span>
                          {f}
                        </li>
                      ))}
                    </ul>
                  )}

                  {/* Pricing */}
                  <div className="flex items-center justify-between pt-4 border-t border-gold-500/10">
                    <div>
                      <span className="text-gold-500 font-semibold">
                        ${svc.price_from?.toLocaleString()}
                        {svc.price_to ? ` — $${svc.price_to.toLocaleString()}` : ''}
                      </span>
                    </div>
                    <Link href={`/inquiry?service=${svc.id}`} className="text-xs text-gray-400 hover:text-gold-500 transition-colors uppercase tracking-wider">
                      Request &rarr;
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>

          {services.length === 0 && (
            <div className="text-center py-20">
              <p className="text-gray-500 text-lg">No services found in this category.</p>
              <Link href="/services" className="luxury-button-outline mt-6 inline-block">View All Services</Link>
            </div>
          )}
        </section>
      </main>
      <Footer />
    </>
  );
}
