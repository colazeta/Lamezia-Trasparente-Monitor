import { CivicDirectory } from "@/components/layout/CivicDirectory";
import {
  useGetPublicationsTimeline,
  useGetRecentActivity,
  useGetShareStats,
  useGetStatsOverview,
  useGetTopThemes,
} from "@workspace/api-client-react";
import type { ReactNode } from "react";
import { ListUnavailable } from "@/components/ListUnavailable";
import { Skeleton } from "@/components/ui/skeleton";
import { format, parseISO } from "date-fns";
import { it } from "date-fns/locale";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import "./statistics.css";

const TIMELINE_DAYS = 90;
const number = new Intl.NumberFormat("it-IT", { useGrouping: "always" });
const millions = new Intl.NumberFormat("it-IT", { useGrouping: "always", minimumFractionDigits: 2, maximumFractionDigits: 2 });

const directory = {
  section: "Osservatorio in cifre",
  illustration: "dati",
  title: "Dati & Statistiche",
  description: "Attività dell’osservatorio, non di tutto il Comune. I dati mancanti non valgono zero.",
  related: { href: "/opendata", label: "Atlante statistico" },
} as const;

export function Statistics() {
  const { data: stats, isLoading: statsLoading, isError: statsError, error, refetch } = useGetStatsOverview();
  const { data: topThemes, isLoading: themesLoading, isError: themesError } = useGetTopThemes();
  const { data: shareStats, isLoading: shareLoading, isError: shareError } = useGetShareStats();
  const { data: activity, isLoading: activityLoading, isError: activityError } = useGetRecentActivity();
  const { data: timeline, isLoading: timelineLoading, isError: timelineError } = useGetPublicationsTimeline({
    days: TIMELINE_DAYS,
  });

  const timelineData = (timeline?.points ?? []).map((p) => ({
    day: p.day,
    count: p.count,
    label: format(parseISO(p.day), "dd MMM", { locale: it }),
  }));
  const timelineTotal = timelineData.reduce((sum, p) => sum + p.count, 0);
  const widest = Math.max(1, ...(shareStats ?? []).map((s) => s.count));

  // Nessuna delle cinque fonti risponde: lo si dice una volta, senza griglie vuote.
  if (
    statsError && themesError && shareError && activityError && timelineError &&
    !stats && !topThemes && !shareStats && !activity && !timeline
  )
    return (
      <CivicDirectory {...directory}>
        <ListUnavailable
          error={error}
          title="Statistiche non disponibili"
          subject="i dati"
          onRetry={() => void refetch()}
          alternatives={[
            { href: "/contratti", label: "Contratti pubblici", note: "Quanti, per quanto e con quale procedura" },
            { href: "/albo", label: "Albo Pretorio", note: "Gli atti pubblicati, giorno per giorno" },
            { href: "/temi", label: "Atlante dei temi", note: "Di che cosa parlano atti, proposte e sedute" },
            { href: "/opendata", label: "Dati aperti", note: "Popolazione, aeroporto, clima e turismo" },
          ]}
        />
      </CivicDirectory>
    );

  return (
    <CivicDirectory {...directory}>
      {(statsError || themesError || shareError || activityError || timelineError) && (
        <p role="status" className="st-status">
          Alcune statistiche non sono disponibili. I valori già visibili possono venire da un controllo precedente.
        </p>
      )}
      <dl className="st-figures">
        <Figure title="Voti civici espressi" value={stats?.totalRelevance} loading={statsLoading} />
        <Figure title="Condivisioni registrate" value={stats?.totalShares} loading={statsLoading} />
        <Figure title="Contratti nel database" value={stats?.contracts} loading={statsLoading} />
        <Figure
          title="Valore dei contratti"
          value={
            stats && Number.isFinite(stats.monitoredAmount)
              ? millions.format(stats.monitoredAmount / 1_000_000) + " mln €"
              : undefined
          }
          loading={statsLoading}
        />
      </dl>

      <Section
        title="Atti pubblicati all’Albo Pretorio"
        aside={
          timelineLoading ? null : timeline ? (
            <>
              <b>{number.format(timelineTotal)}</b> atti in {TIMELINE_DAYS} giorni
            </>
          ) : (
            "Non disponibile"
          )
        }
      >
        {timelineLoading ? (
          <Skeleton className="h-64 w-full" />
        ) : timelineData.length > 0 ? (
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={timelineData}
                margin={{ top: 8, right: 8, left: -16, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="alboTimeline" x1="0" y1="0" x2="0" y2="1">
                    <stop
                      offset="5%"
                      stopColor="hsl(var(--chart-1))"
                      stopOpacity={0.4}
                    />
                    <stop
                      offset="95%"
                      stopColor="hsl(var(--chart-1))"
                      stopOpacity={0}
                    />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="hsl(var(--border))"
                  vertical={false}
                />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }}
                  tickLine={false}
                  axisLine={false}
                  minTickGap={32}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }}
                  tickLine={false}
                  axisLine={false}
                  width={32}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--popover))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "0.5rem",
                    fontSize: "0.8rem",
                  }}
                  labelStyle={{ color: "hsl(var(--foreground))" }}
                  formatter={(value: number) => [`${value}`, "Atti pubblicati"]}
                />
                <Area
                  type="monotone"
                  dataKey="count"
                  stroke="hsl(var(--chart-1))"
                  strokeWidth={2}
                  fill="url(#alboTimeline)"
                  isAnimationActive={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <p>
            {timelineError || !timeline
              ? "Serie delle pubblicazioni non disponibile."
              : "Nessuna pubblicazione registrata nel periodo selezionato."}
          </p>
        )}
      </Section>

      <div className="st-columns">
        <Section title="Temi più rilevanti per i cittadini">
          <Ranking
            loading={themesLoading}
            missing={themesError || !topThemes}
            rows={(topThemes?.byRelevance ?? []).map((theme) => ({
              id: theme.id,
              title: theme.title,
              note: `${theme.categoryName} · ${number.format(theme.followerCount)} follower`,
              value: `${number.format(theme.relevanceCount)} voti`,
            }))}
          />
        </Section>
        <Section title="Temi più condivisi">
          <Ranking
            loading={themesLoading}
            missing={themesError || !topThemes}
            rows={(topThemes?.byShares ?? []).map((theme) => ({
              id: theme.id,
              title: theme.title,
              value: `${number.format(theme.shareCount)} condivisioni`,
            }))}
          />
        </Section>
        <Section title="Canali di diffusione">
          {shareLoading ? (
            <Skeleton className="h-32 w-full" />
          ) : shareStats?.length ? (
            <ul className="st-bars">
              {shareStats.map((stat) => (
                <li key={stat.channel}>
                  <span>{stat.channel}</span>
                  <b>{number.format(stat.count)}</b>
                  <i style={{ width: (100 * stat.count) / widest + "%" }} aria-hidden />
                </li>
              ))}
            </ul>
          ) : (
            <p>{shareError || !shareStats ? "Canali non disponibili." : "Nessuna condivisione registrata."}</p>
          )}
        </Section>
        <Section title="Attività recente">
          {activityLoading ? (
            <Skeleton className="h-32 w-full" />
          ) : activity?.length ? (
            <ol className="st-activity">
              {activity.slice(0, 8).map((item) => (
                <li key={item.id}>
                  <time dateTime={item.date}>{format(new Date(item.date), "dd MMM", { locale: it })}</time>
                  <span>
                    {item.title}
                    <small>{item.type}</small>
                  </span>
                </li>
              ))}
            </ol>
          ) : (
            <p>
              {activityError || !activity
                ? "Attività recente non disponibile."
                : "Nessuna attività registrata nel periodo."}
            </p>
          )}
        </Section>
      </div>
    </CivicDirectory>
  );
}

function Section({ title, aside, children }: { title: string; aside?: ReactNode; children: ReactNode }) {
  return (
    <section className="st-section">
      <header>
        <h2>{title}</h2>
        {aside && <p>{aside}</p>}
      </header>
      {children}
    </section>
  );
}

function Figure({ title, value, loading }: { title: string; value?: number | string; loading: boolean }) {
  return (
    <div data-missing={(!loading && value === undefined) || undefined}>
      <dt>{title}</dt>
      <dd>
        {loading ? (
          <Skeleton className="h-10 w-24" />
        ) : typeof value === "number" ? (
          number.format(value)
        ) : (
          (value ?? "Non disponibile")
        )}
      </dd>
    </div>
  );
}

interface Rank {
  id: number | string;
  title: string;
  note?: string;
  value: string;
}

function Ranking({ loading, missing, rows }: { loading: boolean; missing: boolean; rows: Rank[] }) {
  if (loading) return <Skeleton className="h-40 w-full" />;
  if (!rows.length) return <p>{missing ? "Classifica non disponibile." : "Nessun tema registrato."}</p>;
  return (
    <ol className="st-ranking">
      {rows.map((row) => (
        <li key={row.id}>
          <span>
            {row.title}
            {row.note && <small>{row.note}</small>}
          </span>
          <b>{row.value}</b>
        </li>
      ))}
    </ol>
  );
}
