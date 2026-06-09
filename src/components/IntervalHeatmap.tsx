import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { IntervalBucket } from '../types';

type IntervalHeatmapProps = {
  buckets: IntervalBucket[];
};

export default function IntervalHeatmap({ buckets }: IntervalHeatmapProps) {
  return (
    <View style={styles.container}>
      {buckets.map((bucket) => (
        <View key={bucket.label} style={styles.row}>
          <Text style={styles.label}>{bucket.label}</Text>
          <Text style={styles.value}>{bucket.count} drink{bucket.count === 1 ? '' : 's'}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#f8fafc',
    borderRadius: 16,
    padding: 12
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0'
  },
  label: {
    color: '#1f2937',
    fontSize: 14
  },
  value: {
    color: '#2a9d8f',
    fontSize: 14,
    fontWeight: '700'
  }
});
