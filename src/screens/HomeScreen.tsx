import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  FlatList,
  TouchableOpacity,
  Modal,
  Animated,
  PanResponder,
  LayoutChangeEvent,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { subscribeTasks, TaskItem } from '../data/tasks';

const FILTER_OPTIONS: Array<'Semua' | 'Tinggi' | 'Sedang' | 'Rendah'> = [
  'Semua',
  'Tinggi',
  'Sedang',
  'Rendah',
];

const FAB_SIZE = 60;
const EDGE_MARGIN = 16;
const BOTTOM_GAP = 6;

export default function HomeScreen({ navigation }: { navigation: any }) {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();

  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState<
    'Semua' | 'Tinggi' | 'Sedang' | 'Rendah'
  >('Semua');
  const [filterModalVisible, setFilterModalVisible] = useState(false);

  // Tinggi area tepat di atas bottom tab bar
  const [areaHeight, setAreaHeight] = useState<number>(Math.max(300, height - 140));
  const hasInitializedPos = useRef(false);

  const clampPosition = useCallback(
    (x: number, y: number, currentAreaHeight = areaHeight) => {
      const minX = EDGE_MARGIN;
      const maxX = Math.max(minX, width - FAB_SIZE - EDGE_MARGIN);
      const minY = Math.max(64, insets.top + 12);
      const maxY = Math.max(minY, currentAreaHeight - FAB_SIZE - BOTTOM_GAP);

      return {
        x: Math.min(Math.max(x, minX), maxX),
        y: Math.min(Math.max(y, minY), maxY),
      };
    },
    [areaHeight, width, insets.top]
  );

  const initialPos = useMemo(() => {
    const startX = width - FAB_SIZE - 24;
    const startY = areaHeight - FAB_SIZE - 24;
    return clampPosition(startX, startY, areaHeight);
  }, [areaHeight, width, clampPosition]);

  const pan = useRef(new Animated.ValueXY(initialPos)).current;
  const currentPos = useRef(initialPos);
  const dragStartPos = useRef(initialPos);
  const movedDistance = useRef(0);

  const handleContainerLayout = useCallback(
    (e: LayoutChangeEvent) => {
      const nextHeight = e.nativeEvent.layout.height;
      if (nextHeight <= 0) return;

      setAreaHeight(nextHeight);

      if (!hasInitializedPos.current) {
        hasInitializedPos.current = true;
        const start = clampPosition(
          width - FAB_SIZE - 24,
          nextHeight - FAB_SIZE - 24,
          nextHeight
        );
        currentPos.current = start;
        pan.setValue(start);
      } else {
        const clamped = clampPosition(
          currentPos.current.x,
          currentPos.current.y,
          nextHeight
        );
        currentPos.current = clamped;
        pan.setValue(clamped);
      }
    },
    [clampPosition, pan, width]
  );

  useEffect(() => {
    const clamped = clampPosition(
      currentPos.current.x,
      currentPos.current.y,
      areaHeight
    );
    currentPos.current = clamped;
    pan.setValue(clamped);
  }, [areaHeight, clampPosition, pan]);

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: (_, gestureState) =>
          Math.abs(gestureState.dx) > 4 || Math.abs(gestureState.dy) > 4,
        onPanResponderGrant: () => {
          dragStartPos.current = { ...currentPos.current };
          movedDistance.current = 0;
        },
        onPanResponderMove: (_, gestureState) => {
          movedDistance.current = Math.hypot(gestureState.dx, gestureState.dy);
          const next = clampPosition(
            dragStartPos.current.x + gestureState.dx,
            dragStartPos.current.y + gestureState.dy,
            areaHeight
          );
          currentPos.current = next;
          pan.setValue(next);
        },
        onPanResponderRelease: () => {
          if (movedDistance.current < 6) {
            navigation.navigate('Tambah');
          }
        },
        onPanResponderTerminate: () => {
          const clamped = clampPosition(
            currentPos.current.x,
            currentPos.current.y,
            areaHeight
          );
          currentPos.current = clamped;
          pan.setValue(clamped);
        },
      }),
    [areaHeight, clampPosition, navigation, pan]
  );

  useEffect(() => {
    const unsubscribe = subscribeTasks(setTasks);
    return unsubscribe;
  }, []);

  const filteredTasks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return tasks.filter((item) => {
      const matchesFilter =
        selectedFilter === 'Semua' || item.priority === selectedFilter;
      const matchesQuery =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.course.toLowerCase().includes(q) ||
        item.deadlineDate.toLowerCase().includes(q);
      return matchesFilter && matchesQuery;
    });
  }, [tasks, searchQuery, selectedFilter]);

  const renderItem = ({ item }: { item: TaskItem }) => (
    <View style={styles.card}>
      <View style={[styles.indicator, { backgroundColor: item.dotColor }]} />
      <View style={styles.cardContent}>
        <Text style={styles.cardTitle}>{item.title}</Text>
        <Text style={styles.cardSubtitle}>{item.course}</Text>
        <View style={styles.dateRow}>
          <Ionicons name="calendar-outline" size={14} color="#8E8E93" />
          <Text style={styles.cardDate}>
            {' '}
            {item.deadlineDate} - {item.deadlineTime}
          </Text>
        </View>
      </View>
      <Ionicons name="chevron-forward" size={20} color="#C7C7CC" />
    </View>
  );

  return (
    <SafeAreaView
      style={styles.container}
      edges={['top']}
      onLayout={handleContainerLayout}>
      <View style={styles.contentContainer}>
        <View style={styles.header}>
          <Text style={styles.greeting}>Halo</Text>
          <Text style={styles.subGreeting}>
            Semangat, tugas hari ini pasti beres!
          </Text>
        </View>

        <View style={styles.searchContainer}>
          <Ionicons
            name="search"
            size={20}
            color="#8E8E93"
            style={styles.searchIcon}
          />
          <TextInput
            placeholder="Cari tugas.."
            placeholderTextColor="#8E8E93"
            style={styles.input}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Daftar Tugas</Text>
          <TouchableOpacity
            style={styles.filterButton}
            onPress={() => setFilterModalVisible(true)}>
            <Text style={styles.filterText}>{selectedFilter}</Text>
            <Ionicons name="chevron-down" size={16} color="#8E8E93" />
          </TouchableOpacity>
        </View>

        <FlatList
          data={filteredTasks}
          renderItem={renderItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>Tidak ada tugas yang cocok.</Text>
            </View>
          }
        />
      </View>

      <Animated.View
        style={[
          styles.fab,
          {
            transform: pan.getTranslateTransform(),
          },
        ]}
        {...panResponder.panHandlers}>
        <Ionicons name="add" size={30} color="#FFF" />
      </Animated.View>

      <Modal
        visible={filterModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setFilterModalVisible(false)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Filter Prioritas</Text>
            {FILTER_OPTIONS.map((option) => {
              const active = selectedFilter === option;
              return (
                <TouchableOpacity
                  key={option}
                  style={[styles.filterOption, active && styles.filterOptionActive]}
                  onPress={() => {
                    setSelectedFilter(option);
                    setFilterModalVisible(false);
                  }}>
                  <Text
                    style={[
                      styles.filterOptionText,
                      active && styles.filterOptionTextActive,
                    ]}>
                    {option}
                  </Text>
                  {active && (
                    <Ionicons name="checkmark" size={18} color="#007AFF" />
                  )}
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  contentContainer: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 10,
  },
  header: { marginBottom: 16 },
  greeting: { fontSize: 24, fontWeight: 'bold', color: '#1C1C1E' },
  subGreeting: { fontSize: 14, color: '#8E8E93', marginTop: 4 },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0F2F5',
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 48,
    marginBottom: 20,
  },
  searchIcon: { marginRight: 8 },
  input: { flex: 1, fontSize: 16, color: '#1C1C1E' },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#1C1C1E' },
  filterButton: { flexDirection: 'row', alignItems: 'center' },
  filterText: { fontSize: 14, color: '#8E8E93', marginRight: 4 },
  listContainer: { paddingBottom: 100 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  indicator: { width: 12, height: 12, borderRadius: 6, marginRight: 12 },
  cardContent: { flex: 1 },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1C1C1E',
    marginBottom: 2,
  },
  cardSubtitle: { fontSize: 13, color: '#8E8E93', marginBottom: 6 },
  dateRow: { flexDirection: 'row', alignItems: 'center' },
  cardDate: { fontSize: 12, color: '#8E8E93' },
  emptyContainer: {
    paddingVertical: 32,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 14,
    color: '#8E8E93',
  },
  fab: {
    position: 'absolute',
    left: 0,
    top: 0,
    backgroundColor: '#007AFF',
    width: FAB_SIZE,
    height: FAB_SIZE,
    borderRadius: FAB_SIZE / 2,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#007AFF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
    zIndex: 20,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.35)',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  modalCard: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 18,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1C1C1E',
    marginBottom: 12,
  },
  filterOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 11,
    paddingHorizontal: 12,
    borderRadius: 10,
    marginBottom: 6,
    backgroundColor: '#F8F9FA',
  },
  filterOptionActive: {
    backgroundColor: '#EEF6FF',
  },
  filterOptionText: {
    fontSize: 15,
    color: '#1C1C1E',
  },
  filterOptionTextActive: {
    color: '#007AFF',
    fontWeight: '600',
  },
});