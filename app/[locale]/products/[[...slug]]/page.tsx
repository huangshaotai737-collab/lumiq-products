import { notFound } from "next/navigation";
import ProductRoute from "@/components/product-catalog/ProductRoute";
import { Frame } from "@/app/Frame";
import { routes } from "@/components/product-catalog/routes";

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
