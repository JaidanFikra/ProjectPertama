import React, { useCallback, useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Modal,
  Platform,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import DateTimePicker, { DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { COURSE_SCHEDULES, CourseSchedule } from '../data/schedules';
import { addTask } from '../data/tasks';
import { notifyTaskAdded } from '../utils/notifications';

const INITIAL_PICKER_DATE = new Date('2026-05-12T10:00:00');

export default function AddTaskScreen({ navigation }: { navigation: any }) {
  const [title, setTitle] = useState('');
  const [course, setCourse] = useState('');
  const [deadlineDate, setDeadlineDate] = useState('');
  const [deadlineTime, setDeadlineTime] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<'Rendah' | 'Sedang' | 'Tinggi'>('Sedang');

  const [courseModalVisible, setCourseModalVisible] = useState(false);
  const [pickerMode, setPickerMode] = useState<'date' | 'time' | null>(null);
  const [pickerDate, setPickerDate] = useState<Date>(INITIAL_PICKER_DATE);

  const resetForm = useCallback(() => {
    setTitle('');
    setCourse('');
    setDeadlineDate('');
    setDeadlineTime('');
    setDescription('');
    setPriority('Sedang');
    setCourseModalVisible(false);
    setPickerMode(null);
    setPickerDate(INITIAL_PICKER_DATE);
  }, []);

  useFocusEffect(
    useCallback(() => {
      resetForm();
    }, [resetForm])
  );

  const formatDateIndo = (date: Date): string =>
    date.toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    });

  const formatTimeShort = (date: Date): string => {
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${hours}.${minutes}`;
  };

  const handleSelectCourse = (item: CourseSchedule) => {
    setCourse(item.courseName);
    setDeadlineDate(item.defaultDate);
    setDeadlineTime(item.defaultTime);

    const cleanTime = item.defaultTime.replace('.', ':');
    const parsed = new Date(`${item.isoDate}T${cleanTime}:00`);
    if (!isNaN(parsed.getTime())) {
      setPickerDate(parsed);
    }
    setCourseModalVisible(false);
  };

  const handlePickerChange = (event: DateTimePickerEvent, selected?: Date) => {
    if (Platform.OS === 'android') {
      setPickerMode(null);
    }

    if (event.type === 'dismissed' || !selected) {
      return;
    }

    setPickerDate(selected);
    if (pickerMode === 'date') {
      setDeadlineDate(formatDateIndo(selected));
    } else if (pickerMode === 'time') {
      setDeadlineTime(formatTimeShort(selected));
    }
  };

  const handleSave = async () => {
    if (!title.trim() || !course || !deadlineDate || !deadlineTime) {
      Alert.alert(
        'Data Belum Lengkap',
        'Pastikan judul tugas, mata kuliah, tanggal deadline, dan waktu deadline sudah terisi.'
      );
      return;
    }

    const saved = addTask({
      title: title.trim(),
      course,
      deadlineDate,
      deadlineTime,
      description: description.trim() || undefined,
      priority,
    });

    resetForm();
    await notifyTaskAdded({
      title: saved.title,
      course: saved.course,
      deadlineDate: saved.deadlineDate,
      deadlineTime: saved.deadlineTime,
      priority: saved.priority,
    });

    Alert.alert(
      'Tugas Tersimpan',
      `Judul: ${saved.title}\nMata Kuliah: ${saved.course}\nJadwal: ${saved.deadlineDate} - ${saved.deadlineTime}\nPrioritas: ${saved.priority}`,
      [
        {
          text: 'OK',
          onPress: () => navigation.goBack(),
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#1C1C1E" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Tambah Tugas</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContainer}
        showsVerticalScrollIndicator={false}>
        {/* Judul Tugas */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Judul Tugas</Text>
          <TextInput
            placeholder="Masukkan judul tugas..."
            placeholderTextColor="#8E8E93"
            style={styles.textInput}
            value={title}
            onChangeText={setTitle}
          />
        </View>

        {/* Mata Kuliah */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Mata Kuliah</Text>
          <TouchableOpacity
            style={styles.dropdownInput}
            onPress={() => setCourseModalVisible(true)}>
            <Text style={[styles.dropdownText, course && styles.selectedText]}>
              {course || 'Pilih mata kuliah'}
            </Text>
            <Ionicons name="chevron-down" size={20} color="#8E8E93" />
          </TouchableOpacity>
        </View>

        {/* Tanggal Deadline */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Tanggal Deadline</Text>
          <TouchableOpacity
            style={styles.dropdownInput}
            onPress={() => setPickerMode('date')}>
            <View style={styles.row}>
              <Ionicons
                name="calendar-outline"
                size={20}
                color={deadlineDate ? '#007AFF' : '#8E8E93'}
                style={{ marginRight: 8 }}
              />
              <Text style={[styles.dropdownText, deadlineDate && styles.selectedText]}>
                {deadlineDate || 'Pilih tanggal'}
              </Text>
            </View>
            <Ionicons name="chevron-down" size={20} color="#8E8E93" />
          </TouchableOpacity>
        </View>

        {/* Waktu Deadline */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Waktu Deadline</Text>
          <TouchableOpacity
            style={styles.dropdownInput}
            onPress={() => setPickerMode('time')}>
            <View style={styles.row}>
              <Ionicons
                name="time-outline"
                size={20}
                color={deadlineTime ? '#007AFF' : '#8E8E93'}
                style={{ marginRight: 8 }}
              />
              <Text style={[styles.dropdownText, deadlineTime && styles.selectedText]}>
                {deadlineTime || 'Pilih waktu'}
              </Text>
            </View>
            <Ionicons name="chevron-down" size={20} color="#8E8E93" />
          </TouchableOpacity>
        </View>

        {/* Deskripsi */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>
            Deskripsi <Text style={styles.optional}>(Opsional)</Text>
          </Text>
          <TextInput
            placeholder="Tambahkan catatan atau deskripsi tugas..."
            placeholderTextColor="#8E8E93"
            style={[styles.textInput, styles.textArea]}
            multiline={true}
            numberOfLines={4}
            value={description}
            onChangeText={setDescription}
          />
        </View>

        {/* Prioritas */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Prioritas</Text>
          <View style={styles.priorityContainer}>
            {(['Rendah', 'Sedang', 'Tinggi'] as const).map((item) => (
              <TouchableOpacity
                key={item}
                style={[
                  styles.priorityButton,
                  priority === item && styles.priorityButtonActive,
                ]}
                onPress={() => setPriority(item)}>
                <Text
                  style={[
                    styles.priorityText,
                    priority === item && styles.priorityTextActive,
                  ]}>
                  {item}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Tombol Simpan */}
        <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
          <Text style={styles.saveButtonText}>Simpan</Text>
        </TouchableOpacity>
      </ScrollView>

      {/* Modal Pilihan Mata Kuliah Sesuai Jadwal */}
      <Modal
        visible={courseModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setCourseModalVisible(false)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Pilih Mata Kuliah</Text>
            {COURSE_SCHEDULES.map((item) => {
              const isSelected = course === item.courseName;
              return (
                <TouchableOpacity
                  key={item.id}
                  style={[
                    styles.courseOption,
                    isSelected && styles.courseOptionActive,
                  ]}
                  onPress={() => handleSelectCourse(item)}>
                  <View>
                    <Text
                      style={[
                        styles.courseName,
                        isSelected && styles.courseNameActive,
                      ]}>
                      {item.courseName}
                    </Text>
                    <Text style={styles.courseScheduleMeta}>
                      Jadwal: {item.defaultDate} - {item.defaultTime}
                    </Text>
                  </View>
                  {isSelected && (
                    <Ionicons name="checkmark-circle" size={20} color="#007AFF" />
                  )}
                </TouchableOpacity>
              );
            })}

            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => setCourseModalVisible(false)}>
              <Text style={styles.closeButtonText}>Batal</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Date & Time Picker */}
      {pickerMode && (
        <DateTimePicker
          value={pickerDate}
          mode={pickerMode}
          is24Hour={true}
          display="default"
          onChange={handlePickerChange}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FA' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 14,
    backgroundColor: '#FFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5EA',
  },
  backButton: { padding: 4 },
  headerTitle: { fontSize: 18, fontWeight: 'bold', color: '#1C1C1E' },
  scrollContainer: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 100 },
  inputGroup: { marginBottom: 16 },
  label: { fontSize: 14, fontWeight: '600', color: '#1C1C1E', marginBottom: 8 },
  optional: { color: '#8E8E93', fontWeight: 'normal' },
  textInput: {
    backgroundColor: '#FFF',
    borderWidth: 1,
    borderColor: '#E5E5EA',
    borderRadius: 12,
    paddingHorizontal: 16,
    height: 50,
    fontSize: 16,
    color: '#1C1C1E',
  },
  textArea: { height: 100, textAlignVertical: 'top', paddingTop: 12 },
  dropdownInput: {
    backgroundColor: '#FFF',
    borderWidth: 1,
    borderColor: '#E5E5EA',
    borderRadius: 12,
    paddingHorizontal: 16,
    height: 50,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  dropdownText: { fontSize: 16, color: '#8E8E93' },
  selectedText: { color: '#1C1C1E', fontWeight: '500' },
  row: { flexDirection: 'row', alignItems: 'center' },
  priorityContainer: { flexDirection: 'row', justifyContent: 'space-between', marginHorizontal: -4 },
  priorityButton: {
    flex: 1,
    backgroundColor: '#FFF',
    borderWidth: 1,
    borderColor: '#E5E5EA',
    borderRadius: 12,
    height: 48,
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 4,
  },
  priorityButtonActive: { backgroundColor: '#007AFF', borderColor: '#007AFF' },
  priorityText: { fontSize: 14, fontWeight: '600', color: '#8E8E93' },
  priorityTextActive: { color: '#FFF' },
  saveButton: {
    backgroundColor: '#007AFF',
    borderRadius: 12,
    height: 52,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 16,
    shadowColor: '#007AFF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
  },
  saveButtonText: { fontSize: 16, fontWeight: 'bold', color: '#FFF' },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  modalCard: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 18,
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#1C1C1E',
    marginBottom: 12,
  },
  courseOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E5EA',
    marginBottom: 8,
    backgroundColor: '#F8F9FA',
  },
  courseOptionActive: {
    borderColor: '#007AFF',
    backgroundColor: '#EEF6FF',
  },
  courseName: { fontSize: 15, fontWeight: '600', color: '#1C1C1E' },
  courseNameActive: { color: '#007AFF' },
  courseScheduleMeta: { fontSize: 12.5, color: '#6E6E73', marginTop: 2 },
  closeButton: {
    marginTop: 6,
    paddingVertical: 11,
    borderRadius: 12,
    backgroundColor: '#E5E5EA',
    alignItems: 'center',
  },
  closeButtonText: { fontSize: 14, fontWeight: '600', color: '#1C1C1E' },
});