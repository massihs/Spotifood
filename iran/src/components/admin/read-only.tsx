import type { ReactNode } from "react";
import { getTranslations } from "next-intl/server";
import { Eye } from "@/components/icons";

/**
 * Admin pages opened with a "view" access: a notice, and every form control inside is disabled
 * (a disabled fieldset). The server refuses the actions anyway; this only keeps the page honest.
 */
export async function AdminReadOnly({ readOnly, children }: { readOnly: boolean; children: ReactNode }) {
  if (!readOnly) return <>{children}</>;
  const t = await getTranslations("admin");
  return (
    <>
      <p className="mb-4 flex items-center gap-2 rounded-xl bg-surface-2 px-3.5 py-2.5 text-sm text-fg-muted">
        <Eye className="size-4 shrink-0" aria-hidden="true" />
        {t("readOnly")}
      </p>
      <fieldset disabled className="m-0 min-w-0 border-0 p-0">
        {children}
      </fieldset>
    </>
  );
}

/** Only the notice (pages whose buttons also browse, like the support inbox). */
export async function AdminReadOnlyNotice({ readOnly }: { readOnly: boolean }) {
  if (!readOnly) return null;
  const t = await getTranslations("admin");
  return (
    <p className="mb-4 flex items-center gap-2 rounded-xl bg-surface-2 px-3.5 py-2.5 text-sm text-fg-muted">
      <Eye className="size-4 shrink-0" aria-hidden="true" />
      {t("readOnly")}
    </p>
  );
}
