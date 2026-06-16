// CountdownScreen — Full-screen countdown with cancel option
// Activated after user presses the emergency button
import React, { useEffect } from 'react';
import { View, Text, StyleSheet, BackHandler } from 'react-native';
import { useEmergency } from '../context/EmergencyContext';
import { CountdownTimer } from '../components/CountdownTimer';
import { Colors } from '../constants/theme';

export function CountdownScreen({ navigation }: any) {
  const { isCountingDown, countdownSeconds, cancelCountdown } = useEmergency();

  // Prevent back button during countdown
  useEffect(() => {
    const handler = BackHandler.addEventListener('hardwareBackPress', () => {
      handleCancel();
      return true;
    });
    return () => handler.remove();
  }, []);

  // If countdown finishes and there's no active incident, navigate to active
  useEffect(() => {
    if (!isCountingDown && countdownSeconds === 0) {
      // Navigation to ActiveEmergency is handled by the context
    }
  }, [isCountingDown, countdownSeconds]);

  const handleCancel = () => {
    cancelCountdown();
    navigation.goBack();
  };

  return (
    <View style={styles.container}>
      <CountdownTimer
        seconds={countdownSeconds}
        totalSeconds={3}
        onCancel={handleCancel}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.white,
  },
});
