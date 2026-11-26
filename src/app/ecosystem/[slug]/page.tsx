import Link from "@/components/ui/AppLink";
import { notFound } from "next/navigation";
import { BookOpen } from "lucide-react";
import { PageShell } from "@/components/layout/PageShell";
import { KindIcon } from "@/components/ui/KindIcon";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const program = await db.program.findUnique({ where: { slug } }).catch(() => null);
  if (!program || program.kind !== "ECOSYSTEM") notFound();
  const extra = program.extra as { partnerName: string; questText: string; redirectAllowList: string[] };

  return (
    <PageShell
      back={{ href: "/ecosystem", label: "All ecosystem programs" }}
      eyebrow={`ECOSYSTEM PROGRAM · ${extra.partnerName}`}
      title={program.title}
      lede={program.description}
      wide
    >
      <div className="detail-layout">
        <section className="card" aria-labelledby="signin-title">
          <div className="list-card-top">
            <h2 id="signin-title">Sign in with UniPass</h2>
            <KindIcon kind="ecosystem" />
          </div>
          <p className="pre-line">{extra.questText}</p>
          <p>Send students to:</p>
          <pre className="inline-code-block"><code>/connect?program={program.id}&amp;redirect_uri=&lt;your-callback&gt;&amp;state=&lt;random&gt;</code></pre>
        </section>
        <aside className="detail-aside" aria-label="Integration">
          <div className="card">
            <h2 className="aside-title">Allowed callbacks</h2>
            <ul className="code-list">
              {extra.redirectAllowList.map(uri => <li key={uri}><code>{uri}</code></li>)}
            </ul>
            <Link className="button button-dark button-block" href="/developers#signin"><BookOpen size={18} aria-hidden="true" /> Read the integration guide</Link>
          </div>
        </aside>
      </div>
    </PageShell>
  );
}
