import { Link, Stack } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

export default function NotFoundScreen() {
  return (
    <>
      <Stack.Screen options={{ title: 'စာမျက်နှာ မတွေ့ပါ' }} />
      <View style={styles.container}>
        <Text style={styles.title}>ဤစာမျက်နှာကို မတွေ့ရှိပါ။</Text>

        <Link href="/" style={styles.link}>
          <Text style={styles.linkText}>ပင်မစာမျက်နှာသို့ ပြန်သွားရန်</Text>
        </Link>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  link: {
    marginTop: 15,
    paddingVertical: 15,
  },
  linkText: {
    fontSize: 14,
    color: '#2e78b7',
  },
});
