import type { Metadata } from "next";
import Form from "next/form";
import { MemberModal } from "@/components/members/MemberModal";
import { MemberTable } from "@/components/members/MemberTable";
import { Button } from "@/components/ui/Button";
import { Card, EmptyState } from "@/components/ui/Card";
import { inputClass } from "@/components/ui/Field";
import { PageHeader } from "@/components/ui/PageHeader";
import { requireManager } from "@/lib/auth";
import { getMembers } from "@/services/members";
import type { MemberView } from "@/types";

export const metadata: Metadata = { title: "Members" };

const simplify = (value: string) => value.toLowerCase().replace(/[\s-]/g, "");

function matches(member: MemberView, query: string) {
  const bikes = member.bikes.flatMap((bike) => [bike.number, bike.model]);
  return [member.flat, member.name, member.mobile, ...bikes].some((value) =>
    simplify(value).includes(simplify(query)),
  );
}

export default async function MembersPage({
  searchParams,
}: PageProps<"/members">) {
  const viewer = await requireManager();
  const { q } = await searchParams;
  const query = typeof q === "string" ? q.trim() : "";
  const members = await getMembers(viewer.societyId);
  const visible = members.filter((member) => matches(member, query));

  return (
    <>
      <PageHeader title="Members" description={`${members.length} in total`}>
        <MemberModal canSetRole={viewer.role === "admin"} />
      </PageHeader>
      <Form action="/members" className="mb-4 flex max-w-md gap-2">
        <input
          key={query}
          type="search"
          name="q"
          defaultValue={query}
          aria-label="Search members"
          placeholder="Flat, name, mobile or bike number"
          className={`${inputClass} h-10!`}
        />
        <Button type="submit" variant="secondary">
          Search
        </Button>
      </Form>
      <Card flush>
        {visible.length > 0 ? (
          <MemberTable members={visible} viewer={viewer} />
        ) : (
          <EmptyState>
            {query
              ? `No member matches “${query}”.`
              : "No members yet. Add the first flat to start collecting maintenance."}
          </EmptyState>
        )}
      </Card>
    </>
  );
}
