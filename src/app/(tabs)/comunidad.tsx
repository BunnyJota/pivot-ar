import { useEffect, useRef, useState } from 'react';
import {
  Animated as RNAnimated,
  Easing as RNEasing,
  Modal,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Line, Path } from 'react-native-svg';

import Avatar from '@/components/avatar';
import BrandMark from '@/components/brand-mark';
import PressableScale from '@/components/pressable-scale';
import { tabBarContentPadding } from '@/components/tab-bar';
import { color, font, layout, radius, space } from '@/theme/tokens';

type Post = {
  id: string;
  name: string;
  handle: string;
  time: string;
  text: string;
  topics: string[];
  withVideo?: boolean;
};

const LOGO_BOWL =
  'M12.4598 26.586C8.78474 25.5738 6.56604 21.7246 8.30452 18.3322C10.3769 14.2882 13.257 10.6833 16.7922 7.75344C22.1097 3.34642 28.6528 0.679465 35.536 0.113509C42.4191 -0.452446 49.31 1.10992 55.276 4.58917C61.242 8.06842 65.995 13.2966 68.8919 19.566C71.7887 25.8355 72.6895 32.8436 71.4724 39.6419C70.2552 46.4402 66.9788 52.7004 62.0867 57.5753C57.1945 62.4502 50.9228 65.7045 44.1202 66.8977C39.5978 67.6909 34.9859 67.5477 30.5631 66.5049C26.8529 65.6301 25.3597 61.4457 26.9708 57.991V57.991C28.5819 54.5362 32.7229 53.1799 36.5196 53.5206C38.2505 53.6759 40.004 53.6047 41.7354 53.301C45.7516 52.5966 49.4545 50.6752 52.3429 47.797C55.2312 44.9189 57.1656 41.2228 57.8842 37.2091C58.6028 33.1953 58.071 29.0577 56.3607 25.3562C54.6504 21.6546 51.8441 18.5679 48.3218 16.5138C44.7994 14.4596 40.731 13.5372 36.6672 13.8713C32.6033 14.2054 28.7403 15.78 25.6008 18.382C24.2474 19.5036 23.0566 20.7928 22.053 22.2116C19.8517 25.3237 16.1349 27.5982 12.4598 26.586V26.586Z';
const LOGO_STEM =
  'M21.1979 85.5648L41.4904 39.2136C42.9463 35.8882 41.3738 32.0168 38.0115 30.6484C34.764 29.3267 31.0553 30.8399 29.6593 34.0561L9.51279 80.471C8.10667 83.7105 9.6027 87.4758 12.8487 88.8669C16.0663 90.2459 19.794 88.7717 21.1979 85.5648Z';
const AnimatedPath = RNAnimated.createAnimatedComponent(Path);

const BASE_POSTS: Post[] = [
  {
    id: '1',
    name: 'Sofía M.',
    handle: '@sofia.m',
    time: '2h',
    text: 'Hoy el aula se sintio mas clara. El modelo quedo anclado en la mesa del fondo y los estudiantes lo siguieron sin perder el hilo.',
    topics: ['anclaje', 'aula', 'AR'],
    withVideo: true,
  },
  {
    id: '2',
    name: 'Diego R.',
    handle: '@diego.r',
    time: '5h',
    text: 'Publico esto para comparar ideas: cuando el fondo tiene textura, todo responde mejor. Si la pared esta lisa, conviene mover la escena.',
    topics: ['espacio', 'textura', 'luz'],
  },
  {
    id: '3',
    name: 'Laura P.',
    handle: '@laura.p',
    time: '1d',
    text: 'Tema futuro: deberiamos separar lo que es comentario rapido de lo que es hilo largo. Ahora mismo solo necesito dejar una nota breve y visible.',
    topics: ['temas', 'notas', 'flujo'],
    withVideo: true,
  },
];

function SearchIcon({ size = 22, tint = color.textBase }: { size?: number; tint?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx="11" cy="11" r="6.5" stroke={tint} strokeWidth="2" />
      <Line x1="15.7" y1="15.7" x2="20" y2="20" stroke={tint} strokeWidth="2" strokeLinecap="round" />
    </Svg>
  );
}

function RefreshLogo({ active }: { active: boolean }) {
  const dash = useRef(new RNAnimated.Value(1)).current;

  useEffect(() => {
    if (!active) {
      dash.stopAnimation();
      dash.setValue(1);
      return;
    }

    dash.setValue(0);
    const loop = RNAnimated.loop(
      RNAnimated.sequence([
        RNAnimated.timing(dash, {
          toValue: 1,
          duration: 950,
          easing: RNEasing.inOut(RNEasing.cubic),
          useNativeDriver: false,
        }),
        RNAnimated.timing(dash, {
          toValue: 0,
          duration: 780,
          easing: RNEasing.inOut(RNEasing.cubic),
          useNativeDriver: false,
        }),
      ])
    );

    loop.start();
    return () => loop.stop();
  }, [active, dash]);

  const dashOffset = dash.interpolate({
    inputRange: [0, 1],
    outputRange: [220, 0],
  });

  return (
    <View style={styles.refreshLogo}>
      <BrandMark width={34} animate={false} />
      {active ? (
        <Svg
          pointerEvents="none"
          width={34}
          height={(34 * 91.3578) / 72}
          viewBox="0 0 72 91.3578"
          style={StyleSheet.absoluteFill}>
          <AnimatedPath
            d={LOGO_BOWL}
            fill="none"
            stroke={color.primary}
            strokeWidth={3.6}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray="220"
            strokeDashoffset={dashOffset}
          />
          <AnimatedPath
            d={LOGO_STEM}
            fill="none"
            stroke={color.primary}
            strokeWidth={3.6}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray="120"
            strokeDashoffset={dashOffset}
          />
        </Svg>
      ) : null}
    </View>
  );
}

function HeartIcon({ size = 20, tint = color.textBase }: { size?: number; tint?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12 20.2L4.9 12.95C2.98 11.01 3.08 7.88 5.12 6.06C7.16 4.23 10.1 4.41 11.9 6.43L12 6.54L12.1 6.43C13.9 4.41 16.84 4.23 18.88 6.06C20.92 7.88 21.02 11.01 19.1 12.95L12 20.2Z"
        stroke={tint}
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function CommentIcon({ size = 20, tint = color.textBase }: { size?: number; tint?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M6.5 17.5L6.9 14.7C5.8 13.67 5.2 12.32 5.2 10.9C5.2 7.63 8.46 5 12.5 5C16.54 5 19.8 7.63 19.8 10.9C19.8 14.17 16.54 16.8 12.5 16.8C11.73 16.8 10.99 16.71 10.31 16.53L6.5 17.5Z"
        stroke={tint}
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function ShareIcon({ size = 20, tint = color.textBase }: { size?: number; tint?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M15 8L19 12L15 16" stroke={tint} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <Path d="M19 12H9.5C7 12 5.5 13.4 5.5 16V17" stroke={tint} strokeWidth="1.8" strokeLinecap="round" />
      <Path d="M9 8V12" stroke={tint} strokeWidth="1.8" strokeLinecap="round" />
    </Svg>
  );
}

function CreateBadge() {
  return (
    <View style={styles.createBadge}>
      <Text style={styles.createBadgeText}>Crear texto</Text>
    </View>
  );
}

function PanelItem({ title, body }: { title: string; body: string }) {
  return (
    <View style={styles.panelItem}>
      <Text style={styles.panelItemTitle}>{title}</Text>
      <Text style={styles.panelItemBody}>{body}</Text>
    </View>
  );
}

const USERS = ['sofia.m', 'diego.r', 'laura.p', 'pivot.ar', 'aula.lab', 'clase.creativa'];

export default function ComunidadScreen() {
  const insets = useSafeAreaInsets();
  const [refreshing, setRefreshing] = useState(false);
  const [loadingLogo, setLoadingLogo] = useState(true);
  const [panelOpen, setPanelOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [posts, setPosts] = useState(BASE_POSTS);

  useEffect(() => {
    const timer = setTimeout(() => setLoadingLogo(false), 1400);
    return () => clearTimeout(timer);
  }, []);

  const bottomInset = tabBarContentPadding(insets.bottom);

  const onRefresh = () => {
    setRefreshing(true);
    setTimeout(() => {
      setPosts((current) =>
        current
          .slice()
          .reverse()
          .map((post, index) => ({
            ...post,
            time: index === 0 ? 'ahora' : post.time,
          }))
      );
      setRefreshing(false);
    }, 900);
  };

  return (
    <View style={[styles.screen, { paddingTop: insets.top, paddingBottom: bottomInset }]}>
      <View style={styles.header}>
        <PressableScale
          accessibilityRole="button"
          accessibilityLabel="Abrir panel de comunidad"
          onPress={() => setPanelOpen(true)}
          style={styles.headerSide}>
          <View style={styles.sideDot}>
            <Text style={styles.sideDotGlyph}>≡</Text>
          </View>
        </PressableScale>

        <View style={styles.headerCenter}>
          <PressableScale
            accessibilityRole="button"
            accessibilityLabel="Actualizar comunidad"
            haptic="light"
            onPress={onRefresh}
            style={styles.logoButton}>
            <RefreshLogo active={refreshing || loadingLogo} />
          </PressableScale>
        </View>

        <PressableScale
          accessibilityRole="button"
          accessibilityLabel="Buscar usuarios"
          onPress={() => setSearchOpen(true)}
          style={styles.headerSide}>
          <SearchIcon />
        </PressableScale>
      </View>

      <ScrollView
        contentContainerStyle={styles.feed}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={color.primary}
            colors={[color.primary]}
          />
        }>
        {posts.map((post) => (
          <View key={post.id} style={styles.post}>
            <View style={styles.postTop}>
              <Avatar name={post.name} size={42} />
              <View style={styles.postMeta}>
                <View style={styles.postLine}>
                  <Text style={styles.name}>{post.name}</Text>
                  <Text style={styles.handle}>{post.handle}</Text>
                  <Text style={styles.time}>{post.time}</Text>
                </View>
                <Text style={styles.text}>{post.text}</Text>
              </View>
            </View>

            <View style={styles.topicRow}>
              {post.topics.map((topic) => (
                <View key={topic} style={styles.topicChip}>
                  <Text style={styles.topicText}>#{topic}</Text>
                </View>
              ))}
            </View>

            {post.withVideo ? (
              <View style={styles.videoCard}>
                <View style={styles.videoBadge}>
                  <Text style={styles.videoBadgeText}>Video de muestra</Text>
                </View>
                <Text style={styles.videoTitle}>Clip corto de aula</Text>
                <Text style={styles.videoBody}>
                  Una escena de apoyo para entender mejor el anclaje y el punto de vista.
                </Text>
              </View>
            ) : null}

            <View style={styles.actions}>
              <PressableScale accessibilityRole="button" accessibilityLabel="Me gusta" style={styles.actionButton}>
                <HeartIcon />
              </PressableScale>
              <PressableScale accessibilityRole="button" accessibilityLabel="Comentarios" style={styles.actionButton}>
                <CommentIcon />
              </PressableScale>
              <PressableScale accessibilityRole="button" accessibilityLabel="Compartir" style={styles.actionButton}>
                <ShareIcon />
              </PressableScale>
            </View>
          </View>
        ))}

        <View style={styles.createCard}>
          <CreateBadge />
          <Text style={styles.createTitle}>Publica una idea rapida</Text>
          <Text style={styles.createBody}>
            Texto corto, nota de clase, pregunta o referencia de tema. Los temas mas adelante
            se separan mejor.
          </Text>
        </View>
      </ScrollView>

      <Modal visible={panelOpen} transparent animationType="fade" onRequestClose={() => setPanelOpen(false)}>
        <Pressable style={styles.panelBackdrop} onPress={() => setPanelOpen(false)}>
          <Pressable style={styles.panelSheet} onPress={(event) => event.stopPropagation()}>
            <View style={styles.panelHandle} />
            <Text style={styles.panelTitle}>Panel sugerido</Text>
            <Text style={styles.panelLead}>
              Herramientas utiles para Comunidad sin meter ruido en el feed.
            </Text>

            <PanelItem
              title="Temas guardados"
              body="Accede a temas que vuelves a leer seguido, como anclaje, luz o aula."
            />
            <PanelItem
              title="Borradores"
              body="Guarda textos antes de publicarlos si necesitas terminar una idea."
            />
            <PanelItem
              title="Filtrar contenido"
              body="Ordena por recientes, video, preguntas o notas cortas."
            />
            <PanelItem
              title="Buscar usuarios"
              body="Encuentra a alguien por nombre, usuario o contexto de clase."
            />
          </Pressable>
        </Pressable>
      </Modal>

      <Modal visible={searchOpen} transparent animationType="fade" onRequestClose={() => setSearchOpen(false)}>
        <Pressable style={[styles.panelBackdrop, styles.searchBackdrop]} onPress={() => setSearchOpen(false)}>
          <Pressable style={styles.searchSheet} onPress={(event) => event.stopPropagation()}>
            <View style={styles.panelHandle} />
            <Text style={styles.panelTitle}>Buscar usuarios</Text>
            <Text style={styles.panelLead}>Escribe un nombre o usuario dentro de la app.</Text>
            <View style={styles.searchField}>
              <SearchIcon size={18} tint={color.textBody} />
              <TextInput
                placeholder="Buscar usuario"
                placeholderTextColor={color.textBody}
                value={query}
                onChangeText={setQuery}
                style={styles.searchInput}
              />
            </View>

            <View style={styles.userList}>
              {USERS.filter((user) => user.toLowerCase().includes(query.toLowerCase())).map((user) => (
                <PressableScale
                  key={user}
                  accessibilityRole="button"
                  accessibilityLabel={`Ver usuario ${user}`}
                  style={styles.userRow}>
                  <Avatar name={user} size={38} />
                  <View style={styles.userMeta}>
                    <Text style={styles.userName}>{user}</Text>
                    <Text style={styles.userBody}>Perfil de ejemplo dentro de Comunidad</Text>
                  </View>
                </PressableScale>
              ))}
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: color.background,
  },
  header: {
    minHeight: layout.minTouch,
    paddingHorizontal: space.screen,
    paddingTop: space.md,
    paddingBottom: space.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.md,
  },
  headerSide: {
    width: layout.minTouch,
    height: layout.minTouch,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoButton: {
    width: 40,
    height: 46,
    alignItems: 'center',
    justifyContent: 'center',
  },
  refreshLogo: {
    width: 34,
    height: (34 * 91.3578) / 72,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sideDot: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: color.cardBorder,
    backgroundColor: 'rgba(255,255,255,0.02)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sideDotGlyph: {
    ...font.pageTitle,
    fontSize: 18,
    color: color.textBase,
    lineHeight: 22,
  },
  feed: {
    paddingHorizontal: space.screen,
    paddingTop: space.sm,
    paddingBottom: space.xl,
    gap: space.md,
  },
  post: {
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.06)',
    paddingTop: space.md,
    gap: space.sm,
  },
  postTop: {
    flexDirection: 'row',
    gap: space.md,
  },
  postMeta: {
    flex: 1,
    gap: 6,
  },
  postLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    flexWrap: 'wrap',
  },
  name: {
    ...font.cardTitle,
    color: color.textBase,
  },
  handle: {
    ...font.meta,
    color: color.textBody,
  },
  time: {
    ...font.meta,
    color: color.textMuted,
  },
  text: {
    ...font.body,
    color: color.textBase,
  },
  topicRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  topicChip: {
    minHeight: 28,
    paddingHorizontal: 10,
    borderRadius: 999,
    backgroundColor: color.content,
    borderWidth: 1,
    borderColor: color.cardBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  topicText: {
    ...font.metaKey,
    color: color.textBase,
  },
  videoCard: {
    borderRadius: radius.card,
    backgroundColor: color.content,
    borderWidth: 1,
    borderColor: color.cardBorder,
    padding: 12,
    gap: 6,
  },
  videoBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: color.subContent,
  },
  videoBadgeText: {
    ...font.meta,
    color: color.primary,
  },
  videoTitle: {
    ...font.cardTitle,
    color: color.textBase,
  },
  videoBody: {
    ...font.bodySm,
    color: color.textBody,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.lg,
  },
  actionButton: {
    width: layout.minTouch,
    height: layout.minTouch,
    alignItems: 'center',
    justifyContent: 'center',
  },
  createCard: {
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: color.cardBorder,
    backgroundColor: color.content,
    padding: 12,
    gap: 6,
  },
  createBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: color.primary,
  },
  createBadgeText: {
    ...font.meta,
    color: color.background,
  },
  createTitle: {
    ...font.cardTitle,
    color: color.textBase,
  },
  createBody: {
    ...font.bodySm,
    color: color.textBody,
  },
  panelBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.55)',
    justifyContent: 'flex-start',
    alignItems: 'flex-start',
  },
  panelSheet: {
    width: '84%',
    maxWidth: 360,
    height: '100%',
    backgroundColor: color.background,
    borderRightWidth: 1,
    borderRightColor: color.cardBorder,
    paddingTop: 16,
    paddingHorizontal: space.screen,
    gap: space.md,
  },
  panelHandle: {
    width: 42,
    height: 4,
    borderRadius: 999,
    backgroundColor: color.separator,
    alignSelf: 'flex-start',
    marginBottom: 4,
  },
  panelTitle: {
    ...font.pageTitle,
    color: color.textBase,
  },
  panelLead: {
    ...font.bodySm,
    color: color.textBody,
    marginBottom: 4,
  },
  panelItem: {
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: color.cardBorder,
    backgroundColor: color.content,
    padding: space.md,
    gap: 6,
  },
  panelItemTitle: {
    ...font.cardTitle,
    color: color.textBase,
  },
  panelItemBody: {
    ...font.bodySm,
    color: color.textBody,
  },
  searchBackdrop: {
    alignItems: 'flex-end',
  },
  searchSheet: {
    width: '88%',
    maxWidth: 380,
    height: '100%',
    backgroundColor: color.background,
    borderLeftWidth: 1,
    borderLeftColor: color.cardBorder,
    paddingTop: 16,
    paddingHorizontal: space.screen,
    gap: space.md,
  },
  searchField: {
    minHeight: 52,
    borderRadius: radius.field,
    borderWidth: 1,
    borderColor: color.cardBorder,
    backgroundColor: color.content,
    paddingHorizontal: space.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
  },
  searchInput: {
    flex: 1,
    ...font.body,
    color: color.textBase,
    paddingVertical: 0,
  },
  userList: {
    gap: space.sm,
  },
  userRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: color.cardBorder,
    backgroundColor: color.content,
    padding: space.md,
  },
  userMeta: {
    flex: 1,
    gap: 2,
  },
  userName: {
    ...font.cardTitle,
    color: color.textBase,
  },
  userBody: {
    ...font.bodySm,
    color: color.textBody,
  },
});
