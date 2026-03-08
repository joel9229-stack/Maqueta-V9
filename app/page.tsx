"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import posthog from "posthog-js";

type RouteKey = "catalog" | "product" | "cart" | "checkout";

type Product = {
  id: string;
  brand: "Nike" | "adidas" | "ASICS" | "New Balance";
  name: string;
  price: number;
  category: "Running" | "Lifestyle" | "Training" | "Trail";
  gender: "Hombre" | "Mujer" | "Unisex";
  badge?: string;
  rating: number;
  colors: number;
  sizes: number[];
  description: string;
  image: string;
  sourceUrl: string;
};

type CartItem = {
  product: Product;
  size: number;
  quantity: number;
};

declare global {
  interface Window {
    __abAnalyticsQueue?: Array<Record<string, unknown>>;
    posthog?: {
      capture?: (event: string, properties?: Record<string, unknown>) => void;
    };
    clarity?: (...args: unknown[]) => void;
  }
}

const PRODUCTS: Product[] = [
  {
    id: "adidas-ultraboost-5",
    brand: "adidas",
    name: "Ultraboost 5",
    price: 699,
    category: "Running",
    gender: "Hombre",
    badge: "Top ventas",
    rating: 4.8,
    colors: 2,
    sizes: [39, 40, 41, 42, 43],
    description: "Amortiguación premium para running diario.",
    image: "/products/adidas-ultraboost-5.jpg",
    sourceUrl: "https://www.adidas.pe/zapatillas-ultraboost-5/ID8847.html",
  },
  {
    id: "adidas-supernova-rise-blue",
    brand: "adidas",
    name: "Supernova Rise",
    price: 499,
    category: "Running",
    gender: "Hombre",
    badge: "Daily run",
    rating: 4.6,
    colors: 3,
    sizes: [39, 40, 41, 42, 43],
    description: "Comodidad y soporte para carreras diarias.",
    image: "/products/adidas-supernova-rise-blue.jpg",
    sourceUrl: "https://www.adidas.pe/zapatillas-de-running-supernova-rise/IF9837.html",
  },
  {
    id: "adidas-supernova-rise-purple",
    brand: "adidas",
    name: "Supernova Rise 3 M",
    price: 499,
    category: "Running",
    gender: "Hombre",
    rating: 4.7,
    colors: 3,
    sizes: [39, 40, 41, 42, 43],
    description: "Pisada suave y estable para entrenamientos diarios.",
    image: "/products/adidas-supernova-rise-purple.jpg",
    sourceUrl: "https://www.adidas.pe/supernova-rise-3-m/JP8680.html",
  },
  {
    id: "adidas-boston-12-white",
    brand: "adidas",
    name: "Adizero Boston 12",
    price: 659,
    category: "Running",
    gender: "Hombre",
    badge: "Rápidas",
    rating: 4.7,
    colors: 3,
    sizes: [40, 41, 42, 43, 44],
    description: "Diseñadas para medias y largas distancias.",
    image: "/products/adidas-boston-12-white.jpg",
    sourceUrl: "https://www.adidas.pe/zapatillas-adizero-boston-12/JI4476.html",
  },
  {
    id: "adidas-boston-12-grey",
    brand: "adidas",
    name: "Adizero Boston 12",
    price: 659,
    category: "Running",
    gender: "Hombre",
    rating: 4.7,
    colors: 3,
    sizes: [40, 41, 42, 43, 44],
    description: "Entrenamiento veloz con sensación propulsiva.",
    image: "/products/adidas-boston-12-grey.jpg",
    sourceUrl: "https://www.adidas.pe/zapatillas-adizero-boston-12/JI4472.html",
  },
  {
    id: "nike-pegasus-41",
    brand: "Nike",
    name: "Pegasus 41",
    price: 649,
    category: "Running",
    gender: "Hombre",
    badge: "Icono",
    rating: 4.8,
    colors: 4,
    sizes: [39, 40, 41, 42, 43, 44],
    description: "Running diario con ReactX y Air Zoom.",
    image: "/products/nike-pegasus-41.jpg",
    sourceUrl: "https://www.nike.com/t/pegasus-41-mens-road-running-shoes-LMhfRGdO/II4472-371",
  },
  {
    id: "nike-vomero-18",
    brand: "Nike",
    name: "Vomero 18",
    price: 699,
    category: "Running",
    gender: "Hombre",
    badge: "Premium",
    rating: 4.8,
    colors: 5,
    sizes: [39, 40, 41, 42, 43, 44],
    description: "Máxima amortiguación para running cómodo.",
    image: "/products/nike-vomero-18.jpg",
    sourceUrl: "https://www.nike.com/t/vomero-18-mens-road-running-shoes-extra-wide-NzWnvcC8",
  },
  {
    id: "nike-structure-26",
    brand: "Nike",
    name: "Structure 26",
    price: 629,
    category: "Running",
    gender: "Hombre",
    rating: 4.6,
    colors: 4,
    sizes: [39, 40, 41, 42, 43, 44],
    description: "Mayor estabilidad para corredores que buscan soporte.",
    image: "/products/nike-structure-26.jpg",
    sourceUrl: "https://www.nike.com/t/structure-26-mens-road-running-shoes-extra-wide-M4sx9fru",
  },
  {
    id: "nike-journey-run",
    brand: "Nike",
    name: "Journey Run",
    price: 429,
    category: "Running",
    gender: "Hombre",
    rating: 4.4,
    colors: 4,
    sizes: [39, 40, 41, 42, 43],
    description: "Espuma alta y sensación suave para uso diario.",
    image: "/products/nike-journey-run.jpg",
    sourceUrl: "https://www.nike.com/t/journey-run-mens-road-running-shoes-J7Vp29",
  },
  {
    id: "nike-revolution-8",
    brand: "Nike",
    name: "Revolution 8",
    price: 299,
    category: "Running",
    gender: "Hombre",
    rating: 4.3,
    colors: 8,
    sizes: [39, 40, 41, 42, 43],
    description: "Alternativa accesible para entrenamiento ligero.",
    image: "/products/nike-revolution-8.jpg",
    sourceUrl: "https://www.nike.com/t/revolution-8-mens-road-running-shoes-U0b8oy8S",
  },
  {
    id: "asics-gel-nimbus-27",
    brand: "ASICS",
    name: "GEL-NIMBUS 27",
    price: 629,
    category: "Running",
    gender: "Hombre",
    badge: "Premium",
    rating: 4.8,
    colors: 4,
    sizes: [39, 40, 41, 42, 43, 44],
    description: "Pisada suave y estable para alto kilometraje.",
    image: "/products/asics-gel-nimbus-27.jpg",
    sourceUrl: "https://www.asics.com/",
  },
  {
    id: "asics-novablast-5-white",
    brand: "ASICS",
    name: "NOVABLAST 5",
    price: 569,
    category: "Running",
    gender: "Hombre",
    rating: 4.7,
    colors: 3,
    sizes: [39, 40, 41, 42, 43, 44],
    description: "Geometría orientada a rebote y retorno de energía.",
    image: "/products/asics-novablast-5-white.jpg",
    sourceUrl: "https://www.asics.com/",
  },
  {
    id: "asics-novablast-5-black",
    brand: "ASICS",
    name: "NOVABLAST 5",
    price: 569,
    category: "Running",
    gender: "Hombre",
    rating: 4.7,
    colors: 3,
    sizes: [39, 40, 41, 42, 43, 44],
    description: "Versión oscura con foco en training y confort.",
    image: "/products/asics-novablast-5-black.jpg",
    sourceUrl: "https://www.asics.com/",
  },
  {
    id: "asics-magic-speed-4",
    brand: "ASICS",
    name: "MAGIC SPEED 4",
    price: 649,
    category: "Running",
    gender: "Hombre",
    badge: "Racing",
    rating: 4.5,
    colors: 2,
    sizes: [40, 41, 42, 43, 44],
    description: "Placa esculpida para una transición más propulsiva.",
    image: "/products/asics-magic-speed-4.jpg",
    sourceUrl: "https://www.asics.com/",
  },
  {
    id: "asics-gt-2000-13",
    brand: "ASICS",
    name: "GT-2000 13",
    price: 589,
    category: "Running",
    gender: "Hombre",
    rating: 4.5,
    colors: 3,
    sizes: [39, 40, 41, 42, 43, 44],
    description: "Soporte adaptativo y transición balanceada.",
    image: "/products/asics-gt-2000-13.jpg",
    sourceUrl: "https://www.asics.com/",
  },
  {
    id: "newbalance-1080v14",
    brand: "New Balance",
    name: "Fresh Foam X 1080v14",
    price: 699,
    category: "Running",
    gender: "Hombre",
    badge: "Best seller",
    rating: 4.8,
    colors: 4,
    sizes: [39, 40, 41, 42, 43, 44],
    description: "Amortiguación Fresh Foam X para uso diario y largos.",
    image: "/products/newbalance-1080v14.jpg",
    sourceUrl: "https://www.newbalance.com/",
  },
  {
    id: "newbalance-880v15",
    brand: "New Balance",
    name: "Fresh Foam X 880v15",
    price: 629,
    category: "Running",
    gender: "Hombre",
    rating: 4.6,
    colors: 3,
    sizes: [39, 40, 41, 42, 43, 44],
    description: "Runner cotidiano con upper estructurado y cómodo.",
    image: "/products/newbalance-880v15.jpg",
    sourceUrl: "https://www.newbalance.com/",
  },
  {
    id: "newbalance-860v14",
    brand: "New Balance",
    name: "Fresh Foam X 860v14",
    price: 649,
    category: "Running",
    gender: "Hombre",
    rating: 4.6,
    colors: 3,
    sizes: [39, 40, 41, 42, 43, 44],
    description: "Estabilidad y confort para alto kilometraje.",
    image: "/products/newbalance-860v14.jpg",
    sourceUrl: "https://www.newbalance.com/",
  },
  {
    id: "newbalance-fuelcell-rebel-v5",
    brand: "New Balance",
    name: "FuelCell Rebel v5",
    price: 599,
    category: "Running",
    gender: "Hombre",
    badge: "Ligera",
    rating: 4.7,
    colors: 3,
    sizes: [39, 40, 41, 42, 43, 44],
    description: "Perfil ligero y sensación rápida para ritmos ágiles.",
    image: "/products/newbalance-fuelcell-rebel-v5.jpg",
    sourceUrl: "https://www.newbalance.com/",
  },
  {
    id: "newbalance-more-v6",
    brand: "New Balance",
    name: "Fresh Foam X More v6",
    price: 679,
    category: "Running",
    gender: "Hombre",
    rating: 4.6,
    colors: 2,
    sizes: [39, 40, 41, 42, 43, 44],
    description: "Max cushioning para comodidad y uso extendido.",
    image: "/products/newbalance-more-v6.jpg",
    sourceUrl: "https://www.newbalance.com/",
  },
];

const formatCurrency = (value: number) =>
  new Intl.NumberFormat("es-PE", {
    style: "currency",
    currency: "PEN",
    maximumFractionDigits: 0,
  }).format(value);

function track(event: string, payload: Record<string, unknown> = {}) {
  const body = {
    event,
    payload,
    path: typeof window !== "undefined" ? window.location.pathname : "/",
    ts: new Date().toISOString(),
  };

  if (typeof window !== "undefined") {
    window.__abAnalyticsQueue = window.__abAnalyticsQueue || [];
    window.__abAnalyticsQueue.push(body);
    try {
      posthog.capture(event, payload);
    } catch {}
    window.posthog?.capture?.(event, payload);
    window.clarity?.("event", event);
    console.log("[AB_TRACK]", body);
  }
}

export default function Page() {
  const [route, setRoute] = useState<RouteKey>("catalog");
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [selectedSize, setSelectedSize] = useState<number | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [search, setSearch] = useState("");
  const [brandFilter, setBrandFilter] = useState<string>("Todas");
  const [sortBy, setSortBy] = useState<string>("featured");
  const [email, setEmail] = useState("");
  const [orderComplete, setOrderComplete] = useState(false);
  const [showThankYou, setShowThankYou] = useState(false);
  const sessionStart = useRef<number>(Date.now());
  const routeStart = useRef<number>(Date.now());
  const maxScroll = useRef<number>(0);
  const scrollMilestones = useRef(new Set<number>());

  const filteredProducts = useMemo(() => {
    const normalized = search.trim().toLowerCase();
    let results = PRODUCTS.filter((p) => {
      const brandMatch = brandFilter === "Todas" || p.brand === brandFilter;
      const textMatch =
        !normalized ||
        [p.name, p.brand, p.description, p.category].join(" ").toLowerCase().includes(normalized);
      return brandMatch && textMatch;
    });

    switch (sortBy) {
      case "price-asc":
        results = [...results].sort((a, b) => a.price - b.price);
        break;
      case "price-desc":
        results = [...results].sort((a, b) => b.price - a.price);
        break;
      case "rating":
        results = [...results].sort((a, b) => b.rating - a.rating);
        break;
      default:
        break;
    }

    return results;
  }, [search, brandFilter, sortBy]);

  const cartItems = cart.reduce((acc, item) => acc + item.quantity, 0);
  const subtotal = cart.reduce((acc, item) => acc + item.product.price * item.quantity, 0);
  const shippingCost = subtotal > 500 ? 0 : 19;
  const total = Math.max(0, subtotal + shippingCost);

  const goToRoute = (nextRoute: RouteKey, context: Record<string, unknown> = {}) => {
    const now = Date.now();
    track("route_exit", {
      from_route: route,
      time_on_route_seconds: Math.round((now - routeStart.current) / 1000),
      ...context,
    });
    routeStart.current = now;
    setRoute(nextRoute);
    track("route_enter", { to_route: nextRoute, ...context });
  };

  const openProduct = (product: Product) => {
    setSelectedProduct(product);
    setSelectedSize(product.sizes[0]);
    track("product_click", {
      from_route: route,
      product_id: product.id,
      brand: product.brand,
      price: product.price,
      source_url: product.sourceUrl,
    });
    goToRoute("product", {
      conversion_step: "catalog_to_product",
      product_id: product.id,
    });
  };

  const addToCart = () => {
    if (!selectedProduct || !selectedSize) return;

    setCart((prev) => {
      const existing = prev.find(
        (item) => item.product.id === selectedProduct.id && item.size === selectedSize,
      );
      if (existing) {
        return prev.map((item) =>
          item.product.id === selectedProduct.id && item.size === selectedSize
            ? { ...item, quantity: item.quantity + 1 }
            : item,
        );
      }
      return [...prev, { product: selectedProduct, size: selectedSize, quantity: 1 }];
    });

    track("add_to_cart", {
      product_id: selectedProduct.id,
      brand: selectedProduct.brand,
      size: selectedSize,
    });
  };

  const goProductToCart = () => {
    track("go_to_cart_from_product", {
      product_id: selectedProduct?.id,
      conversion_step: "product_to_cart",
    });
    goToRoute("cart", {
      conversion_step: "product_to_cart",
      product_id: selectedProduct?.id,
    });
  };

  const removeFromCart = (productId: string, size: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.product.id === productId && item.size === size
            ? { ...item, quantity: item.quantity - 1 }
            : item,
        )
        .filter((item) => item.quantity > 0),
    );

    track("remove_from_cart", { product_id: productId, size });
  };

  const beginCheckout = () => {
    track("begin_checkout", {
      items: cart.map((item) => ({
        product_id: item.product.id,
        quantity: item.quantity,
        size: item.size,
      })),
      subtotal,
      shipping_cost: shippingCost,
      conversion_step: "cart_to_checkout",
    });
    goToRoute("checkout", { conversion_step: "cart_to_checkout" });
  };

  const submitCheckout = () => {
    track("checkout_submit", {
      email,
      cart_items: cartItems,
      subtotal,
      shipping_cost: shippingCost,
      total,
    });
    setShowThankYou(true);
  };

  const finishOrderFlow = () => {
    setShowThankYou(false);
    setCart([]);
    setEmail("");
    setSelectedProduct(null);
    setSelectedSize(null);
    goToRoute("catalog", { conversion_step: "checkout_complete" });
  };

  useEffect(() => {
    track("session_start", {
      experiment_variant: "control",
      device_type: window.innerWidth < 768 ? "mobile" : "desktop",
      viewport_w: window.innerWidth,
      viewport_h: window.innerHeight,
      referrer: document.referrer || "direct",
    });

    track("route_enter", { to_route: "catalog", landing: true });

    const onClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      track("ui_click", {
        text: target?.textContent?.trim()?.slice(0, 80) || "",
        tag: target?.tagName || "unknown",
        id: target?.id || "",
      });
    };

    const onScroll = () => {
      const scrollTop = window.scrollY;
      const height = document.documentElement.scrollHeight - window.innerHeight;
      const depth = height > 0 ? Math.round((scrollTop / height) * 100) : 100;
      maxScroll.current = Math.max(maxScroll.current, depth);

      [25, 50, 75, 90].forEach((milestone) => {
        if (depth >= milestone && !scrollMilestones.current.has(milestone)) {
          scrollMilestones.current.add(milestone);
          track("scroll_depth", { route, milestone });
        }
      });
    };

    window.addEventListener("click", onClick, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      window.removeEventListener("click", onClick);
      window.removeEventListener("scroll", onScroll);
      track("session_end", {
        session_seconds: Math.round((Date.now() - sessionStart.current) / 1000),
        max_scroll_depth: maxScroll.current,
        last_route: route,
      });
    };
  }, []);

  useEffect(() => {
    track("catalog_impression", {
      visible_products: filteredProducts.length,
      search,
      brand_filter: brandFilter,
      sort_by: sortBy,
    });
  }, [filteredProducts.length, search, brandFilter, sortBy]);

  const brands = ["Todas", "Nike", "adidas", "ASICS", "New Balance"];

  return (
    <main style={styles.page}>
      <div style={styles.container}>
        <header style={styles.header}>
          <div>
            <h1 style={styles.title}>SneakerLab</h1>
            <p style={styles.subtitle}>
              Tienda online de zapatillas para running y lifestyle.
            </p>
          </div>

          <div style={styles.headerActions}>
            <button style={styles.navButtonSecondary} onClick={() => goToRoute("catalog")}>
              Catálogo
            </button>
            <button style={styles.navButtonPrimary} onClick={() => goToRoute("cart")}>
              Carrito ({cartItems})
            </button>
          </div>
        </header>

        {route === "catalog" && (
          <>
            <section style={styles.filtersBar}>
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar por marca, modelo o categoría"
                style={styles.input}
              />

              <select value={brandFilter} onChange={(e) => setBrandFilter(e.target.value)} style={styles.select}>
                {brands.map((brand) => (
                  <option key={brand} value={brand}>
                    {brand}
                  </option>
                ))}
              </select>

              <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} style={styles.select}>
                <option value="featured">Destacados</option>
                <option value="price-asc">Precio: menor a mayor</option>
                <option value="price-desc">Precio: mayor a menor</option>
                <option value="rating">Mejor rating</option>
              </select>
            </section>

            <section className="catalog-grid" style={styles.grid}>
              {filteredProducts.map((product) => (
                <article key={product.id} className="catalog-card" style={styles.card}>
                  <button style={styles.imageButton} onClick={() => openProduct(product)}>
                    <img src={product.image} alt={product.name} className="catalog-image" style={styles.productImage} />
                  </button>

                  <div className="catalog-card-body" style={styles.cardBody}>
                    <div style={styles.cardTopRow}>
                      <span style={styles.brand}>{product.brand}</span>
                      {product.badge ? <span style={styles.badge}>{product.badge}</span> : null}
                    </div>

                    <button className="catalog-title" style={styles.productNameButton} onClick={() => openProduct(product)}>
                      {product.name}
                    </button>

                    <p className="catalog-description" style={styles.description}>{product.description}</p>

                    <div className="catalog-meta" style={styles.metaRow}>
                      <span>⭐ {product.rating}</span>
                      <span>{product.colors} colores</span>
                      <span>{product.gender}</span>
                    </div>

                    <div className="catalog-price" style={styles.priceRow}>
                      <strong>{formatCurrency(product.price)}</strong>
                    </div>

                    <div className="catalog-button-row" style={styles.cardFooter}>
                      <button style={styles.secondaryButton} onClick={() => openProduct(product)}>
                        Ver ficha
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </section>
          </>
        )}

        {route === "product" && selectedProduct && (
          <section className="product-layout" style={styles.productLayout}>
            <div style={styles.productGalleryBox}>
              <img src={selectedProduct.image} alt={selectedProduct.name} style={styles.productHeroImage} />
            </div>

            <div style={styles.productInfoBox}>
              <p style={styles.brand}>{selectedProduct.brand}</p>
              <h2 style={styles.productTitle}>{selectedProduct.name}</h2>
              <p style={styles.description}>{selectedProduct.description}</p>

              <div style={styles.metaRow}>
                <span>⭐ {selectedProduct.rating}</span>
                <span>{selectedProduct.colors} colores</span>
                <span>{selectedProduct.category}</span>
              </div>

              <p style={styles.bigPrice}>{formatCurrency(selectedProduct.price)}</p>

              <div>
                <p style={styles.label}>Talla</p>
                <div style={styles.sizeGrid}>
                  {selectedProduct.sizes.map((size) => (
                    <button
                      key={size}
                      onClick={() => {
                        setSelectedSize(size);
                        track("size_select", {
                          product_id: selectedProduct.id,
                          size,
                        });
                      }}
                      style={{
                        ...styles.sizeButton,
                        ...(selectedSize === size ? styles.sizeButtonActive : {}),
                      }}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>

              <div style={styles.productActions}>
                <button style={styles.primaryButton} onClick={addToCart}>
                  Agregar al carrito
                </button>
                <button style={styles.secondaryButton} onClick={goProductToCart}>
                  Ir al carrito
                </button>
              </div>
            </div>
          </section>
        )}

        {route === "cart" && (
          <section className="cart-layout" style={styles.cartLayout}>
            <div style={styles.cartBox}>
              <h2 style={styles.sectionTitle}>Carrito</h2>
              {cart.length === 0 ? (
                <div style={styles.emptyState}>
                  <p>Aún no agregaste productos.</p>
                  <button style={styles.primaryButton} onClick={() => goToRoute("catalog")}>
                    Volver al catálogo
                  </button>
                </div>
              ) : (
                cart.map((item) => (
                  <div key={`${item.product.id}-${item.size}`} style={styles.cartItem}>
                    <img src={item.product.image} alt={item.product.name} style={styles.cartImage} />
                    <div style={{ flex: 1 }}>
                      <strong>{item.product.name}</strong>
                      <p style={styles.mutedText}>{item.product.brand} · Talla {item.size}</p>
                      <p style={styles.mutedText}>Cantidad: {item.quantity}</p>
                    </div>
                    <div style={{ textAlign: "right" }}>
                      <strong>{formatCurrency(item.product.price * item.quantity)}</strong>
                      <div>
                        <button
                          style={styles.smallLinkButton}
                          onClick={() => removeFromCart(item.product.id, item.size)}
                        >
                          Quitar
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            <aside style={styles.summaryBox}>
              <h3 style={styles.sectionTitle}>Resumen</h3>
              <div style={styles.summaryRow}>
                <span>Productos</span>
                <span>{cartItems}</span>
              </div>
              <div style={styles.summaryRow}>
                <span>Subtotal</span>
                <span>{formatCurrency(subtotal)}</span>
              </div>
              <div style={styles.summaryRow}>
                <span>Despacho a domicilio</span>
                <span>{formatCurrency(shippingCost)}</span>
              </div>
              <div style={{ ...styles.summaryRow, fontWeight: 700, fontSize: 18 }}>
                <span>Total</span>
                <span>{formatCurrency(total)}</span>
              </div>

              <button disabled={cart.length === 0} style={styles.primaryButton} onClick={beginCheckout}>
                Continuar al pago
              </button>
            </aside>
          </section>
        )}

        {route === "checkout" && (
          <section className="checkout-layout" style={styles.checkoutLayout}>
            <div style={styles.checkoutBox}>
              <h2 style={styles.sectionTitle}>Despacho y pago</h2>
              <div className="form-grid" style={styles.formGrid}>
                <div>
                  <label style={styles.label}>Correo</label>
                  <input
                    style={styles.input}
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      track("field_change", { field: "email" });
                    }}
                    placeholder="correo@ejemplo.com"
                  />
                </div>
                <div>
                  <label style={styles.label}>Nombre</label>
                  <input style={styles.input} placeholder="Nombre completo" />
                </div>
                <div>
                  <label style={styles.label}>Dirección</label>
                  <input style={styles.input} placeholder="Av. Ejemplo 123" />
                </div>
                <div>
                  <label style={styles.label}>Distrito</label>
                  <input style={styles.input} placeholder="Miraflores" />
                </div>
              </div>

              <button style={styles.primaryButton} onClick={submitCheckout}>
                Finalizar compra
              </button>
            </div>

            <aside style={styles.summaryBox}>
              <h3 style={styles.sectionTitle}>Tu orden</h3>
              {cart.map((item) => (
                <div key={`${item.product.id}-${item.size}-summary`} style={styles.summaryRow}>
                  <span>
                    {item.product.name} x{item.quantity}
                  </span>
                  <span>{formatCurrency(item.product.price * item.quantity)}</span>
                </div>
              ))}
              <hr style={styles.hr} />
              <div style={styles.summaryRow}>
                <span>Subtotal</span>
                <span>{formatCurrency(subtotal)}</span>
              </div>
              <div style={styles.summaryRow}>
                <span>Despacho</span>
                <span>{formatCurrency(shippingCost)}</span>
              </div>
              <div style={{ ...styles.summaryRow, fontWeight: 700 }}>
                <span>Total</span>
                <span>{formatCurrency(total)}</span>
              </div>
            </aside>
          </section>
        )}
      </div>

      {showThankYou && (
        <div style={styles.modalBackdrop}>
          <div style={styles.modalCard}>
            <h2 style={{ marginTop: 0 }}>Gracias por tu compra</h2>
            <p style={styles.mutedText}>
              Tu pedido de prueba fue registrado correctamente.
            </p>
            <button style={styles.primaryButton} onClick={finishOrderFlow}>
              Volver al catálogo
            </button>
          </div>
        </div>
      )}
      {orderComplete && (
        <div style={styles.modalOverlay} onClick={() => setOrderComplete(false)}>
          <div style={styles.modalCard} onClick={(e) => e.stopPropagation()}>
            <h3 style={styles.modalTitle}>Gracias por tu compra</h3>
            <p style={styles.modalText}>Tu pedido de prueba fue registrado correctamente.</p>
            <button
              style={styles.primaryButton}
              onClick={() => {
                setOrderComplete(false);
                goToRoute("catalog", { conversion_step: "checkout_complete_to_catalog" });
              }}
            >
              Volver al catálogo
            </button>
          </div>
        </div>
      )}
    </main>
  );
}

const styles: Record<string, CSSProperties> = {
  page: {
    minHeight: "100vh",
    background: "#f6f7fb",
    color: "#111827",
    fontFamily: "Inter, Arial, sans-serif",
    padding: "16px",
    maxWidth: "1400px",
    margin: "0 auto",
  },
  container: {
    maxWidth: 1440,
    margin: "0 auto",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    gap: "20px",
    alignItems: "center",
    flexWrap: "wrap",
    marginBottom: "24px",
  },
  title: { margin: "4px 0", fontSize: "clamp(28px, 4vw, 44px)" },
  subtitle: { maxWidth: 760, margin: 0, color: "#4b5563", lineHeight: 1.5 },
  headerActions: { display: "flex", gap: 12, flexWrap: "wrap" },
  navButtonPrimary: {
    border: 0,
    background: "#111827",
    color: "white",
    borderRadius: 14,
    padding: "14px 18px",
    fontWeight: 800,
    cursor: "pointer",
    minWidth: 130,
  },
  navButtonSecondary: {
    border: "2px solid #111827",
    background: "white",
    color: "#111827",
    borderRadius: 14,
    padding: "14px 18px",
    fontWeight: 800,
    cursor: "pointer",
    minWidth: 130,
  },
  filtersBar: {
    display: "grid",
    gridTemplateColumns: "2fr 1fr 1fr",
    gap: 12,
    marginBottom: 20,
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
    gap: 16,
  },
  card: {
    background: "white",
    borderRadius: 24,
    overflow: "hidden",
    border: "1px solid #e5e7eb",
    boxShadow: "0 12px 30px rgba(17, 24, 39, 0.06)",
    display: "flex",
    flexDirection: "column",
    minWidth: 0,
  },
  imageButton: { border: 0, background: "#f3f4f6", padding: 0, cursor: "pointer" },
  productImage: { width: "100%", height: 240, objectFit: "contain", display: "block", background: "#efefef" },
  cardBody: { padding: 16, display: "grid", gap: 10 },
  cardTopRow: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 },
  brand: { color: "#4f46e5", fontWeight: 700, fontSize: 13, margin: 0 },
  badge: {
    background: "#eef2ff",
    color: "#3730a3",
    fontSize: 12,
    borderRadius: 999,
    padding: "4px 10px",
  },
  productNameButton: {
    background: "transparent",
    border: 0,
    padding: 0,
    textAlign: "left",
    fontWeight: 700,
    fontSize: 18,
    cursor: "pointer",
    color: "#111827",
  },
  description: { margin: 0, color: "#4b5563", lineHeight: 1.5 },
  metaRow: { display: "flex", flexWrap: "wrap", gap: 10, color: "#6b7280", fontSize: 13 },
  priceRow: { display: "flex", alignItems: "center", gap: 10, fontSize: 20 },
  cardFooter: { display: "flex", justifyContent: "space-between", gap: 10, flexWrap: "wrap" },
  productLayout: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1.2fr) minmax(320px, 0.8fr)",
    gap: 20,
  },
  productGalleryBox: {
    background: "white",
    borderRadius: 24,
    border: "1px solid #e5e7eb",
    padding: 20,
  },
  productHeroImage: { width: "100%", height: 520, objectFit: "contain", borderRadius: 18, background: "#efefef" },
  productInfoBox: {
    background: "white",
    borderRadius: 24,
    border: "1px solid #e5e7eb",
    padding: 24,
    display: "grid",
    gap: 16,
    alignContent: "start",
  },
  productTitle: { margin: 0, fontSize: 32 },
  bigPrice: { margin: 0, fontSize: 34, fontWeight: 800 },
  label: { margin: 0, fontWeight: 700, fontSize: 14 },
  sizeGrid: { display: "flex", gap: 8, flexWrap: "wrap", marginTop: 10 },
  sizeButton: {
    border: "1px solid #d1d5db",
    background: "white",
    borderRadius: 12,
    padding: "10px 14px",
    cursor: "pointer",
  },
  sizeButtonActive: { background: "#111827", color: "white", borderColor: "#111827" },
  productActions: { display: "flex", gap: 12, flexWrap: "wrap" },
  mutedText: { color: "#6b7280", margin: 0, lineHeight: 1.5 },
  cartLayout: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 2fr) minmax(320px, 1fr)",
    gap: 20,
  },
  cartBox: {
    background: "white",
    borderRadius: 24,
    border: "1px solid #e5e7eb",
    padding: 24,
  },
  sectionTitle: { marginTop: 0, marginBottom: 16 },
  emptyState: {
    minHeight: 220,
    display: "grid",
    placeItems: "center",
    textAlign: "center",
    gap: 10,
  },
  cartItem: {
    display: "grid",
    gridTemplateColumns: "96px 1fr auto",
    gap: 16,
    alignItems: "center",
    padding: "14px 0",
    borderBottom: "1px solid #f3f4f6",
  },
  cartImage: { width: 96, height: 96, objectFit: "contain", borderRadius: 16, background: "#efefef" },
  summaryBox: {
    background: "white",
    borderRadius: 24,
    border: "1px solid #e5e7eb",
    padding: 24,
    alignSelf: "start",
    display: "grid",
    gap: 14,
  },
  summaryRow: { display: "flex", justifyContent: "space-between", gap: 14 },
  checkoutLayout: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 2fr) minmax(320px, 1fr)",
    gap: 20,
  },
  checkoutBox: {
    background: "white",
    borderRadius: 24,
    border: "1px solid #e5e7eb",
    padding: 24,
  },
  formGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(2, minmax(220px, 1fr))",
    gap: 14,
    marginBottom: 18,
  },
  input: {
    width: "100%",
    padding: "12px 14px",
    borderRadius: 14,
    border: "1px solid #d1d5db",
    fontSize: 14,
    boxSizing: "border-box",
  },
  select: {
    width: "100%",
    padding: "12px 14px",
    borderRadius: 14,
    border: "1px solid #d1d5db",
    fontSize: 14,
    background: "white",
  },
  primaryButton: {
    border: 0,
    background: "#111827",
    color: "white",
    borderRadius: 14,
    padding: "12px 16px",
    fontWeight: 700,
    cursor: "pointer",
  },
  secondaryButton: {
    border: "1px solid #d1d5db",
    background: "white",
    color: "#111827",
    borderRadius: 14,
    padding: "12px 16px",
    fontWeight: 700,
    cursor: "pointer",
  },
  smallLinkButton: {
    marginTop: 8,
    background: "transparent",
    border: 0,
    color: "#dc2626",
    cursor: "pointer",
    padding: 0,
  },
  hr: { border: 0, borderTop: "1px solid #e5e7eb", width: "100%" },
  modalBackdrop: {
    position: "fixed",
    inset: 0,
    background: "rgba(17,24,39,0.45)",
    display: "grid",
    placeItems: "center",
    padding: 24,
    zIndex: 50,
  },
  modalCard: {
    width: "min(480px, 100%)",
    background: "white",
    borderRadius: 24,
    padding: 28,
    boxShadow: "0 20px 60px rgba(0,0,0,0.18)",
    display: "grid",
    gap: 16,
    textAlign: "center",
  },
};
