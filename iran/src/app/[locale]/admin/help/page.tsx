import { AdminReadOnlyNotice } from "@/components/admin/read-only";
import { canAdmin } from "@/lib/admin-sections";
import { Suspense } from "react";
import { getTranslations } from "next-intl/server";
import { PageHeader } from "@/components/dashboard/app-shell";
import { HelpEditor } from "@/components/support/help-editor";
import { requireAdmin } from "@/server/auth/current";
import { db } from "@/server/db/client";
import { listAllArticles } from "@/server/modules/support/help";
import { listCannedReplies } from "@/server/modules/support/service";

export default function AdminHelpPage() {
  return (
    <Suspense fallback={<div className="h-96 animate-pulse rounded-3xl bg-surface-2" />}>
      <Help />
    </Suspense>
  );
}

async function Help() {
  const me = await requireAdmin("help");
  const readOnly = !canAdmin(me, "help", "manage");
  const [t, articles, canned] = await Promise.all([
    getTranslations("support"),
    listAllArticles(db),
    listCannedReplies(db),
  ]);
  return (
    <>
      <PageHeader title={t("helpAdminTitle")} description={t("helpAdminSubtitle")} />
      <AdminReadOnlyNotice readOnly={readOnly} />
      <HelpEditor articles={articles} canned={canned} />
    </>
  );
}
