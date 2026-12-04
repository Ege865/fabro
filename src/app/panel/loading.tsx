/** Shown while a panel page loads: the page's shape, not a spinner. */
export default function PanelLoading() {
  return (
    <div className="space-y-5" aria-busy="true" aria-label="Yükleniyor">
      <div className="skeleton h-48 w-full !rounded-[22px]" />
      <div className="grid gap-4 md:grid-cols-3">
        <div className="skeleton h-32 !rounded-[18px]" />
        <div className="skeleton h-32 !rounded-[18px]" />
        <div className="skeleton h-32 !rounded-[18px]" />
      </div>
      <div className="skeleton h-64 w-full !rounded-[18px]" />
    </div>
  );
}
