// src/app/[locale]/mini-boys/page.js

import { getCutoffDate } from "@/lib/cutoffDate";
import { sanityFetch } from "@/sanity/lib/client";
import { MINIBOYS_WITH_CATEGORY_QUERY } from "@/sanity/lib/queries";
import { notFound } from "next/navigation";
import { ModelCard } from "@/components/modelCard";
import { NameColorSwitcher } from "@/lib/nameColorSwitcher";
import { PageHeader } from "@/components/pageHeader";
import { cache } from "react";
import { LOCALES } from "@/lib/locales";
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
// Pobieranie danych z cache na czas pojedynczego renderu
// -------------------------------------------------------
export const getData = cache(async (locale) => {
  const data = await sanityFetch({
    query: MINIBOYS_WITH_CATEGORY_QUERY,
    params: { cutoffDate: getCutoffDate(), locale },
    tags: ["category:mini-boys"],
  });

  return {
    models: data?.models || [],
    categoryInfo: data?.categoryInfo || null,
  };
});

// -------------------------------------------------------
// Metadata
// -------------------------------------------------------
export async function generateMetadata({ params }) {
  const { locale } = await params;

  if (!LOCALES.includes(locale)) return {};

  const { categoryInfo } = await getData(locale);
  const seo = categoryInfo?.seo || {};

  return {
    title:
      seo?.[locale]?.title ??
      (locale === "pl"
        ? "Mali chłopcy do reklam i sesji zdjęciowych | MiniModels"
        : "Small boys for commercials and photo shoots | MiniModels"),
    description: seo?.[locale]?.description ?? "",
    keywords: seo?.[locale]?.keywords ?? "",
  };
}

// -------------------------------------------------------
// Strona
// -------------------------------------------------------
export default async function MiniBoysPage({ params }) {
  const { locale } = await params;

  if (!LOCALES.includes(locale)) notFound();

  const tr = {
    pl: { noModels: "Brak modeli w tej kategorii." },
    en: { noModels: "No models in this category." },
  }[locale];

  const nameColor = NameColorSwitcher("mini-boys");

  const { models, categoryInfo: category } = await getData(locale);

  const bgImage = category?.bgImage
    ? urlFor(category.bgImage).auto("format").quality(80).url()
    : null;

  return (
    <main className="mx-auto min-h-screen bg-white pt-14 lg:pt-20 pb-12">
      {/* Header */}
      <PageHeader bgImage={bgImage} title={category?.pageTitle?.[locale]} />
      <section className="mx-auto container max-w-7xl pt-12">
        {models?.length === 0 ? (
          <p className="text-center text-slate-400 py-20">{tr.noModels}</p>
        ) : (
          <div className="flex flex-row flex-wrap justify-center gap-2 transition-all duration-200">
            {models?.map((model) => (
              <ModelCard
                key={model._id}
                model={model}
                locale={locale}
                category="mini-boys"
                nameColor={nameColor}
              />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
