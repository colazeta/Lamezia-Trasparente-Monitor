CREATE SCHEMA lumera_private;
--> statement-breakpoint
REVOKE ALL ON SCHEMA lumera_private FROM PUBLIC;
--> statement-breakpoint
CREATE TABLE lumera_private.vapid (
  singleton boolean PRIMARY KEY CHECK (singleton),
  public_key text NOT NULL, private_key text NOT NULL
);
--> statement-breakpoint
CREATE TABLE lumera_private.devices (
  owner text PRIMARY KEY, endpoint text UNIQUE NOT NULL,
  subscription jsonb NOT NULL, prefs jsonb NOT NULL,
  seen text[] NOT NULL, tested timestamptz, changed timestamptz(3) NOT NULL DEFAULT now()
);
