import { sanityFetch } from "@/sanity/lib/client";
import { FAQ_PAGE_QUERY } from "@/sanity/lib/queries";
import { LOCALES } from "@/lib/locales";
import { notFound } from "next/navigation";
// import placeholder from "@/assets/images/lay_about_bg.webp";
import { PageHeader } from "@/components/pageHeader";
import FAQAccordion from "@/components/faqAccordion";
import { cache } from "react";

// BLOKADA SSR — wymusza SSG/ISR
export const dynamic = "error";

// -------------------------------------------------------
// generateStaticParams (osobne strony dla /pl i /en)
// -------------------------------------------------------
export async function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

// -------------------------------------------------------
// Pobieranie danych z deduplikacją w ramach jednego renderu
// -------------------------------------------------------
const getData = cache(async (locale) => {
  const data = await sanityFetch({
    query: FAQ_PAGE_QUERY,
    params: { locale },
    revalidate: false,
    tags: ["faqPage"],
  });

  return data || null;
});

// -------------------------------------------------------
// Metadata
// -------------------------------------------------------
export async function generateMetadata({ params }) {
const { locale } = await params;

  if (!LOCALES.includes(locale)) return {};

  const data = await getData(locale);
  const seo = data?.seo || {};

  return {
    title: seo?.[locale]?.title ?? "MiniModels" ??
          (locale === "pl"
        ? "Pomoc | MiniModels"
        : "FAQ | MiniModels"),
    description: seo?.[locale]?.description ?? "",
    keywords: seo?.[locale]?.keywords ?? "",
  };
}

// -------------------------------------------------------
// Strona główna (SSG/ISR)
// -------------------------------------------------------
export default async function Page({ params }) {
  const { locale } = await params;

  if (!LOCALES.includes(locale)) notFound();

  const data = await getData(locale);

  return (
    <main className="mx-auto bg-white pt-14 lg:pt-20 pb-18 lg:pb-28">
      {/* Header */}
      <PageHeader
        // bgImage={placeholder}
        title={data?.pageTitle[locale]}
        subTitle={data?.pageSubtitle[locale]}
      />
      <section className="mx-auto container max-w-6xl px-4">
        <FAQAccordion faq={data.faq} locale={locale} />
      </section>
    </main>
  );
}
