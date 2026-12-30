import { LearnPage, learnMetadata } from "@/components/pages/LearnPage";

export const metadata = learnMetadata("en");

export default function Page() {
  return <LearnPage lang="en" />;
}
