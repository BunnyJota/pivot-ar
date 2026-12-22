import { useRouter } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import ModelCard from '@/components/model-card';
import ScreenHeader from '@/components/screen-header';
import SearchField from '@/components/search-field';
import { CardSkeleton, EmptyState, ErrorState } from '@/components/states';
import { tabBarContentPadding } from '@/components/tab-bar';
import cardThumb from '@/assets/images/model-placeholder.png';
import { filterModels, listModels, type CatalogModel } from '@/lib/models';
import { AR_TEST_MODULES, type ArTestModule } from '@/lib/ar-modes';
import { useCatalogColumns } from '@/lib/use-catalog-columns';
import { color, layout, space } from '@/theme/tokens';

export default function LibraryScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const columns = useCatalogColumns();

  const [models, setModels] = useState<CatalogModel[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  const load = useCallback(() => {
    setError(null);
    setModels(null);
    listModels()
      .then(setModels)
      .catch((cause: unknown) => {
        setError(cause instanceof Error ? cause.message : 'Could not load the catalog.');
        setModels([]);
      });
  }, []);

  useEffect(load, [load]);

  const visible = useMemo(() => filterModels(models ?? [], search), [models, search]);

  const visibleModules = useMemo(() => {
    const needle = search.trim().toLowerCase();
    return AR_TEST_MODULES.filter((module) =>
      [module.title, module.description].some((field) => field.toLowerCase().includes(needle))
    );
  }, [search]);

  const openArModule = (module: ArTestModule) => {
    router.push({ pathname: '/module/[id]', params: { id: module.id } });
  };

  const header = (
    <View style={styles.header}>
      <ScreenHeader title="Inicio" />
      <SearchField value={search} onChangeText={setSearch} placeholder="Search models" />
    </View>
  );

  const catalogItems = useMemo(
    () => [
      ...visibleModules.map((module) => ({ kind: 'module' as const, module })),
      ...visible
        .filter((model) => !model.isSample)
        .map((model) => ({ kind: 'model' as const, model })),
    ],
    [visible, visibleModules]
  );

  if (models === null) {
    return (
      <View style={[styles.screen, { paddingTop: insets.top }]}>
        <View style={styles.pad}>{header}</View>
        <View style={styles.skeletonGrid}>
          {Array.from({ length: columns }, (_, row) => (
            <View key={row} style={styles.row}>
              {Array.from({ length: columns }, (_, col) => (
                <CardSkeleton key={`${row}-${col}`} />
              ))}
            </View>
          ))}
        </View>
      </View>
    );
  }

  return (
    <FlatList
      data={catalogItems}
      key={columns}
      numColumns={columns}
      keyExtractor={(item) => item.kind === 'module' ? item.module.id : item.model.id}
      style={styles.screen}
      contentContainerStyle={[
        styles.content,
        { paddingTop: insets.top, paddingBottom: tabBarContentPadding(insets.bottom) },
      ]}
      columnWrapperStyle={styles.row}
      ListHeaderComponent={header}
      keyboardShouldPersistTaps="handled"
      ListEmptyComponent={
        error ? (
          <ErrorState message={error} onRetry={load} />
        ) : (
          <EmptyState
            title="No results"
            body={`Nothing matches “${search}”.`}
            actionLabel="Clear search"
            onAction={() => setSearch('')}
          />
        )
      }
      renderItem={({ item }) => item.kind === 'module' ? (
        <ModelCard
          title={item.module.title}
          author="Módulo AR · Probar"
          thumbnail={cardThumb}
          onPress={() => openArModule(item.module)}
        />
      ) : (
        <ModelCard
          title={item.model.title}
          author={`By ${item.model.authorName}`}
          thumbnail={item.model.thumbnail}
          onPress={() => router.push({ pathname: '/model/[id]', params: { id: item.model.id } })}
        />
      )}
    />
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: color.background,
  },
  pad: {
    paddingHorizontal: space.screen,
  },
  content: {
    paddingHorizontal: space.screen,
    gap: layout.gridGap,
  },
  row: {
    gap: layout.gridGap,
  },
  header: {
    gap: space.lg,
    paddingTop: space.md,
    paddingBottom: space.sm,
  },
  skeletonGrid: {
    paddingHorizontal: space.screen,
    gap: layout.gridGap,
    paddingTop: space.md,
  },
});
