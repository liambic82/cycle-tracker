import { createContext } from 'react';
import type React from 'react';
import type { Text, View } from 'react-native';

// Actions occupy their own row above navigation, inside the screen privacy boundary.
export const ScreenActionsContext = createContext<{
  setActions: (actions: React.ReactNode) => void;
  scrollTo: (target: View | Text) => void;
  isActive: () => boolean;
} | null>(null);
