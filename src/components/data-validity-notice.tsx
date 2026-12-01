const formatDate = (iso: string) => iso.split("-").reverse().join("/");

/** Data de hoje em Fortaleza, no formato `AAAA-MM-DD`. */
const todayInFortaleza = () =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "America/Fortaleza" }).format(new Date());

export function DataValidityNotice({ validFrom, validUntil }: { validFrom: string; validUntil: string }) {
  const expired = todayInFortaleza() > validUntil;

  return (
    <p
      className={
        expired
          ? "rounded-md border border-destructive/40 bg-destructive/5 p-3 text-sm"
          : "text-sm text-muted-foreground"
      }
    >
      {expired && <strong>Atenção: estes horários estão vencidos e podem ter mudado. </strong>}
      Dados da ETUFOR válidos de {formatDate(validFrom)} a {formatDate(validUntil)}.
    </p>
  );
}
