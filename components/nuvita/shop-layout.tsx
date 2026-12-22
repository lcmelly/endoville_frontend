"use client";
import { usePathname, useRouter } from "next/navigation";
import { Storefront } from "./storefront";
import { useProductsQuery, useCategoriesQuery } from "@/lib/api/products";
import { useBlogPostsQuery } from "@/lib/api/blogs";
import { useAuth } from "@/lib/state/auth-context";
import { useLocation } from "@/lib/state/location-context";
import { useCart } from "@/lib/state/cart-context";
export default function ShopLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const path = usePathname();
  if (path === "/") return children;
  return <ConnectedStorefront>{children}</ConnectedStorefront>;
}

const networks = {
  Instagram: process.env.NEXT_PUBLIC_INSTAGRAM_URL,
  Facebook: process.env.NEXT_PUBLIC_FACEBOOK_URL,
  TikTok: process.env.NEXT_PUBLIC_TIKTOK_URL,
};
export function ConnectedStorefront({
  home = false,
  children,
}: {
  home?: boolean;
  children?: React.ReactNode;
}) {
  const router = useRouter();
  const { location, setLocation } = useLocation();
  const { auth, clearAuth } = useAuth();
  const cart = useCart();
  const catalogue = useProductsQuery();
  const categories = useCategoriesQuery();
  const posts = useBlogPostsQuery();
  const quantities = Object.fromEntries(
    cart.items
      .filter((i) => i.variantId == null)
      .map((i) => [i.product.id, i.quantity]),
  );
  return (
    <Storefront
      home={home}
      networks={networks}
      products={catalogue.data ?? []}
      categories={categories.data ?? []}
      posts={posts.data ?? []}
      failed={catalogue.isError}
      loading={catalogue.isLoading}
      signedIn={!!auth?.user}
      logout={async () => {
        await clearAuth();
        router.push("/");
      }}
      navigate={(path) => router.push(path)}
      country={location}
      setCountry={setLocation}
      count={cart.itemCount}
      quantities={quantities}
      change={(product, n) =>
        n > 0 ? cart.addItem(product, 1) : cart.decrementItem(product.id)
      }
    >
      {children}
    </Storefront>
  );
}
