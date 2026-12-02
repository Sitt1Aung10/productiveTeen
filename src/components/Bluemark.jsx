import { Ionicons } from '@expo/vector-icons';

export function hasBluemark(person) {
  if (!person) return false;
  return person.bluemark === true || person.bluemark === 1 || person.bluemark === '1' || person.verified === true;
}

export function Bluemark({ visible, size = 14, color = '#2F6FED' }) {
  if (!visible) return null;
  return <Ionicons name="checkmark-circle" size={size} color={color} accessibilityLabel="bluemark" />;
}
