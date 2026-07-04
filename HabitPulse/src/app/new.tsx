import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView } from 'react-native';
import { useState, useRef } from 'react';
import { useRouter } from 'expo-router';
import { useHabits } from '../hooks/use-habits';
import { Frequency } from '../lib/habits/types';
import { SafeAreaView } from 'react-native-safe-area-context';

const INITIAL_EMOJIS = ['💧', '💻', '📙', '🏋️', '🏃'];

export default function NewHabit() {
  const router = useRouter();
  const { addHabit } = useHabits();

  const [name, setName] = useState('');
  const [emoji, setEmoji] = useState(INITIAL_EMOJIS[0]);
  const [customEmoji, setCustomEmoji] = useState('');
  const [hour, setHour] = useState('09');
  const [minute, setMinute] = useState('00');
  const [isDaily, setIsDaily] = useState(true);

  const customEmojiInputRef = useRef<TextInput>(null);

  const handleSave = async () => {
    if (!name.trim()) return;

    const frequency: Frequency = isDaily
      ? { kind: 'daily', hour: parseInt(hour, 10), minute: parseInt(minute, 10) }
      : { kind: 'weekly', weekdays: [2, 4, 6], hour: parseInt(hour, 10), minute: parseInt(minute, 10) };

    await addHabit({
      name,
      emoji,
      frequency
    });

    router.push('/');
  };

  const triggerCustomEmojiPicker = () => {
    customEmojiInputRef.current?.focus();
  };

  const handleCustomEmojiSelect = (text: string) => {
    const lastChar = Array.from(text).pop() || '';
    if (lastChar) {
      setCustomEmoji(lastChar);
      setEmoji(lastChar);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <TextInput
        ref={customEmojiInputRef}
        style={styles.hiddenInput}
        onChangeText={handleCustomEmojiSelect}
        value={customEmoji}
      />

      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.cancelButton}>Cancel</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Create Habit</Text>
        <TouchableOpacity onPress={handleSave} disabled={!name.trim()}>
          <Text style={[styles.saveButton, !name.trim() && styles.saveButtonDisabled]}>
            Save
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>

        <Text style={styles.label}>HABIT NAME</Text>
        <TextInput
          style={styles.input}
          placeholder="e.g., Drink Water"
          placeholderTextColor="#64748B"
          value={name}
          onChangeText={setName}
        />

        <Text style={styles.label}>ICON</Text>
        <View style={styles.emojiRow}>
          {INITIAL_EMOJIS.map(e => (
            <TouchableOpacity
              key={e}
              style={[styles.emojiButton, emoji === e && styles.emojiButtonActive]}
              onPress={() => setEmoji(e)}
              activeOpacity={0.7}
            >
              <Text style={styles.emojiText}>{e}</Text>
            </TouchableOpacity>
          ))}

          <TouchableOpacity
            style={[
              styles.emojiButton,
              styles.customEmojiButton,
              emoji === customEmoji && customEmoji !== '' && styles.emojiButtonActive
            ]}
            onPress={triggerCustomEmojiPicker}
            activeOpacity={0.7}
          >
            <Text style={styles.emojiText}>{customEmoji || '⚙️'}</Text>
            {customEmoji === '' ? <Text style={styles.customLabel}>Custom</Text> : null}
          </TouchableOpacity>
        </View>

        <View style={styles.sectionRow}>
          <View>
            <Text style={styles.rowTitle}>Reminder Time</Text>
            <Text style={styles.rowSubtitle}>When should we notify you?</Text>
          </View>
          <View style={styles.timePickerContainer}>
            <TextInput
              style={styles.timeInput}
              value={hour}
              onChangeText={setHour}
              keyboardType="numeric"
              maxLength={2}
              selectTextOnFocus
            />
            <Text style={styles.timeDivider}>:</Text>
            <TextInput
              style={styles.timeInput}
              value={minute}
              onChangeText={setMinute}
              keyboardType="numeric"
              maxLength={2}
              selectTextOnFocus
            />
          </View>
        </View>

        <Text style={styles.label}>FREQUENCY</Text>
        <View style={styles.frequencyRow}>
          <TouchableOpacity
            style={[styles.freqButton, isDaily && styles.freqButtonActive]}
            onPress={() => setIsDaily(true)}
            activeOpacity={0.8}
          >
            <Text style={[styles.freqButtonText, isDaily && styles.freqButtonTextActive]}>Daily</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.freqButton, !isDaily && styles.freqButtonActive]}
            onPress={() => setIsDaily(false)}
            activeOpacity={0.8}
          >
            <Text style={[styles.freqButtonText, !isDaily && styles.freqButtonTextActive]}>Weekly</Text>
          </TouchableOpacity>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0F172A' },
  hiddenInput: { position: 'absolute', width: 0, height: 0, opacity: 0 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderColor: '#1E293B'
  },
  headerTitle: { color: '#F8FAFC', fontSize: 17, fontWeight: '700', letterSpacing: -0.2 },
  cancelButton: { color: '#94A3B8', fontSize: 16, fontWeight: '500' },
  saveButton: { color: '#00F5D4', fontSize: 16, fontWeight: '700' },
  saveButtonDisabled: { color: '#334155' },
  content: { padding: 24 },
  label: { color: '#64748B', fontSize: 12, fontWeight: '700', letterSpacing: 1, marginBottom: 10, marginTop: 24 },
  input: {
    backgroundColor: '#1E293B', color: '#F1F5F9', borderRadius: 16, padding: 16, fontSize: 16, fontWeight: '500', borderWidth: 1, borderColor: '#334155'
  },
  emojiRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  emojiButton: {
    width: 52, height: 52, borderRadius: 16, backgroundColor: '#1E293B', justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: '#334155'
  },
  customEmojiButton: { backgroundColor: '#1E293B', borderStyle: 'dashed', borderWidth: 1.5, borderColor: '#475569' },
  customLabel: { fontSize: 9, color: '#94A3B8', fontWeight: '600', marginTop: -2 },
  emojiButtonActive: { borderColor: '#00F5D4', backgroundColor: '#1E293B', borderStyle: 'solid', borderWidth: 2 },
  emojiText: { fontSize: 24 },
  sectionRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 32, backgroundColor: '#1E293B', padding: 16, borderRadius: 16, borderWidth: 1, borderColor: '#334155'
  },
  rowTitle: { color: '#F1F5F9', fontSize: 16, fontWeight: '600' },
  rowSubtitle: { color: '#64748B', fontSize: 12, marginTop: 2 },
  timePickerContainer: { flexDirection: 'row', alignItems: 'center' },
  timeInput: {
    backgroundColor: '#0F172A', color: '#00F5D4', borderRadius: 10, paddingVertical: 8, width: 48, textAlign: 'center', fontSize: 16, fontWeight: '700', borderWidth: 1, borderColor: '#334155'
  },
  timeDivider: { color: '#64748B', marginHorizontal: 6, fontWeight: '700', fontSize: 16 },
  frequencyRow: { flexDirection: 'row', gap: 12 },
  freqButton: {
    flex: 1, backgroundColor: '#1E293B', padding: 16, borderRadius: 16, alignItems: 'center', borderWidth: 1, borderColor: '#334155'
  },
  freqButtonActive: { backgroundColor: '#00F5D4', borderColor: '#00F5D4' },
  freqButtonText: { color: '#94A3B8', fontWeight: '600', fontSize: 15 },
  freqButtonTextActive: { color: '#0F172A', fontWeight: '700' }
});