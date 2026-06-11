import React, { useState } from 'react';
import { Button, Image, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Bottle } from '../types';
import { generateId } from '../utils/helpers';

type Props = {
  bottles: Bottle[];
  onAdd: (b: Bottle) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
};

export default function BottleManager({ bottles, onAdd, onDelete }: Props) {
  const [name, setName] = useState('My Bottle');
  const [capacity, setCapacity] = useState('500');
  const [imageUrl, setImageUrl] = useState('');

  async function handleAdd() {
    const cap = Number(capacity);
    if (!name || !cap || cap <= 0) return;
    const bottle: Bottle = { id: generateId(), name, capacityMl: cap, imageUrl: imageUrl || undefined };
    await onAdd(bottle);
    setName('My Bottle');
    setCapacity('500');
    setImageUrl('');
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Bottle profiles</Text>
      <View style={styles.formRow}>
        <TextInput style={styles.input} value={name} onChangeText={setName} placeholder="Name" />
        <TextInput style={[styles.input, { width: 100 }]} value={capacity} onChangeText={setCapacity} placeholder="ml" keyboardType="numeric" />
      </View>
      <TextInput style={styles.input} value={imageUrl} onChangeText={setImageUrl} placeholder="Optional image URL" />
      <Button title="Add bottle" onPress={handleAdd} />

      {bottles.map((b) => (
        <View key={b.id} style={styles.bottleRow}>
          {b.imageUrl ? <Image source={{ uri: b.imageUrl }} style={styles.image} /> : null}
          <View style={{ flex: 1 }}>
            <Text style={styles.bottleName}>{b.name}</Text>
            <Text style={styles.bottleCap}>{(b.capacityMl / 1000).toFixed(2)} L</Text>
          </View>
          <TouchableOpacity onPress={() => onDelete(b.id)} style={styles.deleteButton}>
            <Text style={{ color: '#fff' }}>Delete</Text>
          </TouchableOpacity>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 12
  },
  title: {
    fontWeight: '700',
    marginBottom: 8
  },
  formRow: {
    flexDirection: 'row',
    marginBottom: 8
  },
  input: {
    borderWidth: 1,
    borderColor: '#cbd5e1',
    padding: 8,
    borderRadius: 8,
    marginRight: 8,
    flex: 1
  },
  bottleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#eee'
  },
  image: {
    width: 48,
    height: 48,
    borderRadius: 8,
    marginRight: 12
  },
  bottleName: {
    fontWeight: '700'
  },
  bottleCap: {
    color: '#718096'
  },
  deleteButton: {
    backgroundColor: '#d00000',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8
  }
});
