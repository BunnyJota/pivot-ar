import { Tabs } from 'expo-router';

import TabBar from '@/components/tab-bar';
import { color } from '@/theme/tokens';

export default function TabsLayout() {
  return (
    <Tabs
      tabBar={(props) => <TabBar {...props} />}
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: color.background },
        tabBarStyle: {
          position: 'absolute',
          backgroundColor: 'transparent',
          borderTopWidth: 0,
          elevation: 0,
          overflow: 'visible',
          shadowColor: 'transparent',
          shadowOpacity: 0,
        },
        tabBarBackground: () => null,
        tabBarHideOnKeyboard: true,
      }}>
      <Tabs.Screen name="library" options={{ title: 'Inicio' }} />
      <Tabs.Screen name="tienda" options={{ title: 'Tienda' }} />
      <Tabs.Screen name="pivot" options={{ title: 'Pivot' }} />
      <Tabs.Screen name="comunidad" options={{ title: 'Comunidad' }} />
      <Tabs.Screen name="escanear" options={{ title: 'Escanear' }} />
    </Tabs>
  );
}
