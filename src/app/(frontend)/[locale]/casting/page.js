// src/app/[locale]/casting/page.js
import { sanityFetch } from "@/sanity/lib/client";
import { LOCALES } from "@/lib/locales";
import { CASTING_PAGE_QUERY } from "@/sanity/lib/queries";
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
    query: CASTING_PAGE_QUERY,
    params: { locale },
    revalidate: false,
    tags: ["castingPage"],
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
        ? "Zgłoś swoje dziecko | MiniModels"
        : "Register your child | MiniModels"),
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
    <main className="mx-auto bg-white pt-14 lg:pt-20 pb-12">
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
        {locale === "pl" && (
          <div className="w-fit mx-auto my-12">
            <a
              href="/files/rodominimodels.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="px-8 py-4 bg-pink-500 hover:bg-sky-500 text-white text-2xl transition-colors duration-200 ease-in"
            >
              RODO
            </a>
          </div>
        )}
      </section>
    </main>
  );
}
