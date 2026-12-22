import { act, type ComponentProps } from "react";
import { createRoot, type Root } from "react-dom/client";
import type { Product } from "@/lib/api/products";
import { Storefront } from "@/components/nuvita/storefront";

const product = {
  id: 71,
  name: "Sample, Zinc, 15 mg",
  stock: 1,
  price: "12.50",
  brand_details: { name: "Sample" },
  image_urls: [],
  variants: [],
  slug: "sample-zinc",
  currency_symbol: "$",
  created_at: "2026-03-01",
} as unknown as Product;
let root: Root;
let host: HTMLDivElement;
const change = jest.fn(),
  navigate = jest.fn(),
  setCountry = jest.fn();
const render = (props: Partial<ComponentProps<typeof Storefront>> = {}) =>
  act(() => {
    root.render(
      <Storefront
        home
        products={[product]}
        posts={[]}
        categories={[]}
        count={0}
        quantities={{}}
        change={change}
        navigate={navigate}
        country="USA"
        setCountry={setCountry}
        {...props}
      />,
    );
  });
function click(selector: string) {
  const node = host.querySelector<HTMLButtonElement>(selector);
  expect(node).toBeTruthy();
  act(() => {
    node!.click();
  });
}
beforeEach(() => {
  Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function () {
    this.open = false;
  };
  host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
  jest.clearAllMocks();
});
afterEach(() => {
  act(() => root.unmount());
  host.remove();
  localStorage.clear();
});

test("the store uses the existing product, login and basket routes", () => {
  render();
  click("#favs .info");
  click(".user");
  click(".bag");
  expect(navigate.mock.calls).toEqual([
    ["/products/sample-zinc"],
    ["/login"],
    ["/basket"],
  ]);
});
test("add and decrement use the real catalogue item and respect its stock limit", () => {
  render();
  click("#favs .add");
  expect(change).toHaveBeenCalledWith(product, 1);
  render({ quantities: { 71: 1 }, count: 1 });
  expect(
    host.querySelector<HTMLButtonElement>("#favs .qty button:last-child")
      ?.disabled,
  ).toBe(true);
  click("#favs .qty button:first-child");
  expect(change).toHaveBeenLastCalledWith(product, -1);
  render({ products: [{ ...product, stock: 0 }] });
  expect(host.querySelector<HTMLButtonElement>("#favs .add")?.disabled).toBe(
    true,
  );
});
test("the country control delegates to the storefront's region provider", () => {
  render();
  click("#region");
  click("#inside .row:last-child");
  expect(setCountry).toHaveBeenCalledWith("Kenya");
});
test("wishlist changes are shared across product shelves", () => {
  render();
  click("#favs .like");
  expect(
    host.querySelector("#newlist .like")?.getAttribute("aria-pressed"),
  ).toBe("true");
  expect(JSON.parse(localStorage.getItem("nuvita.saved")!)).toEqual([71]);
});
