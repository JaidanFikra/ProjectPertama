import React from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

export default function StatusScreen() {
  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Status Tugas</Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContainer}
        showsVerticalScrollIndicator={false}>
        {/* Ringkasan Progress Card */}
        <View style={styles.progressCard}>
          <View style={styles.progressInfo}>
            <Text style={styles.progressTitle}>Progress Minggu Ini</Text>
            <Text style={styles.progressSubtitle}>3 dari 5 Tugas Selesai</Text>
          </View>
          <View style={styles.badgeContainer}>
            <Text style={styles.badgeText}>60%</Text>
          </View>
        </View>

        {/* Statistik Grid */}
        <View style={styles.statsGrid}>
          <View style={[styles.statBox, { backgroundColor: '#E3F2FD' }]}>
            <Ionicons name="time-outline" size={24} color="#007AFF" />
            <Text style={styles.statNumber}>2</Text>
            <Text style={styles.statLabel}>Belum Selesai</Text>
          </View>

          <View style={[styles.statBox, { backgroundColor: '#E8F5E9' }]}>
            <Ionicons
              name="checkmark-circle-outline"
              size={24}
              color="#34C759"
            />
            <Text style={styles.statNumber}>3</Text>
            <Text style={styles.statLabel}>Selesai</Text>
          </View>
        </View>

        {/* Bagian Riwayat / Rincian */}
        <Text style={styles.sectionTitle}>Rincian Status</Text>

        <View style={styles.statusItem}>
          <View style={[styles.dot, { backgroundColor: '#34C759' }]} />
          <View style={styles.statusContent}>
            <Text style={styles.statusItemTitle}>Laporan Praktikum Fisika</Text>
            <Text style={styles.statusItemTime}>Selesai pada 14 Mei 2026</Text>
          </View>
          <Ionicons name="checkmark" size={20} color="#34C759" />
        </View>

        <View style={styles.statusItem}>
          <View style={[styles.dot, { backgroundColor: '#007AFF' }]} />
          <View style={styles.statusContent}>
            <Text style={styles.statusItemTitle}>Tugas Matematika Diskrit</Text>
            <Text style={styles.statusItemTime}>Deadline: 12 Mei 2026</Text>
          </View>
          <Ionicons name="time-outline" size={20} color="#007AFF" />
        </View>

        <View style={styles.statusItem}>
          <View style={[styles.dot, { backgroundColor: '#FF9500' }]} />
          <View style={styles.statusContent}>
            <Text style={styles.statusItemTitle}>Tugas Pemrograman Web</Text>
            <Text style={styles.statusItemTime}>Deadline: 16 Mei 2026</Text>
          </View>
          <Ionicons name="time-outline" size={20} color="#FF9500" />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FA' },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 14,
    backgroundColor: '#FFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5EA',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1C1C1E',
    textAlign: 'center',
  },
  scrollContainer: { 
    padding: 20, 
    paddingBottom: 100 // Ditingkatkan agar item paling bawah tidak tertutup tab bar navigasi
  },
  progressCard: {
    backgroundColor: '#007AFF',
    borderRadius: 16,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
    shadowColor: '#007AFF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  progressInfo: { flex: 1 },
  progressTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFF',
    marginBottom: 4,
  },
  progressSubtitle: { fontSize: 14, color: '#E1F5FE' },
  badgeContainer: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
  },
  badgeText: { fontSize: 18, fontWeight: 'bold', color: '#FFF' },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  statBox: {
    flex: 1,
    borderRadius: 16,
    padding: 16,
    marginHorizontal: 4,
    alignItems: 'flex-start',
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1C1C1E',
    marginTop: 8,
    marginBottom: 2,
  },
  statLabel: { fontSize: 13, color: '#8E8E93', fontWeight: '500' },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1C1C1E',
    marginBottom: 12,
  },
  statusItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E5E5EA',
  },
  dot: { width: 10, height: 10, borderRadius: 5, marginRight: 12 },
  statusContent: { flex: 1 },
  statusItemTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1C1C1E',
    marginBottom: 2,
  },
  statusItemTime: { fontSize: 12, color: '#8E8E93' },
});