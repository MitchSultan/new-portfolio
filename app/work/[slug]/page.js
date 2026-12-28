import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import Navbar from "../../components/navbar";
import Footer from "../../components/footer";
import WorkMotion from "../WorkMotion";
import {
  getNextPortfolioProject,
  getPortfolioProject,
  portfolioProjects,
} from "../../../lib/portfolio-projects";
import { pageMetadata, SITE_URL } from "../../../lib/seo";

export const dynamicParams = false;

export function generateStaticParams() {
  return portfolioProjects.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const project = getPortfolioProject(slug);
  if (!project) return {};

  return pageMetadata({
    title: `${project.title} — Case Study`,
    description: project.summary,
    path: `/work/${project.slug}`,
    image: `/work/${project.slug}/opengraph-image`,
  });
}

function ImagePlaceholder({ alt, portrait = false }) {
  return (
    <div
      role="img"
      aria-label={alt}
      className={`flex w-full items-center justify-center bg-white/70 px-6 text-center text-sm leading-relaxed text-[#595959] ${
        portrait ? "aspect-[3/4]" : "aspect-[16/9]"
      }`}
    >
      TODO: Supply a {portrait ? "3:4 portrait image" : "16:9 or 16:10 image"}{" "}
      ({portrait ? "recommended 1600 x 2133 px" : "recommended 2400 x 1350 px"}).
    </div>
  );
}

function CaseImage({
  src,
  alt,
  priority = false,
  sizes = "100vw",
  portrait = false,
}) {
  if (!src) return <ImagePlaceholder alt={alt} portrait={portrait} />;

  return (
    <Image
      src={src}
      alt={alt}
      fill
      priority={priority}
      sizes={sizes}
      className="object-cover"
    />
  );
}

function ContentBlock({ block, tint }) {
  if (block.type === "text") {
    return (
      <section
        data-work-reveal
        className="grid grid-cols-12 py-[clamp(4rem,9vw,8rem)]"
      >
        <div className="col-span-10 col-start-2 max-w-[62ch] md:col-span-6 md:col-start-3 lg:col-span-5 lg:col-start-4">
          <h2 className="font-display text-2xl font-medium tracking-tight text-[#171717] md:text-3xl">
            {block.heading}
          </h2>
          <p className="mt-5 text-lg leading-[1.65] text-[#404040] md:text-xl">
            {block.paragraph}
          </p>
        </div>
      </section>
    );
  }

  if (block.type === "statement") {
    return (
      <section
        data-work-reveal
        className="py-[clamp(4rem,9vw,8rem)]"
      >
        <p className="mx-auto max-w-5xl text-center font-display text-3xl font-medium leading-tight tracking-tight text-[#171717] md:text-5xl">
          {block.text}
        </p>
      </section>
    );
  }

  if (block.type === "portraitPair") {
    return (
      <section
        data-work-reveal
        className="grid grid-cols-1 gap-4 py-[clamp(3rem,7vw,6rem)] md:grid-cols-2 md:gap-6"
      >
        {block.images.map((image, index) => (
          <div
            key={`${image.src || image.alt}-${index}`}
            className="p-4 md:p-8"
            style={{ backgroundColor: tint }}
          >
            <div className="relative aspect-[3/4] overflow-hidden">
              <CaseImage
                src={image.src}
                alt={image.alt}
                sizes="(max-width: 767px) calc(100vw - 64px), 45vw"
                portrait
              />
            </div>
          </div>
        ))}
      </section>
    );
  }

  if (block.type === "portrait") {
    return (
      <section
        data-work-reveal
        className="mx-auto w-full max-w-[980px] py-[clamp(3rem,7vw,6rem)]"
      >
        <div className="p-4 md:p-10" style={{ backgroundColor: tint }}>
          <div className="relative aspect-[3/4] overflow-hidden">
            <CaseImage
              src={block.src}
              alt={block.alt}
              sizes="(max-width: 767px) calc(100vw - 64px), 65vw"
              portrait
            />
          </div>
        </div>
      </section>
    );
  }

  if (block.type === "wide") {
    return (
      <section
        data-work-reveal
        className="py-[clamp(3rem,7vw,6rem)]"
      >
        <div className="relative aspect-[16/9] overflow-hidden bg-[#f2f2ef]">
          <CaseImage
            src={block.src}
            alt={block.alt}
            sizes="(max-width: 767px) 100vw, 92vw"
          />
        </div>
      </section>
    );
  }

  return null;
}

function ShareLinks({ project }) {
  const pageUrl = new URL(`/work/${project.slug}`, SITE_URL).toString();
  const encodedUrl = encodeURIComponent(pageUrl);
  const encodedTitle = encodeURIComponent(project.title);

  return (
    <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-sm">
      <a
        href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        className="underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#171717]"
      >
        Share on LinkedIn
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
      <a
        href={`https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedTitle}`}
        target="_blank"
        rel="noopener noreferrer"
        className="underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#171717]"
      >
        Share on X
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
    </div>
  );
}

export default async function WorkCaseStudyPage({ params }) {
  const { slug } = await params;
  const project = getPortfolioProject(slug);
  if (!project) notFound();

  const nextProject = getNextPortfolioProject(slug);

  return (
    <>
      <Navbar />
      <main className="bg-white text-[#171717]">
        <WorkMotion>
          <article>
            <header className="mx-auto w-full max-w-[1440px] px-4 pb-[clamp(4rem,8vw,7rem)] pt-[clamp(5rem,12vw,11rem)] md:px-8">
              <p className="mb-6 text-sm uppercase tracking-[0.16em] text-[#737373]">
                Case study <span aria-hidden>·</span>{" "}
                {project.year || "TODO: Add project year"}
              </p>
              <h1 className="max-w-6xl font-display text-[clamp(3rem,8vw,7rem)] font-medium leading-[0.96] tracking-[-0.06em] text-[#171717]">
                {project.title}
              </h1>
              <p className="mt-7 max-w-[62ch] text-xl leading-relaxed text-[#595959] md:text-2xl">
                {project.summary}
              </p>
            </header>

            <section className="mx-auto grid w-full max-w-[1440px] grid-cols-12 gap-x-6 border-t border-[#e5e5e5] px-4 py-[clamp(3rem,7vw,6rem)] md:px-8 lg:gap-x-10">
              <div className="col-span-12 max-w-[65ch] md:col-span-8">
                {project.intro.map((paragraph, index) => (
                  <p
                    key={`${project.slug}-intro-${index}`}
                    className="mb-5 text-lg leading-[1.65] text-[#404040] last:mb-0 md:text-xl"
                  >
                    {paragraph}
                  </p>
                ))}
              </div>
              <aside className="col-span-12 mt-10 md:col-span-3 md:col-start-10 md:mt-0">
                <h2 className="mb-4 text-sm uppercase tracking-[0.14em] text-[#737373]">
                  Services
                </h2>
                <ul className="space-y-2 text-base leading-relaxed text-[#262626]">
                  {project.services.map((service) => (
                    <li key={service}>{service}</li>
                  ))}
                </ul>
                <div className="mt-8">
                  {project.liveUrl ? (
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 text-sm font-medium underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#171717]"
                    >
                      Visit live site <span aria-hidden>↗</span>
                      <span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  ) : (
                    <p className="text-sm">TODO: Add the live project URL.</p>
                  )}
                  <ShareLinks project={project} />
                </div>
              </aside>
            </section>

            <figure
              data-work-reveal
              className="relative mx-auto aspect-[16/9] w-full max-w-[1440px] overflow-hidden bg-[#f2f2ef]"
            >
              {project.cover.src ? (
                <CaseImage
                  src={project.cover.src}
                  alt={project.cover.alt}
                  priority
                  sizes="100vw"
                />
              ) : (
                <ImagePlaceholder alt={project.cover.alt} />
              )}
            </figure>

            <div className="mx-auto w-full max-w-[1440px] px-4 md:px-8">
              {project.blocks.map((block, index) => (
                <ContentBlock
                  key={`${project.slug}-${block.type}-${index}`}
                  block={block}
                  tint={project.portraitTint}
                />
              ))}
            </div>

            <section
              data-work-reveal
              className="mx-auto max-w-5xl px-4 py-[clamp(5rem,12vw,11rem)] text-center md:px-8"
            >
              <p className="font-display text-[clamp(2rem,5vw,4rem)] font-medium leading-tight tracking-[-0.04em] text-[#171717]">
                {project.closingStatement}
              </p>
            </section>

            {nextProject && (
              <section className="mx-auto w-full max-w-[1440px] border-t border-[#e5e5e5] px-4 py-8 md:px-8 md:py-12">
                <Link
                  href={`/work/${nextProject.slug}`}
                  className="group flex items-end justify-between gap-6 py-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#171717]"
                >
                  <span>
                    <span className="mb-3 block text-sm uppercase tracking-[0.14em] text-[#737373]">
                      Next case study
                    </span>
                    <span className="font-display text-2xl font-medium tracking-tight md:text-4xl">
                      {nextProject.title}
                    </span>
                  </span>
                  <span
                    aria-hidden
                    className="text-2xl transition-transform group-hover:translate-x-1"
                  >
                    →
                  </span>
                </Link>
              </section>
            )}

            <section className="bg-[#f7f6f3] px-4 py-[clamp(4rem,9vw,8rem)] text-center md:px-8">
              <p className="mb-5 text-sm uppercase tracking-[0.16em] text-[#737373]">
                Have a project in mind?
              </p>
              <a
                href="https://wa.me/254703666366"
                className="inline-flex items-center gap-3 font-display text-3xl font-medium tracking-tight underline decoration-1 underline-offset-8 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-[#171717] md:text-5xl"
              >
                Let&apos;s talk <span aria-hidden>↗</span>
              </a>
            </section>
          </article>
        </WorkMotion>
      </main>
      <Footer />
    </>
  );
}
