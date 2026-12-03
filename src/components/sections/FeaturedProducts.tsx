import { business } from "@/config/business";
import { productImages } from "@/config/images";

export function FeaturedProducts() {
  return (
    <section id="products" aria-labelledby="products-heading" className="bg-background py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <p className="mb-3 text-base font-semibold uppercase text-primary">From our shelves</p>
        <h2 id="products-heading" className="font-display text-3xl font-semibold text-primary sm:text-4xl">Featured products</h2>
        <div className="mt-9 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {business.products.map((product) => (
            <article key={product.id} className="overflow-hidden rounded-md border border-border bg-card">
              <img src={productImages[product.id]} alt={product.name} width={1472} height={1104} loading="lazy" className="aspect-[4/3] w-full object-cover" />
              <div className="p-5">
                <h3 className="font-display text-2xl font-semibold text-card-foreground">{product.name}</h3>
                {"price" in product && (
                  <p className="mt-3 text-xl font-semibold text-primary">{product.price} <span className="text-base font-normal text-muted-foreground">{product.unit}</span></p>
                )}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}