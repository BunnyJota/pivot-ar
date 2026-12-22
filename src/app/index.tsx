import { Redirect } from 'expo-router';

// El guardia de _layout.tsx manda a /login o /role si hace falta.
export default function Index() {
  return <Redirect href="/(tabs)/library" />;
}
