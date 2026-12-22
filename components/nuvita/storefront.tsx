"use client";
import {
  useState,
  useEffect,
  useRef,
  type ReactNode,
  type FormEvent,
  type MouseEvent,
} from "react";
import {
  UserRound,
  ShoppingBag,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  Heart,
  Menu,
  Truck,
  Search,
  X,
  Check,
} from "lucide-react";
import type { Product, Category } from "@/lib/api/products";
import type { BlogPostListItem } from "@/lib/api/blogs";
import type { LocationOption } from "@/lib/state/location-context";

type Props = {
  home: boolean;
  children?: ReactNode;
  preview?: boolean;
  products: Product[];
  posts: BlogPostListItem[];
  categories: Category[];
  loading?: boolean;
  failed?: boolean;
  country: LocationOption;
  setCountry: (value: LocationOption) => void;
  networks?: Record<string, string | undefined>;
  signedIn?: boolean;
  logout?: () => void;
  navigate: (path: string) => void;
  count: number;
  quantities: Record<number, number>;
  change: (product: Product, delta: number) => void;
};
type Page = {
  name: string;
  id?: number;
  label?: string;
  format?: string;
  search?: string;
  sort?: string;
};
const goals: [string, string, RegExp][] = [
  [
    "Energy & Vitality",
    "#fcecc8",
    /b.complex|iron\b|coq10|creatine|multivitamin|b12/i,
  ],
  ["Sleep & Relaxation", "#eae1f7", /magnesium|theanine|melatonin|sleep/i],
  ["Gut Health", "#e2efda", /psyllium|probiotic|digest|fibre|fiber/i],
  ["Immune Support", "#ffe4cf", /vitamin (c|d)|zinc|immune/i],
  ["Women’s Health", "#f8dce1", /women|iron\b|inositol|folate|prenatal/i],
  ["Men’s Health", "#dcebf3", /\bmen|pumpkin seed|zinc|creatine|multivitamin/i],
  ["Beauty & Skin", "#fce1d8", /collagen|skin|biotin/i],
  ["Healthy Ageing", "#e3ead9", /omega|calcium|coq10|glucosamine|vitamin d/i],
];
const formats = [
  ["Capsules & softgels", /caps|soft ?gel/i],
  ["Tablets", /tablets?/i],
  ["Powders & loose blends", /powder|\blbs?\b|\d+ g\b|psyllium/i],
  ["Gummies", /gumm/i],
] as const;
const titles: Record<string, string> = {
  all: "Shop all",
  goals: "Shop by goal",
  brands: "Brands",
  categories: "Shop by category",
  liked: "Wishlist",
  basket: "Your basket",
  account: "Your account",
  search: "Search",
  new: "New arrivals",
  quiz: "Your wellness guide",
  format: "Choose a format",
  menu: "Menu",
  region: "Country & currency",
  details: "Product details",
  journal: "Nuvita Living",
  pair: "In the photo",
  handoff: "Store checkout",
};
const mascot = "/android-chrome-512x512.png";
const shop = "https://endovillehealth.com";
const money = (amount: number, symbol: string) =>
  symbol +
  amount.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
function Controls({ id }: { id: string }) {
  function move(direction: number) {
    const el = document.getElementById(id);
    if (!el?.firstElementChild) return;
    const size =
      el.firstElementChild.getBoundingClientRect().width +
      parseFloat(getComputedStyle(el).columnGap);
    const end = el.scrollWidth - el.clientWidth;
    let left = el.scrollLeft + direction * size;
    if (direction === 1 && el.scrollLeft >= end - 2) left = 0;
    if (direction === -1 && el.scrollLeft < 2) left = end;
    el.scrollTo({
      left,
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
  }
  return (
    <div className="controls">
      <button aria-label="Previous" aria-controls={id} onClick={() => move(-1)}>
        <i>
          <ChevronLeft />
        </i>
      </button>
      <button aria-label="Next" aria-controls={id} onClick={() => move(1)}>
        <i>
          <ChevronRight />
        </i>
      </button>
    </div>
  );
}
function Logo() {
  return (
    <a href="/" className="logo" aria-label="Nuvita Naturals home">
      <img src="/android-chrome-512x512.png" alt="" />
      <span>
        Nuvita<small>NATURALS</small>
      </span>
    </a>
  );
}
export function Storefront({
  home,
  children,
  preview = false,
  products,
  posts,
  categories,
  loading,
  failed,
  country,
  setCountry,
  networks,
  signedIn,
  logout,
  navigate,
  count,
  quantities,
  change,
}: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [stack, setStack] = useState<Page[]>([]);
  const [message, setMessage] = useState("");
  const [liked, setLiked] = useState<number[]>([]);
  const [mailReady, setMailReady] = useState(false);
  const page = stack.at(-1) ?? { name: "" };
  const { name, id = 0, search = "", sort = "" } = page;
  const link = (path: string) => (preview ? shop + path : path);
  const close = () => {
    dialog.current?.close();
    setStack([]);
  };
  const open = (next: Page) => setStack((prev) => [...prev, next]);
  const update = (patch: Partial<Page>) =>
    setStack((prev) => [...prev.slice(0, -1), { ...page, ...patch }]);
  const act = (name: string) => {
    if (!preview && ["all", "basket", "journal"].includes(name)) {
      close();
      navigate(
        name === "all"
          ? "/products"
          : name === "basket"
            ? "/basket"
            : "/endoville-living",
      );
      return;
    }
    if (!preview && name === "account" && !signedIn) {
      close();
      navigate("/login");
      return;
    }
    open({ name });
  };
  function follow(e: MouseEvent<HTMLDivElement>) {
    const a = (e.target as Element).closest("a");
    const path = a?.getAttribute("href");
    if (
      !a ||
      !path ||
      !path.startsWith("/") ||
      path.startsWith("//") ||
      a.closest(".legacy") ||
      e.defaultPrevented ||
      e.metaKey ||
      e.ctrlKey ||
      e.shiftKey ||
      e.altKey
    )
      return;
    e.preventDefault();
    if (preview && path === "/endoville-living") {
      act("journal");
      return;
    }
    close();
    if (preview && path.startsWith("/#")) {
      location.hash = path.slice(1);
      return;
    }
    if (path === "/" && home) {
      window.scrollTo(0, 0);
      return;
    }
    navigate(path);
  }
  useEffect(() => {
    try {
      const ids = JSON.parse(localStorage.getItem("nuvita.saved") || "[]");
      if (Array.isArray(ids)) setLiked(ids.filter(Number.isInteger));
    } catch {}
  }, []);
  useEffect(() => {
    const node = dialog.current;
    if (!node || !name) return;
    if (!node.open) node.showModal();
    node.scrollTop = 0;
    if (["search", "all", "brands"].includes(name))
      node.querySelector("input")?.focus();
    else
      node
        .querySelector<HTMLButtonElement>("#close")
        ?.focus({ preventScroll: true });
  }, [name, stack.length]);
  useEffect(() => {
    if (message) {
      const t = setTimeout(() => setMessage(""), 2100);
      return () => clearTimeout(t);
    }
  }, [message]);
  const favourites = [...products]
    .sort((a, b) => Number(b.avg_rating) - Number(a.avg_rating))
    .slice(0, 9);
  const newest = [...products]
    .sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at))
    .slice(0, 50);
  const published = posts
    .filter((p) => p.is_published)
    .sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at));
  // Keep a local perspective on the front page while retaining the full journal.
  const local = published.find((p) => /kenya|managu|githeri/i.test(p.title));
  const stories = local
    ? [local, ...published.filter((p) => p.id !== local.id)]
    : published;
  const brand = (p: Product) => p.brand_details?.name ?? "";
  const price = (p: Product) => money(+p.price, p.currency_symbol);
  const select = (p: Product) => {
    if (preview) open({ name: "details", id: p.id });
    else {
      close();
      navigate("/products/" + p.slug);
    }
  };
  function save(p: Product) {
    const next = liked.includes(p.id)
      ? liked.filter((v) => v !== p.id)
      : [...liked, p.id];
    setLiked(next);
    try {
      localStorage.setItem("nuvita.saved", JSON.stringify(next));
    } catch {}
    setMessage(
      next.includes(p.id) ? "Saved to wishlist" : "Removed from wishlist",
    );
  }
  function controls(p: Product) {
    const q = quantities[p.id] || 0;
    const adjust = (n: number) => {
      change(p, n);
      setMessage(n > 0 ? "Added to basket" : "Basket updated");
    };
    if (p.variants?.length > 1)
      return (
        <a className="add" href={"/products/" + p.slug}>
          Choose options
        </a>
      );
    if (!q)
      return (
        <button
          className="add"
          disabled={p.stock <= 0}
          onClick={() => adjust(1)}
        >
          {p.stock <= 0 ? "Out of stock" : "Add to basket"}
        </button>
      );
    return (
      <div className="qty">
        <button
          aria-label={"Decrease quantity of " + p.name}
          onClick={() => adjust(-1)}
        >
          −
        </button>
        <span aria-live="polite">{q}</span>
        <button
          aria-label={"Increase quantity of " + p.name}
          disabled={q >= p.stock}
          onClick={() => adjust(1)}
        >
          +
        </button>
      </div>
    );
  }
  function card(p: Product, detail = false) {
    const title = p.name.startsWith(brand(p) + ", ")
      ? p.name.slice(brand(p).length + 2)
      : p.name;
    const [first, ...rest] = title.split(", ");
    const short = ["Sport", "Women"].includes(first)
      ? first + " " + rest.shift()
      : first;
    const url = link("/products/" + p.slug);
    const click = (e: MouseEvent) => {
      if (preview && !detail) {
        e.preventDefault();
        select(p);
      }
    };
    return (
      <article key={p.id} className={"product" + (detail ? " detail" : "")}>
        <a className="image" href={url} onClick={click}>
          <img loading="lazy" src={p.image_urls[0] || mascot} alt={p.name} />
        </a>
        <button
          className="icon like"
          aria-label={"Save " + title}
          aria-pressed={liked.includes(p.id)}
          onClick={() => save(p)}
        >
          <i>
            <Heart size={21} />
          </i>
        </button>
        <a className="info" href={url} onClick={click}>
          <span className="meta">{brand(p)}</span>
          <strong>{short}</strong>
          <span className="meta">{rest.join(", ")}</span>
          {p.review_count > 0 && Number(p.avg_rating) > 0 && (
            <small>
              {" "}
              ★ {Number(p.avg_rating).toFixed(1)} ({p.review_count})
            </small>
          )}
        </a>
        <span className="price">{price(p)}</span>
        {controls(p)}
      </article>
    );
  }
  const status = loading
    ? "Loading products…"
    : failed
      ? "The catalogue could not load. Please try again."
      : "No products found.";
  function shelf(data: Product[]) {
    return data.length ? (
      data.map((p) => card(p))
    ) : (
      <p role="status">
        {status}{" "}
        {failed && (
          <button className="link" onClick={() => location.reload()}>
            Retry
          </button>
        )}
      </p>
    );
  }
  function story(p: BlogPostListItem) {
    return (
      <a key={p.id} href={link("/endoville-living/" + p.slug)}>
        <img
          loading="lazy"
          src={p.featured_image_url || "/assets/lifestyle.webp"}
          alt=""
        />
        <div>
          <span className="meta">
            {p.subcategories_details?.[0]?.name || "Nuvita Living"}
          </span>
          <h3>{p.title}</h3>
        </div>
      </a>
    );
  }
  function goalButton(index: number, quiz: boolean) {
    const [label, color] = goals[index];
    return (
      <button
        key={index}
        className="goal"
        style={{ backgroundColor: color }}
        onClick={() =>
          open({
            name: quiz ? "format" : "goal",
            label: quiz ? undefined : label,
            id: index,
          })
        }
      >
        <span
          className="art"
          style={{
            backgroundPosition:
              ((index % 4) * 100) / 3 + "% " + (index < 4 ? 0 : 100) + "%",
          }}
        />
        {label}
      </button>
    );
  }
  const matches = (p: Product) => goals[id][2].test(p.name);
  const option = (label: string, action: () => void) => (
    <button key={label} className="row" onClick={action}>
      {label}
      <i>
        <ChevronRight />
      </i>
    </button>
  );
  const help = (title: string, description: string) => (
    <div className="help">
      <img alt="" src={mascot} />
      <h3>{title}</h3>
      <p>{description}</p>
    </div>
  );
  const itemRow = (p: Product, basket = false) => (
    <div className="row" key={p.id}>
      <button
        className="mini"
        aria-label={"View " + p.name}
        onClick={() => select(p)}
      >
        <img src={p.image_urls[0] || mascot} alt={p.name} />
      </button>
      <div>
        <button className="txt" onClick={() => select(p)}>
          {p.name}
        </button>
        <small>{price(p)}</small>
        {basket && controls(p)}
      </div>
      {basket ? (
        <strong>
          {money(quantities[p.id] * Number(p.price), p.currency_symbol)}
        </strong>
      ) : (
        <button
          aria-label={"Save " + p.name}
          className="icon"
          onClick={() => save(p)}
          aria-pressed={liked.includes(p.id)}
        >
          <Heart
            size={20}
            fill={liked.includes(p.id) ? "currentColor" : "none"}
          />
        </button>
      )}
    </div>
  );
  const field = (
    <label className="field">
      <i>
        <Search size={20} />
      </i>
      <input
        type="search"
        aria-label="Search"
        value={search}
        placeholder={
          name === "brands" ? "Search brands" : "Search products or brands"
        }
        onChange={(e) => update({ search: e.target.value })}
      />
    </label>
  );
  const cart = products.filter((p) => quantities[p.id] > 0);
  function panel() {
    switch (name) {
      case "menu":
        return (
          <>
            {[
              "all",
              "goals",
              "categories",
              "brands",
              "journal",
              "liked",
              "account",
              "region",
            ].map((n) => option(titles[n], () => act(n)))}
            <a className="row" href="/contact">
              Customer care
            </a>
          </>
        );
      case "account":
        return signedIn ? (
          <>
            <a className="row" href="/account">
              Account settings
            </a>
            <a className="row" href="/orders">
              My orders
            </a>
            <button
              className="row"
              onClick={() => {
                close();
                logout?.();
              }}
            >
              Sign out
            </button>
          </>
        ) : (
          <>
            {help(
              "Welcome back",
              "Sign in on the store to manage your account and orders.",
            )}
            <a className="primary" href={link("/login")}>
              Sign in
            </a>
            <a className="outline" href={link("/signup")}>
              Create an account
            </a>
          </>
        );
      case "region":
        return (["USA", "Kenya"] as const).map((c) => (
          <button
            className="row"
            key={c}
            onClick={() => {
              setCountry(c);
              close();
            }}
          >
            <img
              alt=""
              className="flag"
              src={c === "USA" ? "/assets/us.png" : "/assets/ke.png"}
            />
            {c === "USA" ? "United States · USD ($)" : "Kenya · KES (KSh)"}
            {country === c && (
              <i>
                <Check />
              </i>
            )}
          </button>
        ));
      case "goals":
      case "quiz":
        return (
          <>
            {name === "quiz" &&
              help(
                "Let’s start with a goal",
                "Which part of your routine would you like to explore?",
              )}
            <div className="choices">
              {goals.map((_, i) => goalButton(i, name === "quiz"))}
            </div>
          </>
        );
      case "format":
        return (
          <>
            {help(goals[id][0], "Which format fits your routine?")}
            {formats
              .filter(([, re]) =>
                products.some((p) => matches(p) && re.test(p.name)),
              )
              .map(([label]) =>
                option(label, () =>
                  open({
                    name: "goal",
                    label: goals[id][0],
                    id,
                    format: label,
                  }),
                ),
              )}
            {option("Show all formats", () =>
              open({ name: "goal", label: goals[id][0], id }),
            )}
          </>
        );
      case "details": {
        const p = products.find((p) => p.id === id);
        return (
          p && (
            <>
              {card(p, true)}
              <button className="outline" onClick={() => act("basket")}>
                View basket ({count})
              </button>
              <a className="link" href={link("/products/" + p.slug)}>
                Full details on store
              </a>
            </>
          )
        );
      }
      case "basket":
        return !cart.length ? (
          <>
            {help(
              "Your basket is empty",
              "Explore the range to find your everyday essentials.",
            )}
            <button className="primary" onClick={() => act("all")}>
              Shop essentials
            </button>
          </>
        ) : (
          <>
            {cart.map((p) => itemRow(p, true))}
            <div className="line">
              <strong>Subtotal</strong>
              <strong>
                {money(
                  cart.reduce(
                    (sum, p) => sum + Number(p.price) * quantities[p.id],
                    0,
                  ),
                  cart[0].currency_symbol,
                )}
              </strong>
            </div>
            <p>
              This preview saves your basket on this device. Items don’t
              transfer automatically to the live store.
            </p>
            <button className="primary" onClick={() => act("handoff")}>
              Continue to store checkout
            </button>
          </>
        );
      case "handoff":
        return (
          <>
            <p>
              Open each item and add the quantity shown to your store basket.
              Check prices, availability and delivery there before paying.
            </p>
            {cart.map((p) => (
              <a
                key={p.id}
                className="row"
                href={link("/products/" + p.slug)}
                target="_blank"
                rel="noreferrer"
              >
                <img alt="" src={p.image_urls[0]} />
                <span>
                  {p.name}
                  <small>Quantity {quantities[p.id]} · Open product</small>
                </span>
              </a>
            ))}
            <a
              className="primary"
              href={link("/basket")}
              target="_blank"
              rel="noreferrer"
            >
              Open store basket
            </a>
          </>
        );
      case "journal":
        return stories.map((p) => (
          <a
            className="row"
            key={p.id}
            href={link("/endoville-living/" + p.slug)}
          >
            <img src={p.featured_image_url} alt="" />
            {p.title}
          </a>
        ));
      case "categories":
        return (
          <>
            {categories.map((c) => (
              <a className="row" key={c.id} href={"/products?category=" + c.id}>
                {c.name}
              </a>
            ))}
            {formats.map(([label]) =>
              option(label, () => open({ name: "type", label, format: label })),
            )}
          </>
        );
      case "brands": {
        const list = [
          ...new Set(
            products
              .map(brand)
              .filter(
                (b) => b && b.toLowerCase().includes(search.toLowerCase()),
              ),
          ),
        ].sort();
        return (
          <>
            {field}
            {list.map((label) =>
              option(label, () => open({ name: "brand", label })),
            )}
            {!list.length && <p>No matching brands.</p>}
          </>
        );
      }
      default: {
        if (!name) return null;
        const tokens = search.trim().toLowerCase().split(/\s+/);
        const format = formats.find(([label]) => page.format === label);
        const results = (name === "new" ? newest : products).filter((p) => {
          if (name === "goal" && !matches(p)) return false;
          if (name === "liked" && !liked.includes(p.id)) return false;
          if (
            name === "pair" &&
            ![
              "california-gold-nutrition-vitamin-d3-50-mcg-2-000",
              "sports-research-omega-3-fish-oil-triple-strength-1",
            ].some((prefix) => p.slug.startsWith(prefix))
          )
            return false;
          if (name === "brand" && brand(p) !== page.label) return false;
          if (format && !format[1].test(p.name)) return false;
          return tokens.every((token) =>
            (p.name + " " + brand(p)).toLowerCase().includes(token),
          );
        });
        if (sort)
          results.sort((a, b) =>
            sort === "asc"
              ? +a.price - +b.price
              : sort === "desc"
                ? +b.price - +a.price
                : a.name.localeCompare(b.name),
          );
        if (name === "liked" && !liked.length)
          return (
            <>
              {help(
                "Save your favourites",
                "Tap the heart on a product to keep it here.",
              )}
              <button className="primary" onClick={() => act("all")}>
                Browse products
              </button>
            </>
          );
        return (
          <>
            {name === "goal" && (
              <p>
                {page.format && page.format + " · "}Browse by ingredient and
                product name. This guide doesn’t assess personal suitability.
              </p>
            )}
            {field}
            <div className="line">
              <span>
                {results.length} {results.length === 1 ? "product" : "products"}
              </span>
              <select
                aria-label="Sort products"
                value={sort}
                onChange={(e) => update({ sort: e.target.value })}
              >
                <option value="">Featured order</option>
                <option value="asc">Price low to high</option>
                <option value="desc">Price high to low</option>
                <option value="abc">Name A–Z</option>
              </select>
            </div>
            {results.map((p) => itemRow(p))}
            {!results.length && <p>{status}</p>}
            {name === "goal" &&
              option("Start again", () => setStack([{ name: "quiz" }]))}
            <a
              href={link(
                "/products" +
                  (search ? "?search=" + encodeURIComponent(search) : ""),
              )}
              className="outline"
            >
              Browse full catalogue
            </a>
          </>
        );
      }
    }
  }
  function subscribe(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const email = new FormData(e.currentTarget).get("email");
    location.href =
      "mailto:support@endovillehealth.com?subject=Nuvita%20Naturals%20newsletter&body=" +
      encodeURIComponent(
        "Please subscribe " +
          email +
          " to Nuvita Naturals news. I consent to receiving marketing emails.",
      );
    setMailReady(true);
  }
  return (
    <div className="nv" onClick={follow}>
      <a href="#main" className="skip">
        Skip to content
      </a>
      <div className="notice">
        <div className="wrap">
          <span>
            <i>
              <Truck size={22} strokeWidth={1.75} />
            </i>{" "}
            Delivery across the USA and Kenya
          </span>
          <button onClick={() => act("region")} id="region">
            <img
              className="flag"
              src={country === "USA" ? "/assets/us.png" : "/assets/ke.png"}
              alt=""
            />
            {country === "USA" ? "US · USD" : "KE · KES"}
            <i>
              <ChevronDown size={16} />
            </i>
          </button>
        </div>
      </div>
      <header>
        <div className="wrap bar">
          <button
            className="mobile icon"
            onClick={() => act("menu")}
            aria-label="Open navigation"
          >
            <i>
              <Menu size={22} strokeWidth={1.75} />
            </i>
          </button>
          <Logo />
          <nav aria-label="Main">
            <button onClick={() => act("all")}>Shop all</button>
            <button onClick={() => act("goals")}>
              Shop by goal{" "}
              <i>
                <ChevronDown size={22} strokeWidth={1.75} />
              </i>
            </button>
            <button onClick={() => act("categories")}>
              Shop by category{" "}
              <i>
                <ChevronDown size={22} strokeWidth={1.75} />
              </i>
            </button>
            <button onClick={() => act("brands")}>
              Brands{" "}
              <i>
                <ChevronDown size={22} strokeWidth={1.75} />
              </i>
            </button>
            <a href="/endoville-living">Nuvita Living</a>
          </nav>
          <div className="tools">
            <button
              className="searchbox"
              aria-label="Search products"
              onClick={() => act("search")}
            >
              <i>
                <Search size={22} strokeWidth={1.75} />
              </i>
              <span>Search products</span>
            </button>
            <button
              className="icon user"
              aria-label="Account"
              onClick={() => act("account")}
            >
              <i>
                <UserRound size={22} strokeWidth={1.75} />
              </i>
            </button>
            <button
              className="icon likes"
              onClick={() => act("liked")}
              aria-label="Wishlist"
            >
              <i>
                <Heart size={22} strokeWidth={1.75} />
              </i>
            </button>
            <button
              className="icon bag"
              onClick={() => act("basket")}
              aria-label="Open basket"
            >
              <i>
                <ShoppingBag size={22} strokeWidth={1.75} />
              </i>
              <b
                suppressHydrationWarning
                id="count"
                key={count}
                className="pop"
              >
                {count}
              </b>
            </button>
          </div>
        </div>
      </header>
      {home ? (
        <main id="main">
          <section className="hero">
            <svg
              className="trail"
              viewBox="0 0 1440 570"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path
                className="wash"
                d="M600 590Q850 502 900 322T1230 84Q1387 57 1450 -55V600Z"
              />
              <path
                className="stitch"
                d="M-40 530Q110 474 160 532T526 515C720 415 543 331 555 414S730 522 840 402L1230 220C1330 151 1290 84 1353 92C1414 100 1368 170 1329 146 Q1280 87 1480 45"
              />
            </svg>
            <div className="wrap hero-inner">
              <div className="hero-text">
                <h1>
                  Feel good,
                  <br />
                  <em>
                    naturally.
                    <svg aria-hidden="true" viewBox="0 0 380 27">
                      <path
                        fill="#f4c661"
                        d="M3 21C93 0 227 -7 359 12 Q396 19 362 20 Q198 3 11 26 Q0 27 3 21Z"
                      />
                    </svg>
                  </em>
                </h1>
                <p>
                  Discover vitamins, supplements and everyday wellness
                  essentials that fit into your life.
                </p>
                <div className="ctas">
                  <button className="primary" onClick={() => act("all")}>
                    Shop essentials
                  </button>
                  <a className="link" href="#goals">
                    Explore by goal{" "}
                    <i>
                      <ArrowRight size={22} strokeWidth={1.75} />
                    </i>
                  </a>
                </div>
              </div>
              <div className="scene">
                <img
                  className="portrait"
                  fetchPriority="high"
                  src="/assets/morning.webp"
                  alt="A woman enjoying water in the morning sunshine"
                />
                <svg className="rays" viewBox="0 0 82 80" aria-hidden="true">
                  <path
                    d="M49 48 Q34 30 17 17M62 34 L58 6M36 62L6 59"
                    stroke="#edb442"
                    strokeWidth="7"
                    strokeLinecap="round"
                    fill="none"
                  />
                </svg>
                <svg
                  className="branch"
                  viewBox="0 0 125 204"
                  fill="none"
                  stroke="#687e4d"
                  strokeWidth="2.6"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                  aria-hidden="true"
                >
                  <path d="M15 202Q89 136 72 31M68 120Q75 89 117 70Q111 107 68 120M56 157Q81 129 121 130Q94 157 56 157M70 89Q38 74 40 31Q69 53 70 89M73 57Q60 28 84 4Q89 40 73 57M49 167Q53 126 22 99Q20 138 49 167M68 120L100 89M60 155L105 136M70 88L49 51M73 57L80 19M49 167L30 120" />
                </svg>
                <button
                  className="still"
                  onClick={() => act("pair")}
                  aria-label="Shop the pictured supplements"
                >
                  <img
                    src="/assets/pair.webp"
                    alt="Vitamin D3 and Omega-3 Fish Oil with fresh citrus"
                  />
                </button>
                <button
                  className="companion"
                  aria-label="Help me explore wellness goals"
                  onClick={() => act("quiz")}
                >
                  <img src="/android-chrome-512x512.png" alt="" />
                </button>
              </div>
            </div>
            <svg
              className="wave"
              viewBox="0 0 1440 40"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path d="M0 14Q317 56 698 22T1440 16V41H0Z" />
            </svg>
          </section>
          <section className="wrap goals" id="goals">
            <div className="head">
              <h2>
                What would you like to <em>feel more of?</em>
              </h2>
              <Controls id="goallist" />
            </div>
            <div className="rail" id="goallist">
              {goals.map((_, i) => goalButton(i, false))}
            </div>
          </section>
          <section className="wrap shelf" id="favourites">
            <div className="head">
              <h2>Customer favourites</h2>
              <button className="link" onClick={() => act("all")}>
                Shop all
              </button>
              <Controls id="favs" />
            </div>
            <div className="rail" id="favs">
              {shelf(favourites)}
            </div>
          </section>
          <section className="story">
            <div className="wrap split">
              <img
                loading="lazy"
                src="/assets/lifestyle.webp"
                alt="A quiet moment on a yoga mat"
              />
              <div>
                <span className="eyebrow">Why Nuvita Naturals?</span>
                <h2>
                  Good health starts with <em>good choices.</em>
                </h2>
                <details open>
                  <summary>Know what you’re choosing</summary>
                  <p>
                    Compare brands, ingredient names, strengths and pack sizes
                    side by side. Open a product page to check the full label.
                  </p>
                </details>
                <details>
                  <summary>Delivery in the USA and Kenya</summary>
                  <p>
                    Choose your region to see prices in dollars or Kenyan
                    shillings. Confirm availability and delivery costs with the
                    store before placing an order.
                  </p>
                  <a className="link" href="/contact">
                    Ask about delivery
                  </a>
                </details>
                <details>
                  <summary>Practical reading for everyday life</summary>
                  <p>
                    Find articles about food, family and the questions behind
                    your daily routine, including perspectives from Kenya.
                  </p>
                  <a className="link" href="#living">
                    Explore Nuvita Living
                  </a>
                </details>
              </div>
            </div>
          </section>
          <section className="wrap guide">
            <img
              src="/android-chrome-512x512.png"
              loading="lazy"
              alt="Nuvita’s smiling capsule mascot"
            />
            <div>
              <h2>
                A little help finding <em>your feel-good.</em>
              </h2>
              <p>
                Pick a goal and a format. Your Nuvita guide will narrow down the
                options.
              </p>
            </div>
            <button onClick={() => act("quiz")} className="primary">
              Help me explore
            </button>
          </section>
          <section className="wrap shelf">
            <div className="head">
              <h2>New arrivals</h2>
              <button className="link" onClick={() => act("new")}>
                View all
              </button>
              <Controls id="newlist" />
            </div>
            <div className="rail" id="newlist">
              {shelf(
                newest.filter((p) => !favourites.includes(p)).length >= 4
                  ? newest.filter((p) => !favourites.includes(p))
                  : newest,
              )}
            </div>
          </section>
          <section id="living" className="wrap">
            <div className="head">
              <h2>
                Nuvita <em>Living</em>
              </h2>
              <button className="link" onClick={() => act("journal")}>
                View all articles
              </button>
            </div>
            <div id="stories">
              {stories.length ? (
                stories.slice(0, 3).map(story)
              ) : (
                <a href="/endoville-living">Browse the journal</a>
              )}
            </div>
          </section>
          <section className="newsletter">
            <div className="wrap">
              <img loading="lazy" src="/android-chrome-512x512.png" alt="" />
              <h2>
                A little goodness <em>in your inbox.</em>
              </h2>
              <p>Get new reads and product news from Nuvita Naturals.</p>
              <form onSubmit={subscribe}>
                <input
                  type="email"
                  name="email"
                  aria-label="Your email address"
                  required
                  placeholder="Your email address"
                />
                <button className="primary">Subscribe</button>
              </form>
              <small id="note" role="status">
                {mailReady
                  ? "Send the request in your email app or contact customer care."
                  : "Opens your email app to request a subscription."}
              </small>
            </div>
          </section>
        </main>
      ) : (
        <div id="main" className="legacy">
          {children}
        </div>
      )}
      <footer>
        <div className="wrap foot">
          <div id="footbrand">
            <Logo />
            {Object.entries(networks ?? {}).map(([label, url]) =>
              url?.startsWith("https://") ? (
                <a
                  href={url}
                  key={label}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {label}
                </a>
              ) : null,
            )}
          </div>
          <div>
            <strong>Shop</strong>
            <button onClick={() => act("all")}>All products</button>
            <button onClick={() => act("brands")}>Brands</button>
            <button onClick={() => act("liked")}>Wishlist</button>
            <button onClick={() => act("basket")}>Basket</button>
          </div>
          <div>
            <strong>Discover</strong>
            <a href={home ? "#goals" : "/#goals"}>Shop by goal</a>
            <button onClick={() => act("quiz")}>Product guide</button>
            <a href="/endoville-living">Nuvita Living</a>
          </div>
          <div>
            <strong>Customer care</strong>
            <button onClick={() => act("account")}>
              {signedIn ? "My account" : "Sign in"}
            </button>
            <a href="/contact">Contact &amp; delivery</a>
            <button onClick={() => act("region")}>
              Country &amp; currency
            </button>
          </div>
        </div>
        <div className="wrap bottom">
          © {new Date().getFullYear()} Nuvita Naturals{" "}
          <span>Powered by Guntu IT Solutions</span>
          {!preview && (
            <button
              onClick={() =>
                window.dispatchEvent(new Event("open-cookie-settings"))
              }
            >
              Cookie settings
            </button>
          )}{" "}
          <a href="/privacy">Privacy</a>
          <a href="/terms">Terms of use</a>
        </div>
      </footer>
      <dialog
        ref={dialog}
        id="panel"
        aria-labelledby="title"
        onCancel={close}
        onClick={(e) => {
          if (
            e.clientX < e.currentTarget.getBoundingClientRect().left &&
            e.target === e.currentTarget
          )
            close();
        }}
      >
        <div className="dialogtop">
          {stack.length > 1 && (
            <button
              className="icon"
              aria-label="Back"
              onClick={() => setStack(stack.slice(0, -1))}
            >
              <ChevronLeft />
            </button>
          )}
          <h2 id="title">{page.label ?? titles[name]}</h2>
          <button
            className="icon"
            id="close"
            aria-label="Close"
            onClick={close}
          >
            <X />
          </button>
        </div>
        <div id="inside">{panel()}</div>
        {name && (
          <div role="status" className="sr-only">
            {message}
          </div>
        )}
      </dialog>
      <div id="toast" className={message && !name ? "show" : ""} role="status">
        {message}
      </div>
    </div>
  );
}
