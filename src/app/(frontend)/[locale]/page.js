// src/app/[locale]/page.js
import { ParallaxSection } from "@/components/parallaxSection";
import { LOCALES } from "@/lib/locales";
import { sanityFetch } from "@/sanity/lib/client";
import { HOME_PAGE_QUERY } from "@/sanity/lib/queries";
import { notFound } from "next/navigation";
import imgCollage from "@/assets/images/lay_mini-boy-girl.webp";
import imgDreams from "@/assets/images/lay_marzenia-zdj.webp";
import imgShowBusiness from "@/assets/images/lay_show_biznes.webp";
import { SectionContent } from "@/components/sectionContent";
import { slides } from "@/lib/logotypes";
import { Hero } from "@/components/hero";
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
    query: HOME_PAGE_QUERY,
    params: { locale },
    revalidate: false,
    tags: ["homePage"],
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
        ? "Zapraszamy | MiniModels"
        : "Welcome | MiniModels"),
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

  if (!data) notFound();

  const [section1, section2, section3, section4, section5, section6] =
    data?.sections ?? [];

  const imgSection1Bg = urlFor(section1?.bgImage)
    .auto("format")
    .quality(80)
    .url();

  const imgSection2Bg = urlFor(section2?.bgImage)
    .auto("format")
    .quality(80)
    .url();

  const imgSection3Bg = urlFor(section3?.bgImage)
    .auto("format")
    .quality(80)
    .url();

  const imgSection4Bg = urlFor(section4?.bgImage)
    .auto("format")
    .quality(80)
    .url();

  const imgSection5Bg = urlFor(section5?.bgImage)
    .auto("format")
    .quality(80)
    .url();

  const imgSection6Bg = urlFor(section6?.bgImage)
    .auto("format")
    .quality(80)
    .url();

  const imgPartnersUp = urlFor(section1?.bgImage2)
    .auto("format")
    .quality(80)
    .url();

  const imgPartnersDown = urlFor(section2?.bgImage2)
    .auto("format")
    .quality(80)
    .url();

  return (
    <main>
      <Hero
        locale={locale}
        texts={section1?.texts}
        video={section1?.video}
        bgImage={imgSection1Bg}
        image={imgPartnersUp}
        button={section1?.button}
      />
      <ParallaxSection
        bgImage={imgSection2Bg}
        parallaxAnchor="section2"
        sectionEnlargment="300"
      >
        <div className="mx-auto h-full grid grid-cols-1 place-content-between text-center gap-10">
          <div
            className="w-full h-48"
            style={{ backgroundImage: `url(${imgPartnersDown})` }}
          ></div>
          {/* <Image
            src={imgPartnersDown}
            alt={`${locale === "pl" ? "Logotypy partnerów Minimodels" : "Logos of Minimodels partners"}`}
          /> */}
          <SectionContent
            texts={section2?.texts}
            locale={locale}
            image={imgCollage}
            imageAlt={
              locale === "pl" ? "Kolaż mini-modeli" : "Collage of minimodels"
            }
            imageLeft={true}
            loraFontFirst={false}
            anchor="section3"
            textBreak={false}
          />
        </div>
      </ParallaxSection>
      <ParallaxSection
        bgImage={imgSection3Bg}
        parallaxAnchor="section3"
        sectionEnlargment="300"
      >
        <div className="mx-auto h-full grid grid-cols-1 place-content-end text-center gap-10">
          <SectionContent
            texts={section3?.texts}
            locale={locale}
            image={imgDreams}
            imageAlt={locale === "pl" ? "Marzenia" : "Dreams"}
            imageLeft={false}
            loraFontFirst={false}
            anchor="section4"
            textBreak={false}
          />
        </div>
      </ParallaxSection>
      <ParallaxSection
        bgImage={imgSection4Bg}
        parallaxAnchor="section4"
        sectionEnlargment="300"
      >
        <div className="mx-auto h-full grid grid-cols-1 place-content-end text-center gap-10">
          <SectionContent
            texts={section4?.texts}
            locale={locale}
            slides={slides}
            imageLeft={true}
            loraFontFirst={false}
            anchor="section5"
            textBreak={false}
          />
        </div>
      </ParallaxSection>
      <ParallaxSection
        bgImage={imgSection5Bg}
        parallaxAnchor="section5"
        sectionEnlargment="300"
      >
        <div className="mx-auto h-full grid grid-cols-1 place-content-end text-center gap-10">
          <SectionContent
            texts={section5?.texts}
            locale={locale}
            image={imgShowBusiness}
            imageAlt={locale === "pl" ? "Show Business" : "Show Business"}
            imageLeft={false}
            loraFontFirst={false}
            button={section5?.button}
            anchor="section6"
            textBreak={false}
          />
        </div>
      </ParallaxSection>
      <ParallaxSection
        bgImage={imgSection6Bg}
        parallaxAnchor="section6"
        sectionEnlargment="300"
      >
        <div className="mx-auto h-full grid grid-cols-1 place-content-end text-center gap-10">
          <SectionContent
            texts={section6?.texts}
            locale={locale}
            video={section6?.video}
            imageLeft={true}
            loraFontFirst={true}
            anchor="section7"
            textBreak={true}
          />
        </div>
      </ParallaxSection>
    </main>
  );
}
