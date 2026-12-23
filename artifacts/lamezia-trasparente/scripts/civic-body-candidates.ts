import { readFileSync } from "node:fs";
import { bodyCandidates } from "../../../lib/civic-atlas/src/article-places";

// Pipe one clean paragraph per line. Suggestions never enter the public index.
console.log(
  JSON.stringify(bodyCandidates(readFileSync(0, "utf8").split(/\r?\n/))),
);
