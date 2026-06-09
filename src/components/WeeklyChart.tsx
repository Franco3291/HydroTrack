import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { WeeklyPoint } from '../types';
import { TARGET_ML } from '../utils/hydration';

type WeeklyChartProps = {
  data: WeeklyPoint[];
};

export default function WeeklyChart({ data }: WeeklyChartProps) {
  const maxValue = Math.max(...data.map((point) => point.value), TARGET_ML);

  return (
    <View style={styles.chartContainer}>
      {data.map((point) => {
        const barHeight = maxValue > 0 ? (point.value / maxValue) * 140 : 0;
        return (
          <View key={point.label} style={styles.column}>
            <View style={styles.barWrapper}>
              <View style={[styles.bar, { height: Math.max(barHeight, 6), backgroundColor: point.achieved ? '#2a9d8f' : '#4a5568' }]} />
            </View>
            <Text style={styles.barLabel}>{point.label}</Text>
            <Text style={styles.barValue}>{(point.value / 1000).toFixed(1)}L</Text>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  chartContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    minHeight: 190
  },
  column: {
    flex: 1,
    marginHorizontal: 4,
    alignItems: 'center'
  },
  barWrapper: {
    width: '100%',
    minHeight: 140,
    justifyContent: 'flex-end',
    alignItems: 'center',
    backgroundColor: '#eef2f6',
    borderRadius: 16,
    paddingBottom: 8
  },
  bar: {
    width: '70%',
    borderRadius: 12
  },
  barLabel: {
    fontSize: 13,
    marginTop: 10,
    color: '#334155'
  },
  barValue: {
    fontSize: 12,
    color: '#718096'
  }
});
