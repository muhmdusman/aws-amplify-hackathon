import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LessonPlayer } from "@/components/lesson/LessonPlayer";
import { defaultParams, getLesson, LESSONS } from "@/lessons/registry";

export const dynamicParams = false;

export function generateStaticParams() {
  return LESSONS.map((l) => ({ slug: l.slug }));
}

export async function generateMetadata({ params }: PageProps<"/lesson/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const l = getLesson(slug);
  return l ? { title: l.title, description: l.summary } : {};
}

export default async function LessonPage({ params }: PageProps<"/lesson/[slug]">) {
  const { slug } = await params;
  const lesson = getLesson(slug);
  if (!lesson) notFound();
  const i = LESSONS.indexOf(lesson);
  const next = LESSONS[i + 1];
  return <LessonPlayer lesson={lesson} defaults={defaultParams(lesson)} nextHref={next ? `/lesson/${next.slug}` : null} />;
}
