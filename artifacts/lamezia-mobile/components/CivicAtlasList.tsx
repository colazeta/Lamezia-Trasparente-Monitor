import { Feather } from "@expo/vector-icons";
import { useQuery } from "@tanstack/react-query";
import React, { useState } from "react";
import { FlatList, Linking, Pressable, StyleSheet, Text, View } from "react-native";

import { EmptyState, SearchBar, Skeleton } from "@/components/ui";
import { useColors } from "@/hooks/useColors";
import { atlasLink, atlasUrl, fetchAtlasRows, searchAtlas, type AtlasMode } from "@/lib/civicAtlas";

export function CivicAtlasList({ mode }: { mode: AtlasMode }) {
  const colors = useColors();
  const [query, setQuery] = useState("");
  const [linkError, setLinkError] = useState(false);
  const atlas = useQuery({
    queryKey: [atlasUrl],
    queryFn: ({ signal }) => fetchAtlasRows(signal),
    staleTime: 300_000,
    retry: 1,
  });

  function open(id: string, map = false) {
    setLinkError(false);
    void Linking.openURL(atlasLink(mode, id, map)).catch(() => setLinkError(true));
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
  const rows = searchAtlas(atlas.data[mode], query);
  return (
    <>
      <View style={styles.search}>
        <SearchBar
          value={query}
          onChangeText={setQuery}
          placeholder={mode === "luogo" ? "Cerca un quartiere, una strada…" : "Cerca un argomento…"}
        />
        <Text style={[styles.note, { color: colors.mutedForeground }]}>
          Ogni riferimento dell’edizione pubblica conta una volta per {mode === "luogo" ? "luogo, incluse le aree collegate" : "argomento"}. Tocca una voce per leggere le fonti sul sito.
        </Text>
        {linkError && <Text accessibilityRole="alert" style={{ color: colors.destructive }}>Impossibile aprire il sito.</Text>}
      </View>
      <FlatList
        data={rows}
        refreshing={atlas.isRefetching}
        onRefresh={() => atlas.refetch()}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.list}
        keyExtractor={(row) => row.id}
        ListEmptyComponent={<EmptyState icon="search" title="Nessuna corrispondenza" message="Prova un’altra ricerca." />}
        renderItem={({ item }) => (
          <View style={[styles.row, { borderColor: colors.border }]}>
            <Pressable
              accessibilityRole="link"
              accessibilityLabel={`${item.label}, ${item.count} ${item.count === 1 ? "riferimento" : "riferimenti"}. Apri le fonti sul sito`}
              onPress={() => open(item.id)}
              style={({ pressed }) => [styles.detail, pressed && { backgroundColor: colors.accent }]}
            >
              <View style={styles.label}>
                <Text style={[styles.title, { color: colors.foreground }]}>{item.label}</Text>
                {!!item.kind && <Text style={[styles.note, { color: colors.mutedForeground }]}>{item.kind}</Text>}
              </View>
              <Text style={[styles.count, { color: colors.accentForeground }]}>{item.count}</Text>
              <Feather name="arrow-up-right" size={16} color={colors.mutedForeground} />
            </Pressable>
            {item.map && (
              <Pressable
                accessibilityRole="link"
                accessibilityLabel={`Apri la mappa per ${item.label}`}
                onPress={() => open(item.id, true)}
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
  list: { paddingHorizontal: 20, paddingBottom: 116 },
  row: { flexDirection: "row", alignItems: "center", gap: 12, borderTopWidth: StyleSheet.hairlineWidth },
  detail: { flex: 1, flexDirection: "row", alignItems: "center", minHeight: 64, gap: 8, paddingVertical: 10 },
  label: { flex: 1, gap: 2 },
  title: { fontFamily: "Inter_600SemiBold", fontSize: 15 },
  note: { fontFamily: "Inter_400Regular", fontSize: 13, lineHeight: 18 },
  count: { fontFamily: "SpaceGrotesk_700Bold", fontSize: 19, fontVariant: ["tabular-nums"] },
  map: { width: 44, height: 44, borderRadius: 12, alignItems: "center", justifyContent: "center" },
});
