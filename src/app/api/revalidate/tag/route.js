import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { parseBody } from "next-sanity/webhook";

const REVALIDATE_PROFILE = "max"; // lub { expire: 0 } jeśli ma być natychmiastowe wygaśnięcie

const STATIC_TYPES = new Set([
  "homePage",
  "aboutUsPage",
  "faqPage",
  "castingPage",
  "contactPage",
  "teamSection",
  "contactSection",
  "castingSection"
]);

function extractCategoryTitle(category) {
  if (!category) return null;
  if (typeof category === "string") return category.trim() || null;
  if (typeof category.title === "string") return category.title.trim() || null;
  return null;
}

function extractSlugCurrent(slug) {
  if (!slug) return null;
  if (typeof slug === "string") return slug.trim() || null;
  if (typeof slug.current === "string") return slug.current.trim() || null;
  return null;
}

function collectFallbackTags(item, targetSet) {
  if (!item || typeof item !== "object") return;

  const docType = item._type;
  if (!docType) return;

  if (docType === "model") {
    const categoryTitle = extractCategoryTitle(item.category);
    const slugCurrent = extractSlugCurrent(item.slug);

    if (categoryTitle) targetSet.add(`category:${categoryTitle}`);
    if (slugCurrent) targetSet.add(`model:${slugCurrent}`);
    return;
  }

  if (docType === "modelCategory") {
    const categoryTitle = extractCategoryTitle(item);
    if (categoryTitle) targetSet.add(`category:${categoryTitle}`);
    return;
  }

  if (STATIC_TYPES.has(docType)) {
    targetSet.add(docType);
  }
}

export async function POST(req) {
  try {
    if (!process.env.SANITY_REVALIDATE_SECRET) {
      return new Response(
        "Missing environment variable SANITY_REVALIDATE_SECRET",
        { status: 500 },
      );
    }

    const { isValidSignature, body } = await parseBody(
      req,
      process.env.SANITY_REVALIDATE_SECRET,
      true,
    );

    if (!isValidSignature) {
      return NextResponse.json(
        { ok: false, error: "Invalid signature" },
        { status: 401 },
      );
    }

    // const doc = body?.document;
    // const prev = body?.previous;

    const tagsToRevalidate = new Set();

    // 1. Kategorie (obecna i poprzednia przy przeniesieniu modelu)
    // const nextCategory = doc?.category?.title;
    // const prevCategory = prev?.category?.title;
    // if (nextCategory) tagsToRevalidate.add(`category:${nextCategory}`);
    // if (prevCategory) tagsToRevalidate.add(`category:${prevCategory}`);

    // 2. Slug modelu (obecny i poprzedni przy zmianie w modelu)
    // const nextSlug = doc?.slug?.current;
    // const prevSlug = prev?.slug?.current;
    // if (nextSlug) tagsToRevalidate.add(`model:${nextSlug}`);
    // if (prevSlug) tagsToRevalidate.add(`model:${prevSlug}`);

    // 3. Strony statyczne po _type (jeśli nie idą przez body.tags)
    // const docType = doc?._type ?? prev?._type;
    // const staticTypes = new Set([
    //   "homePage",
    //   "aboutUsPage",
    //   "faqPage",
    //   "castingPage",
    //   "contactPage",
    //   "teamSection"
    // ]);
    
    // if (docType && staticTypes.has(docType)) {
    //   tagsToRevalidate.add(docType);
    // }

    // 4. Tagi przesłane bezpośrednio z Sanity
    // if (Array.isArray(body?.tags)) {
    //   for (const tag of body.tags) {
    //     if (typeof tag === "string" && tag.trim()) {
    //       tagsToRevalidate.add(tag.trim());
    //     }
    //   }
    // }

    // Wyciąganie slug i category niezależnie od eventu
    // const changedSlug = doc?.slug?.current ?? prev?.slug?.current;
    // const category = doc?.category?.title ?? prev?.category?.title;
    // const revalidatedTags = [];

    // 1. Rewalidacja kategorii (odświeża listy i nawigację w kategorii)
    // if (category) {
    //   const categoryTag = `category:${category}`;
    //   revalidateTag(categoryTag);
    //   revalidatedTags.push(categoryTag);
    // }

    // 2. Rewalidacja zmienionego modelu
    // if (changedSlug) {
    //   const modelTag = `model:${changedSlug}`;
    //   revalidateTag(modelTag);
    //   revalidatedTags.push(modelTag);
    // }

    // 3. Obsługa tagów przesłanych bezpośrednio z Sanity
    // if (Array.isArray(body?.tags) && body.tags.length > 0) {
    //   body.tags.forEach((tag) => {
    //     revalidateTag(tag);
    //     revalidatedTags.push(tag);
    //   });
    // }

    // 1. Tagi przesłane bezpośrednio z projekcji GROQ w webhooku Sanity
    if (Array.isArray(body?.tags)) {
      for (const tag of body.tags) {
        if (typeof tag === "string" && tag.trim()) {
          tagsToRevalidate.add(tag.trim());
        }
      }
    }

    // 2. Bezpieczny fallback dla Create / Update / Delete (oraz przeniesienia kategorii / zmiany sluga)
    collectFallbackTags(body?.document, tagsToRevalidate);
    collectFallbackTags(body?.previous, tagsToRevalidate);

    const revalidated = Array.from(tagsToRevalidate);

    // for (const tag of tagsToRevalidate) {
    //   revalidateTag(tag, REVALIDATE_PROFILE);
    // }

    for (const tag of revalidated) {
      revalidateTag(tag, REVALIDATE_PROFILE);
    }

    if (revalidated.length > 0) {
      return NextResponse.json({ ok: true, revalidated });
    }

    // if (revalidatedTags.length > 0) {
    //   return NextResponse.json({
    //     ok: true,
    //     revalidated: revalidatedTags,
    //   });
    // }

    return NextResponse.json({
      ok: true,
      message: "No matching tags to revalidate",
    });
  } catch (err) {
    console.error("Webhook revalidation error:", err);
    return new Response(err?.message || "Webhook error", { status: 500 });
  }
}
