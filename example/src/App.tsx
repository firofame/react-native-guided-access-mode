import { StyleSheet, Text, View } from 'react-native';

import { useGuidedAccess } from 'react-native-guided-access-mode';

export default function App() {
  const enabled = useGuidedAccess();

  const label =
    enabled === null ? 'checking…' : enabled ? 'enabled' : 'disabled';

  return (
    <View style={styles.container}>
      <Text accessibilityRole="header" accessibilityLiveRegion="polite">
        {`Guided Access is currently ${label}`}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
