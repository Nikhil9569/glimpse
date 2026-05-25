import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function ProjectNotFound() {
  return (
    <main className="max-w-md mx-auto px-6 py-20 text-center">
      <h1 className="text-2xl font-bold tracking-tight mb-3">
        Project not found
      </h1>
      <p className="text-stone-600 mb-6">
        The project you&apos;re looking for doesn&apos;t exist or has been
        removed.
      </p>
      <Button asChild>
        <Link href="/">Browse all projects</Link>
      </Button>
    </main>
  );
}