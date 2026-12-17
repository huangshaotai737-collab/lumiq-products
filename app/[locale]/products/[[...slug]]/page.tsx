import { notFound } from "next/navigation";
import ProductRoute from "@/components/product-catalog/ProductRoute";
import { Frame } from "@/app/Frame";

const routes = {
  "": "overview",
  friends: "friends",
  tablet: "tablet",
  ola: "ola",
  "ola-go": "ola-go",
  nest: "nest",
  orb: "nest",
  print: "print",
  toy: "toy",
  band: "band",
  "friends/pouch": "pouch",
  "friends/playing-cards": "playing-cards",
  "friends/collector-cards": "collector-cards",
  "friends/emotion-cards": "emotion-cards",
};
export const dynamicParams = false;
export function generateStaticParams() {
  return ["ja", "zh-hant", "en"].flatMap((locale) =>
    Object.keys(routes).map((path) => ({ locale, slug: path ? path.split("/") : [] })),
  );
}
export default async function Page({ params }: { params: Promise<{ locale: string; slug?: string[] }> }) {
  const { locale, slug } = await params;
  const path = slug?.join("/") ?? "";
  if (!(locale === "ja" || locale === "en" || locale === "zh-hant") || !Object.hasOwn(routes, path))
    notFound();
  const page = routes[path as keyof typeof routes];
  return (
    <Frame locale={locale} path={path}>
      <ProductRoute page={page} locale={locale} />
    </Frame>
  );
}
