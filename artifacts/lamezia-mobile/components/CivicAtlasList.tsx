import { Feather } from "@expo/vector-icons";
import { useQuery } from "@tanstack/react-query";
import React, { useMemo, useState } from "react";
import { FlatList, Linking, Pressable, StyleSheet, Text, View } from "react-native";

import { EmptyState, SearchBar, Skeleton } from "@/components/ui";
import { useColors } from "@/hooks/useColors";
import { atlasLink, atlasUrl, fetchAtlasRows, searchAtlas, territoryComparisonUrl, type AtlasMode } from "@/lib/civicAtlas";

export function CivicAtlasList({ mode }: { mode: AtlasMode }) {
  const colors = useColors();
  const [query, setQuery] = useState("");
  const [includeEmpty, setIncludeEmpty] = useState(false);
  const [linkError, setLinkError] = useState(false);
  const places = mode === "luogo";
  const atlas = useQuery({
    queryKey: [atlasUrl],
    queryFn: ({ signal }) => fetchAtlasRows(signal),
    staleTime: 300_000,
    retry: 1,
  });
  const rows = useMemo(() => {
    const data = atlas.data;
    if (!data) return [];
    const candidates = mode === "luogo" && includeEmpty
      ? [...data.luogo, ...data.unreferenced]
      : data[mode];
    return searchAtlas(candidates, query);
  }, [atlas.data, mode, includeEmpty, query]);

  function open(url: string) {
    setLinkError(false);
    void Linking.openURL(url).catch(() => setLinkError(true));
  }
  if (!atlas.data) {
    return atlas.isError ? (
      <EmptyState
        icon="wifi-off"
        title="Atlante non disponibile"
        message="Puoi consultare i fascicoli della redazione o riprovare."
        onRetry={() => atlas.refetch()}
      />
    ) : (
      <View style={styles.search}>
        <Skeleton height={48} />
        <Skeleton height={164} />
      </View>
    );
  }
  const offerEmpty = places && atlas.data.unreferenced.length > 0;
  return (
    <>
      <View style={styles.search}>
        <SearchBar
          value={query}
          onChangeText={setQuery}
          placeholder={places ? "Cerca un luogo, una sezione o un foglio…" : "Cerca un argomento…"}
        />
        {places ? (
          <Pressable
            accessibilityRole="link"
            accessibilityLabel="Confronta i territori sul sito. Attenzione amministrativa ed equità territoriale"
            onPress={() => open(territoryComparisonUrl)}
            style={({ pressed }) => [styles.compare, { backgroundColor: pressed ? colors.muted : colors.accent }]}
          >
            <Feather name="bar-chart-2" size={20} color={colors.accentForeground} />
            <View style={styles.label}>
              <Text style={[styles.title, { color: colors.accentForeground }]}>Confronta i territori</Text>
              <Text style={[styles.note, { color: colors.foreground }]}>Attenzione amministrativa ed equità</Text>
            </View>
            <Feather name="arrow-up-right" size={18} color={colors.accentForeground} />
          </Pressable>
        ) : (
          <Text style={[styles.note, { color: colors.mutedForeground }]}>
            Ogni riferimento conta una volta per argomento. Tocca una voce per leggere le fonti sul sito.
          </Text>
        )}
        {linkError && <Text accessibilityRole="alert" style={{ color: colors.destructive }}>Impossibile aprire il sito.</Text>}
      </View>
      <FlatList
        data={rows}
        refreshing={atlas.isRefetching}
        onRefresh={() => atlas.refetch()}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.list}
        keyExtractor={(row) => row.id}
        ListHeaderComponent={places ? (
          <View style={styles.header}>
            <Text accessibilityRole="header" style={[styles.heading, { color: colors.foreground }]}>Memoria amministrativa</Text>
            <Text style={[styles.note, { color: colors.mutedForeground }]}>
              Tocca un luogo per aprire la scheda sul sito. Ogni riferimento conta una volta per luogo, incluse le aree collegate.
            </Text>
            {offerEmpty && (
              <Pressable
                accessibilityRole="checkbox"
                accessibilityState={{ checked: includeEmpty }}
                onPress={() => setIncludeEmpty((value) => !value)}
                style={styles.toggle}
              >
                <Feather name={includeEmpty ? "check-square" : "square"} size={19} color={colors.primary} />
                <Text style={[styles.note, styles.toggleText, { color: colors.foreground }]}>Includi luoghi senza riferimenti</Text>
              </Pressable>
            )}
            {offerEmpty && includeEmpty && (
              <Text style={[styles.note, { color: colors.mutedForeground }]}>
                Lo zero indica che l’archivio non riporta riferimenti per quel luogo.
              </Text>
            )}
          </View>
        ) : null}
        ListEmptyComponent={<EmptyState icon="search" title="Nessuna corrispondenza" message={offerEmpty && !includeEmpty ? "Prova a includere i luoghi senza riferimenti." : "Prova un’altra ricerca."} />}
        renderItem={({ item }) => (
          <View style={[styles.row, { borderColor: colors.border }]}>
            <Pressable
              accessibilityRole="link"
              accessibilityLabel={`${item.label}, ${item.count} ${item.count === 1 ? "riferimento" : "riferimenti"}. Apri ${places ? "la memoria amministrativa" : "le fonti"} sul sito`}
              onPress={() => open(atlasLink(mode, item.id))}
              style={({ pressed }) => [styles.detail, pressed && { backgroundColor: colors.accent }]}
            >
              <View style={styles.label}>
                <Text style={[styles.title, { color: colors.foreground }]}>{item.label}</Text>
                {!!item.kind && <Text style={[styles.note, { color: colors.mutedForeground }]}>{item.kind}</Text>}
              </View>
              <Text style={[styles.count, { color: item.count ? colors.accentForeground : colors.mutedForeground }]}>{item.count}</Text>
              <Feather name="arrow-up-right" size={16} color={colors.mutedForeground} />
            </Pressable>
            {item.map && (
              <Pressable
                accessibilityRole="link"
                accessibilityLabel={`Apri la mappa per ${item.label}`}
                onPress={() => open(atlasLink(mode, item.id, true))}
                style={({ pressed }) => [styles.map, { backgroundColor: pressed ? colors.muted : colors.accent }]}
              >
                <Feather name="map" size={18} color={colors.accentForeground} />
              </Pressable>
            )}
          </View>
        )}
      />
    </>
  );
}

const styles = StyleSheet.create({
  search: { paddingHorizontal: 20, paddingVertical: 12, gap: 10 },
  compare: { minHeight: 52, borderRadius: 12, paddingVertical: 9, paddingHorizontal: 12, flexDirection: "row", alignItems: "center", gap: 10 },
  header: { gap: 4, paddingBottom: 8 },
  heading: { fontFamily: "SpaceGrotesk_700Bold", fontSize: 19 },
  toggle: { flexDirection: "row", alignItems: "center", gap: 8, minHeight: 44 },
  toggleText: { flex: 1, fontFamily: "Inter_500Medium" },
  list: { paddingHorizontal: 20, paddingBottom: 116 },
  row: { flexDirection: "row", alignItems: "center", gap: 12, borderTopWidth: StyleSheet.hairlineWidth },
  detail: { flex: 1, flexDirection: "row", alignItems: "center", minHeight: 64, gap: 8, paddingVertical: 10 },
  label: { flex: 1, gap: 2 },
  title: { fontFamily: "Inter_600SemiBold", fontSize: 15 },
  note: { fontFamily: "Inter_400Regular", fontSize: 13, lineHeight: 18 },
  count: { fontFamily: "SpaceGrotesk_700Bold", fontSize: 19, fontVariant: ["tabular-nums"] },
  map: { width: 44, height: 44, borderRadius: 12, alignItems: "center", justifyContent: "center" },
});
