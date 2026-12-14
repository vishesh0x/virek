import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight, Check } from 'lucide-react';
import { SeoHead, buildBreadcrumbSchema } from '../components/SeoHead';
import { OptimizedImage } from '../components/OptimizedImage';
import { useStudioData } from '../context/StudioDataContext';
import { toSafeDisplayImageUrl, toSafeExternalHttpUrl } from '../utils/securityValidation';

export function ProjectPage() {
  const { projectId = '' } = useParams();
  const { content } = useStudioData();
  const project = content.projects.find((item) => item.id === projectId);

  if (!project) {
    return <section className="mx-auto max-w-3xl px-5 py-24 text-center"><p className="font-mono text-xs uppercase tracking-widest text-[#666660]">Project not found</p><h1 className="mt-4 font-display text-4xl">That project is unavailable.</h1><Link to="/work" className="mt-8 inline-flex items-center gap-2 text-sm underline underline-offset-4"><ArrowLeft className="h-4 w-4" />Back to work</Link></section>;
  }

  const image = toSafeDisplayImageUrl(project.image);
  const url = toSafeExternalHttpUrl(project.url);

  return <>
    <SeoHead title={`${project.name} | Virek`} description={project.summary} canonicalPath={`/work/${project.id}`} schema={[
      buildBreadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'Work', path: '/work' }, { name: project.name, path: `/work/${project.id}` }]),
      { '@type': 'SoftwareApplication', name: project.name, description: project.summary, applicationCategory: project.category, url },
    ]} />
    <article className="mx-auto max-w-[1280px] px-5 py-12 sm:px-8 sm:py-20">
      <Link to="/work" className="inline-flex items-center gap-2 text-xs text-[#555550] dark:text-[#A0A09A] hover:text-[#111111] dark:hover:text-white"><ArrowLeft className="h-4 w-4" />All projects</Link>
      <header className="grid gap-10 py-12 lg:grid-cols-[1fr_0.8fr] lg:items-end sm:py-16">
        <div className="space-y-5"><p className="font-mono text-xs uppercase tracking-[0.14em] text-[#666660] dark:text-[#8E8E88]">{project.category} · {project.availability}</p><h1 className="max-w-[12ch] font-display text-5xl font-medium leading-[0.98] tracking-[-0.04em] sm:text-7xl">{project.name}</h1><p className="max-w-2xl text-xl font-medium leading-snug text-[#333330] dark:text-[#D4D4CE]">{project.headline}</p></div>
        <div className="space-y-5"><p className="text-base leading-relaxed text-[#555550] dark:text-[#A0A09A]">{project.summary}</p><a href={url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full bg-[#111111] px-5 py-3 text-xs font-medium text-white dark:bg-white dark:text-black">Visit project <ArrowUpRight className="h-4 w-4" /></a></div>
      </header>
      <div className="overflow-hidden rounded-2xl border border-[#E2E2DC] bg-white dark:border-[#343439] dark:bg-[#17171A]"><OptimizedImage src={image} alt={project.imageAlt} width={1440} widths={[640, 960, 1440]} sizes="(max-width: 1280px) 100vw, 1280px" className="h-[360px] w-full object-cover sm:h-[620px]" /></div>
      {project.screenshots.length > 0 && <section aria-label={`${project.name} screenshots`} className="py-12 sm:py-16"><div className="mb-6 flex items-end justify-between gap-4"><div><p className="font-mono text-xs uppercase tracking-[0.14em] text-[#666660] dark:text-[#8E8E88]">Inside the product</p><h2 className="mt-2 font-display text-2xl tracking-tight">Screenshots</h2></div><p className="text-xs text-[#666660] dark:text-[#8E8E88]">{project.screenshots.length} images</p></div><div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">{project.screenshots.map((screen) => <figure key={screen.id} className="overflow-hidden rounded-xl border border-[#E2E2DC] bg-white dark:border-[#343439] dark:bg-[#17171A]"><div className="aspect-[4/3] bg-[#F0F0EC] p-3 dark:bg-[#202024]"><OptimizedImage src={toSafeDisplayImageUrl(screen.src)} alt={screen.alt} width={800} widths={[400, 800]} sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw" fit="scale-down" className="h-full w-full object-contain" /></div><figcaption className="px-4 py-3 text-xs font-medium text-[#333330] dark:text-[#D4D4CE]">{screen.title}</figcaption></figure>)}</div></section>}
      <section className="grid gap-10 py-16 sm:grid-cols-[0.7fr_1.3fr] sm:py-24"><div><p className="font-mono text-xs uppercase tracking-[0.14em] text-[#666660]">Project overview</p><h2 className="mt-3 font-display text-3xl tracking-tight">What we built</h2></div><div className="space-y-6"><p className="text-base leading-relaxed text-[#555550] dark:text-[#A0A09A]">{project.summary}</p><ul className="divide-y divide-[#E2E2DC] dark:divide-[#343439]">{project.highlights.map((item) => <li key={item} className="flex gap-3 py-4 text-sm leading-relaxed text-[#333330] dark:text-[#D4D4CE]"><Check className="mt-0.5 h-4 w-4 shrink-0" />{item}</li>)}</ul></div></section>
      <section className="rounded-2xl bg-[#ECECE7] p-8 dark:bg-[#1C1C20] sm:flex sm:items-center sm:justify-between sm:p-12"><div><p className="font-mono text-xs uppercase tracking-[0.14em] text-[#666660] dark:text-[#8E8E88]">Have a similar challenge?</p><h2 className="mt-3 font-display text-3xl tracking-tight">Let’s build something useful.</h2></div><Link to={`/contact?similar=${encodeURIComponent(project.name)}`} className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#111111] px-5 py-3 text-xs font-medium text-white dark:bg-white dark:text-black sm:mt-0">Start a project <ArrowUpRight className="h-4 w-4" /></Link></section>
    </article>
  </>;
}
