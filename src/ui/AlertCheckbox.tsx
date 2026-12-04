import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { Check } from 'lucide-react-native';
import { useTheme } from './theme';
export function AlertCheckbox({
  label,
  checked,
  disabled = false,
  change,
  role = 'checkbox',
}: {
  label: string;
  checked: boolean;
  disabled?: boolean;
  change: (value: boolean) => void;
  role?: 'checkbox' | 'radio';
}) {
  const { common, colors } = useTheme();
  return (
    <Pressable
      accessibilityRole={role}
      accessibilityLabel={label}
      accessibilityState={{ checked, disabled }}
      aria-checked={checked}
      aria-disabled={disabled}
      disabled={disabled}
      onPress={() => change(!checked)}
      style={{
        minHeight: 48,
        minWidth: 48,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        paddingVertical: 10,
        opacity: disabled ? 0.55 : 1,
      }}
    >
      <View
        style={{
          width: 24,
          height: 24,
          borderWidth: 2,
          borderRadius: role === 'radio' ? 12 : 5,
          borderColor: colors.plum,
          backgroundColor: checked ? colors.plumDark : colors.paper,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {checked && <Check size={18} color={colors.onAccent} />}
      </View>
      <Text style={[common.label, { flex: 1 }]}>{label}</Text>
    </Pressable>
  );
}
