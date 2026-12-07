import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { CategoryIcon } from '../components/CategoryIcon';
import { ImageWithFallback } from '../components/ImageWithFallback';
import { useGsapPageAnimations } from '../utils/gsapMotion';
import { useStore } from '../controllers/StoreController';

export const CategoriesPage = () => {
  const { categories, products } = useStore();
  const pageRef = useRef(null);
  useGsapPageAnimations(pageRef, []);

  return (
    <div ref={pageRef} className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      <div data-gsap="reveal" className="max-w-2xl mb-8">
        <h1 className="text-3xl font-bold text-navy">Pharmacy Categories</h1>
        <p className="text-sm sm:text-base text-muted mt-2">
          Browse the departments currently available in the MediFlow catalog.
        </p>
      </div>

      <div data-gsap="stagger" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {categories.map((category) => {
          const count = products.filter((product) => product.categorySlug === category.slug).length;
          return (
            <Link
              key={category.slug}
              data-gsap="card"
              to={`/shop?category=${category.slug}`}
              className="group bg-white rounded-2xl border border-border overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col"
            >
              <div className="aspect-video bg-canvas relative overflow-hidden">
                <ImageWithFallback
                  src={category.image}
                  alt={category.name}
                  className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                />
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <span className="w-9 h-9 rounded-xl bg-tint text-primary flex items-center justify-center">
                        <CategoryIcon name={category.iconName} className="w-4 h-4" />
                      </span>
                      <h2 className="text-lg font-bold text-navy group-hover:text-primary transition-colors">
                        {category.name}
                      </h2>
                    </div>
                    <span className="text-xs font-medium text-muted tabular-nums">
                      {count} items
                    </span>
                  </div>

                  <p className="text-sm text-muted mt-3 leading-relaxed">
                    {category.description}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-border text-xs">
                  <span className="text-muted truncate">
                    {category.highlights.join(' · ')}
                  </span>
                  <span className="font-semibold text-primary inline-flex items-center gap-1 shrink-0 ml-2">
                    <span>Shop</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
};
