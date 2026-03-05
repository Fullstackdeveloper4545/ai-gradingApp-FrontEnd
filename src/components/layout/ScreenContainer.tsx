import React from 'react';
import { StyleSheet, View, type ViewProps } from 'react-native';

type ScreenContainerProps = ViewProps & {
  children: React.ReactNode;
};

export function ScreenContainer({
  children,
  style,
  ...props
}: ScreenContainerProps): React.JSX.Element {
  return (
    <View style={[styles.container, style]} {...props}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
