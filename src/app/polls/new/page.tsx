import { PageShell } from "@/components/layout/PageShell";
import { PollForm } from "@/components/PollForm";

export default function NewPoll() {
  return (
    <PageShell
      back={{ href: "/polls", label: "All polls" }}
      eyebrow="POLLS"
      title={<>Create a poll<span className="headline-period">.</span></>}
      lede="Every passport gets one vote. UniPass covers the network fee."
    >
      <PollForm />
    </PageShell>
  );
}
