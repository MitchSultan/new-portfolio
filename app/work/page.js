import Image from "next/image";
import Link from "next/link";
import Navbar from "../components/navbar";
import Footer from "../components/footer";
import WorkMotion from "./WorkMotion";
import { portfolioProjects } from "../../lib/portfolio-projects";
import { pageMetadata } from "../../lib/seo";

export const metadata = pageMetadata({
  title: "Selected Work",
  description:
    "Selected website projects by Mitch Sultan. Explore each project as an editorial case study.",
  path: "/work",
});

function ProjectCover({ project }) {
  if (!project.cover.src) {
    return (
      <div
        role="img"
        aria-label={project.cover.alt}
        className="flex aspect-[16/9] items-center justify-center bg-[#f2f2ef] px-6 text-center text-sm text-[#595959]"
      >
        TODO: Supply a 16:9 or 16:10 cover image.
      </div>
    );
  }

  return (
    <div className="relative aspect-[16/9] overflow-hidden bg-[#f2f2ef]">
      <Image
        src={project.cover.src}
        alt={project.cover.alt}
        fill
        sizes="(max-width: 767px) calc(100vw - 32px), (max-width: 1439px) 46vw, 680px"
        className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.025]"
      />
    </div>
  );
}

export default function WorkPage() {
  return (
    <>
      <Navbar />
      <main className="bg-white text-[#171717]">
        <WorkMotion>
          <div className="mx-auto w-full max-w-[1440px] px-4 pb-[clamp(5rem,12vw,11rem)] pt-[clamp(5rem,12vw,11rem)] md:px-8">
            <header className="mb-[clamp(4rem,9vw,8rem)] max-w-5xl">
              <p className="mb-6 text-sm uppercase tracking-[0.16em] text-[#737373]">
                Portfolio
              </p>
              <h1 className="font-display text-[clamp(3rem,8vw,7rem)] font-medium leading-[0.96] tracking-[-0.06em] text-[#171717]">
                Selected work
              </h1>
              <p className="mt-8 max-w-[62ch] text-lg leading-relaxed text-[#595959] md:text-xl">
                A selection of projects, told one case at a time.
              </p>
            </header>

            <h2 className="sr-only">Project case studies</h2>
            <div className="grid grid-cols-1 gap-x-8 gap-y-[clamp(4rem,9vw,8rem)] md:grid-cols-2 md:gap-x-10">
              {portfolioProjects.map((project) => (
                <article key={project.slug} data-work-reveal>
                  <Link
                    href={`/work/${project.slug}`}
                    className="group block focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-[#171717]"
                  >
                    <ProjectCover project={project} />
                    <div className="pt-5 md:pt-6">
                      <h2 className="font-display text-2xl font-medium leading-tight tracking-tight text-[#171717] md:text-3xl">
                        {project.title}
                      </h2>
                      <p className="mt-2 max-w-[62ch] text-base leading-relaxed text-[#595959] md:text-lg">
                        {project.summary}
                      </p>
                    </div>
                  </Link>
                </article>
              ))}
            </div>
          </div>
        </WorkMotion>
      </main>
      <Footer />
    </>
  );
}
