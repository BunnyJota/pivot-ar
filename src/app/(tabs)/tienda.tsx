import { useRouter } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import ExperienceCard from '@/components/experience-card';
import ScreenHeader from '@/components/screen-header';
import SearchField from '@/components/search-field';
import TypeChips from '@/components/type-chips';
import { EmptyState, ErrorState, ExperienceSkeleton } from '@/components/states';
import { tabBarContentPadding } from '@/components/tab-bar';
import { catalogTypes } from '@/lib/experience';
import { filterModels, listModels, type CatalogModel } from '@/lib/models';
import { useStoreColumns } from '@/lib/use-catalog-columns';
import { color, font, layout, space } from '@/theme/tokens';

export default function TiendaScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const columns = useStoreColumns();

  const [models, setModels] = useState<CatalogModel[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [type, setType] = useState<string | null>(null);

  const load = useCallback(() => {
    setError(null);
    setModels(null);
    listModels()
      .then(setModels)
      .catch((cause: unknown) => {
        setError(cause instanceof Error ? cause.message : 'No se pudo cargar la tienda.');
        setModels([]);
      });
  }, []);

  useEffect(load, [load]);

  const types = useMemo(() => catalogTypes(models ?? []), [models]);
  const visible = useMemo(
    () => filterModels(models ?? [], search, type),
    [models, search, type]
  );

  const open = (model: CatalogModel) => {
    router.push({ pathname: '/model/[id]', params: { id: model.id } });
  };

  const addToPivot = (model: CatalogModel) => {
    router.push({ pathname: '/(tabs)/pivot', params: { model: model.key } });
  };

  const header = (
    <View style={styles.header}>
      <ScreenHeader title="Tienda" />
      <Text style={styles.lead}>
        Experiencias de realidad aumentada: un objeto 3D que se coloca en el
        aula, no una foto. Gíralo aquí. La compra llega después.
      </Text>
      <SearchField
        value={search}
        onChangeText={setSearch}
        placeholder="Buscar experiencias"
      />
      {models && models.length > 0 ? (
        <TypeChips types={types} selected={type} onSelect={setType} />
      ) : null}
      {models?.some((model) => model.isSample) ? (
        <Text style={styles.sampleNote}>
          Catálogo de muestra. El GLB de diagnóstico es el mismo; el tipo y el
          desglose de la experiencia sí cambian.
        </Text>
      ) : null}
    </View>
  );

  const emptyBody = (() => {
    if (search && type) {
      return `Nada coincide con “${search}” en ${type}.`;
    }
    if (search) {
      return `Nada coincide con “${search}”.`;
    }
    if (type) {
      return `No hay experiencias de tipo ${type}.`;
    }
    return 'Cuando haya proyectos públicos, aparecen aquí.';
  })();

  if (models === null) {
    return (
      <View style={[styles.screen, { paddingTop: insets.top }]}>
        <View style={styles.pad}>{header}</View>
        <View style={styles.skeletonList}>
          <ExperienceSkeleton />
          <ExperienceSkeleton />
        </View>
      </View>
    );
  }

  return (
    <FlatList
      data={visible}
      key={columns}
      numColumns={columns}
      keyExtractor={(model) => model.id}
      style={styles.screen}
      contentContainerStyle={[
        styles.content,
        { paddingTop: insets.top, paddingBottom: tabBarContentPadding(insets.bottom) },
      ]}
      columnWrapperStyle={columns > 1 ? styles.row : undefined}
      ListHeaderComponent={header}
      keyboardShouldPersistTaps="handled"
      ListEmptyComponent={
        error ? (
          <ErrorState message={error} onRetry={load} />
        ) : (
          <EmptyState
            title="Nada que descubrir"
            body={emptyBody}
            actionLabel={search || type ? 'Limpiar filtros' : undefined}
            onAction={
              search || type
                ? () => {
                    setSearch('');
                    setType(null);
                  }
                : undefined
            }
          />
        )
      }
      renderItem={({ item }) => (
        <ExperienceCard
          model={item}
          onOpen={() => open(item)}
          onAdd={() => addToPivot(item)}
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
  lead: {
    ...font.bodySm,
    color: color.textBody,
  },
  sampleNote: {
    ...font.meta,
    color: color.textBody,
  },
  skeletonList: {
    paddingHorizontal: space.screen,
    gap: layout.gridGap,
    paddingTop: space.md,
  },
});
