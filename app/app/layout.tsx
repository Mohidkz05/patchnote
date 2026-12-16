import Link from "next/link";
import { Wordmark } from "@/components/ui";

export default function WorkspaceLayout({ children }: LayoutProps<"/app">) {
  return (
    <div className="bg-stock flex flex-1 flex-col">
      <header className="border-thermal bg-kraft border-b-4">
        <div className="frame flex items-center justify-between">
          <Wordmark />
          <nav aria-label="Workspace">
            <Link href="/app" className="inline-flex min-h-11 items-center font-mono text-xs tracking-[0.12em] underline">
              ALL PROJECTS
            </Link>
          </nav>
        </div>
      </header>
      {children}
    </div>
  );
}
