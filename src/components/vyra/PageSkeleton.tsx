import { useTranslation } from "react-i18next";

export function PageSkeleton() {
  const { t } = useTranslation();
  return <div role="status" aria-label={t("common.loading")} className="space-y-5 px-4 py-5">
    <div className="skeleton h-12 w-full" />
    {[0, 1, 2].map((item) => <div key={item} className="space-y-4 border-b border-border py-5" aria-hidden="true">
      <div className="flex gap-3"><div className="skeleton size-11 rounded-full" /><div className="flex-1 space-y-2"><div className="skeleton h-4 w-2/5" /><div className="skeleton h-3 w-1/4" /></div></div>
      <div className="skeleton h-4 w-full" /><div className="skeleton h-4 w-3/4" /><div className="skeleton h-36 w-full" />
    </div>)}
  </div>;
}