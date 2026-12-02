import { Suspense } from "react";
import { getFormatter, getTranslations } from "next-intl/server";
import { or, sql, desc, eq } from "drizzle-orm";
import { PageHeader } from "@/components/dashboard/app-shell";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { requireSuperAdmin } from "@/server/auth/current";
import { db } from "@/server/db/client";
import { users } from "@/server/db/schema";
import { AccessSummary, AdminAccess } from "../users/admin-access";
import { sms } from "@/server/infra/sms";
import { NewTeamMember, SmsStatus, TeamMemberActions } from "./team-ui";

/** The Spotifood team: accounts with admin access, created and managed by super admins only. */
export default function AdminTeamPage() {
  return (
    <Suspense fallback={<div className="h-40 animate-pulse rounded-2xl bg-surface-2" />}>
      <Team />
    </Suspense>
  );
}

async function Team() {
  const me = await requireSuperAdmin();
  const primary = (process.env.SEED_SUPERADMIN_EMAIL ?? "admin@spotifood.local").toLowerCase();
  const [t, format, rows] = await Promise.all([
    getTranslations("admin.team"),
    getFormatter(),
    db
      .select({
        id: users.id,
        email: users.email,
        fullName: users.fullName,
        phone: users.phone,
        isSuperAdmin: users.isSuperAdmin,
        adminSections: users.adminSections,
        status: users.status,
        lastLoginAt: users.lastLoginAt,
      })
      .from(users)
      .where(or(eq(users.isSuperAdmin, true), sql`cardinality(${users.adminSections}) > 0`))
      .orderBy(desc(users.isSuperAdmin), users.fullName),
  ]);

  return (
    <>
      <PageHeader title={t("title")} description={t("subtitle")} actions={<NewTeamMember />} />
      <SmsStatus provider={sms().name} />
      <Card className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="border-b border-border text-fg-muted">
            <tr>
              <th className="px-5 py-3 text-start font-medium">{t("name")}</th>
              <th className="px-5 py-3 text-start font-medium">{t("access")}</th>
              <th className="px-5 py-3 text-start font-medium">{t("lastLogin")}</th>
              <th className="px-5 py-3 text-end font-medium">
                <span className="sr-only">{t("actions")}</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {rows.map((u) => {
              const locked = u.id === me.id || u.email.toLowerCase() === primary;
              return (
                <tr key={u.id} className={u.status === "disabled" ? "opacity-60" : undefined}>
                  <td className="px-5 py-3 align-top">
                    <p className="font-medium">
                      {u.fullName} {u.id === me.id ? <Badge tone="neutral">{t("you")}</Badge> : null}
                      {u.status === "disabled" ? <Badge tone="neutral">{t("disabled")}</Badge> : null}
                    </p>
                    <p className="text-xs text-fg-subtle">
                      <span dir="ltr">{u.email}</span>
                      {u.phone ? (
                        <>
                          {" • "}
                          <span dir="ltr">{u.phone}</span>
                        </>
                      ) : null}
                    </p>
                  </td>
                  <td className="max-w-md px-5 py-3 align-top">
                    <AccessSummary isSuperAdmin={u.isSuperAdmin} grants={u.adminSections} />
                  </td>
                  <td className="px-5 py-3 align-top whitespace-nowrap text-fg-muted">
                    {u.lastLoginAt
                      ? format.dateTime(u.lastLoginAt, { dateStyle: "medium", timeStyle: "short" })
                      : t("never")}
                  </td>
                  <td className="px-5 py-3 text-end align-top">
                    {locked ? (
                      <span className="text-xs text-fg-subtle">
                        {u.id === me.id ? t("you") : t("primary")}
                      </span>
                    ) : (
                      <div className="flex flex-wrap justify-end gap-1.5">
                        <AdminAccess
                          userId={u.id}
                          name={u.fullName}
                          isSuperAdmin={u.isSuperAdmin}
                          sections={u.adminSections}
                        />
                        <TeamMemberActions userId={u.id} name={u.fullName} status={u.status} />
                      </div>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </Card>
      <p className="mt-3 text-sm text-fg-muted">{t("footnote")}</p>
    </>
  );
}
