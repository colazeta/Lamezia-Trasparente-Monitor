export function PageJump({
  current,
  total,
  onPageChange,
}: {
  current: number;
  total: number;
  onPageChange: (page: number) => void;
}) {
  if (total < 4) return null;

  return (
    <form
      key={`${current}/${total}`}
      className="flex flex-wrap items-center justify-center gap-2 text-sm"
      onSubmit={(event) => {
        event.preventDefault();
        const page = Number(new FormData(event.currentTarget).get("page"));
        if (Number.isInteger(page) && page >= 1 && page <= total && page !== current)
          onPageChange(page);
      }}
    >
      <label className="flex items-center gap-2">
        Vai a pagina
        <input
          className="h-11 w-24 rounded-lg border border-border bg-background px-2 text-base tabular-nums text-foreground focus-visible:ring-2 focus-visible:ring-primary"
          name="page"
          type="number"
          inputMode="numeric"
          min={1}
          max={total}
          required
          defaultValue={current}
          onFocus={(event) => event.currentTarget.select()}
        />
      </label>
      <button
        type="submit"
        className="min-h-11 rounded-lg bg-primary px-4 font-semibold text-primary-foreground focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
      >
        Vai
      </button>
    </form>
  );
}
