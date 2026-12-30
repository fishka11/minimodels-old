import { sanityFetch } from "@/sanity/lib/client";
import { ABOUTUS_PAGE_QUERY } from "@/sanity/lib/queries";
import { LOCALES } from "@/lib/locales";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/pageHeader";
import RichTextRenderer from "@/components/richTextRenderer";
import { cache } from "react";
import { urlFor } from "@/sanity/lib/image";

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
    query: ABOUTUS_PAGE_QUERY,
    params: { locale },
    revalidate: false,
    tags: ["aboutUsPage"],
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
        ? "O nas | MiniModels"
        : "About us | MiniModels"),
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

  const bgImage = data?.bgImage
    ? urlFor(data.bgImage).auto("format").quality(80).url()
    : null;

  return (
    <main className="mx-auto min-h-screen bg-white pt-14 lg:pt-20 pb-12">
      {/* Header */}
      <PageHeader
        bgImage={bgImage}
        title={data?.pageTitle[locale]}
        subTitle={data?.pageSubtitle[locale]}
      />
      <section className="mx-auto container max-w-4xl py-12 lg:py-24 px-4">
        {data?.body[locale] ? (
          <div className="">
            <RichTextRenderer value={data.body[locale]} />
          </div>
        ) : null}
      </section>
    </main>
  );
}
