import type { Metadata } from "next";
import {
  FixedExpenseList,
  FixedExpenseModal,
} from "@/components/settings/FixedExpenseList";
import { SettingsForm } from "@/components/settings/SettingsForm";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { requireManager } from "@/lib/auth";
import { getFixedExpenses, getSettings } from "@/services/settings";

export const metadata: Metadata = { title: "Settings" };

export default async function SettingsPage() {
  const { societyId } = await requireManager();
  const [settings, fixedExpenses] = await Promise.all([
    getSettings(societyId),
    getFixedExpenses(societyId),
  ]);

  return (
    <>
      <PageHeader title="Settings" />
      <div className="grid items-start gap-6 lg:grid-cols-2">
        <Card title="Society and maintenance">
          <SettingsForm settings={settings} />
        </Card>
        <Card title="Fixed monthly expenses" flush aside={<FixedExpenseModal />}>
          <FixedExpenseList items={fixedExpenses} />
        </Card>
      </div>
    </>
  );
}
