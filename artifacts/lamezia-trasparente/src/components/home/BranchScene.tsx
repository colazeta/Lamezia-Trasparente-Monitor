import { officialSessionDate } from "@/components/launch/UpcomingSessions";
import { sessionsForToday } from "./HomeComune";
import { TownHallScene, WorksScene } from "./PlaceScenes";

/**
 * La scena animata di una raccolta.
 *
 * L’orologio del palazzo segna l’ora della prossima seduta. Se non ce n’è una
 * con l’ora, le lancette non ci sono.
 */
export default function BranchScene({ slug }: { slug: string }) {
  if (slug === "spesa") return <WorksScene />;
  const { upcoming, sessions } = sessionsForToday(Date.now());
  return (
    <TownHallScene
      time={upcoming ? officialSessionDate(sessions[0]) : undefined}
    />
  );
}
