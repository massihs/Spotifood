"use client";

import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { setSuperAdminAction } from "../actions";

/** Grants or revokes platform super admin, after an explicit confirmation. */
export function SuperAdminToggle({
  userId,
  name,
  isSuperAdmin,
}: {
  userId: string;
  name: string;
  isSuperAdmin: boolean;
}) {
  const t = useTranslations("admin.users");
  return (
    <form
      action={setSuperAdminAction}
      onSubmit={(e) => {
        const msg = isSuperAdmin ? t("revokeConfirm", { name }) : t("grantConfirm", { name });
        if (!window.confirm(msg)) e.preventDefault();
      }}
    >
      <input type="hidden" name="userId" value={userId} />
      <input type="hidden" name="grant" value={isSuperAdmin ? "0" : "1"} />
      <Button type="submit" size="sm" variant={isSuperAdmin ? "ghost" : "secondary"}>
        {isSuperAdmin ? t("revoke") : t("grant")}
      </Button>
    </form>
  );
}
