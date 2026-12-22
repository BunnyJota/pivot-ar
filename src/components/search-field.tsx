import { StyleSheet, TextInput, View } from 'react-native';

import SearchIcon from '@/assets/icons/search.svg';
import { color, font, layout, radius, space } from '@/theme/tokens';

type Props = {
  value: string;
  onChangeText: (value: string) => void;
  placeholder: string;
};

export default function SearchField({ value, onChangeText, placeholder }: Props) {
  return (
    <View style={styles.field}>
      <TextInput
        accessibilityLabel={placeholder}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={color.placeholder}
        // El teclado de busqueda no debe autocorregir nombres de modelos.
        autoCorrect={false}
        autoCapitalize="none"
        returnKeyType="search"
        style={styles.input}
      />
      <SearchIcon width={27} height={27} color={color.white} />
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    height: layout.fieldHeight,
    borderRadius: radius.field,
    backgroundColor: color.content,
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: space.md,
    paddingRight: space.lg,
    gap: space.md,
  },
  input: {
    flex: 1,
    ...font.bodySm,
    color: color.textBase,
    // Android mete padding vertical propio y descuadra el centrado.
    paddingVertical: 0,
  },
});
