export const upsertDeviceSql = `
  insert into lumera_private.devices(owner,endpoint,subscription,prefs,seen)
  values($1,$2,$3,$4,$5)
  on conflict(owner) do update set
    endpoint=excluded.endpoint,
    subscription=excluded.subscription,
    prefs=excluded.prefs,
    changed=now()
`;

// Preference changes must not reset the delivery baseline or require a new
// browser subscription. In particular, revoking one interest must not make all
// other pending notices visible again.
export const updateDevicePreferencesSql = `
  update lumera_private.devices
  set prefs=$2,changed=now()
  where owner=$1
`;
