import React, { useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  TextInput, Modal, FlatList,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../../constants/Colors';
import { allTournaments, allTeams } from '../../data/mockData';

type TabType = 'tournaments' | 'teams';

export default function FavoritesScreen() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabType>('tournaments');
  const [favTournaments, setFavTournaments] = useState<number[]>([1, 3]);
  const [favTeams, setFavTeams] = useState<number[]>([1, 2]);
  const [searchQuery, setSearchQuery] = useState('');
  const [showTournamentModal, setShowTournamentModal] = useState(false);
  const [showTeamModal, setShowTeamModal] = useState(false);

  const toggleTournament = (id: number) => {
    setFavTournaments(prev => prev.includes(id) ? prev.filter(t => t !== id) : [...prev, id]);
  };
  const toggleTeam = (id: number) => {
    setFavTeams(prev => prev.includes(id) ? prev.filter(t => t !== id) : [...prev, id]);
  };

  const filteredTournaments = allTournaments.filter(t =>
    t.name.toLowerCase().includes(searchQuery.toLowerCase())
  );
  const filteredTeams = allTeams.filter(t =>
    t.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>⭐ Yêu thích</Text>
        <Text style={styles.headerSubtitle}>Quản lý giải đấu & đội bóng theo dõi</Text>
      </View>

      {/* Tabs */}
      <View style={styles.tabBar}>
        {(['tournaments', 'teams'] as TabType[]).map(tab => (
          <TouchableOpacity
            key={tab}
            style={[styles.tab, activeTab === tab && styles.tabActive]}
            onPress={() => setActiveTab(tab)}
          >
            <Ionicons
              name={tab === 'tournaments' ? 'trophy-outline' : 'people-outline'}
              size={15}
              color={activeTab === tab ? Colors.accent : Colors.textSecondary}
            />
            <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>
              {tab === 'tournaments' ? 'Giải đấu' : 'Đội bóng'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {activeTab === 'tournaments' ? (
          <>
            {/* Add Button */}
            <TouchableOpacity
              style={styles.addButton}
              onPress={() => { setSearchQuery(''); setShowTournamentModal(true); }}
            >
              <Ionicons name="add" size={18} color={Colors.accent} />
              <Text style={styles.addButtonText}>Thêm giải đấu</Text>
            </TouchableOpacity>

            {favTournaments.length === 0 ? (
              <View style={styles.emptyState}>
                <Ionicons name="trophy-outline" size={48} color={Colors.textMuted} />
                <Text style={styles.emptyTitle}>Chưa có giải đấu yêu thích</Text>
                <Text style={styles.emptySubtitle}>Nhấn nút trên để thêm giải đấu</Text>
              </View>
            ) : (
              allTournaments.filter(t => favTournaments.includes(t.id)).map(tournament => (
                <TouchableOpacity
                  key={tournament.id}
                  style={styles.favCard}
                  onPress={() => router.push(`/leagues/${tournament.id}`)}
                  activeOpacity={0.7}
                >
                  <View style={styles.favCardLeft}>
                    <Text style={styles.favEmoji}>{tournament.logo}</Text>
                    <View style={styles.favInfo}>
                      <Text style={styles.favName}>{tournament.name}</Text>
                      <Text style={styles.favSub}>{tournament.country}</Text>
                    </View>
                  </View>
                  <View style={styles.favCardRight}>
                    <TouchableOpacity
                      onPress={(e) => { toggleTournament(tournament.id); }}
                      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                    >
                      <Ionicons name="star" size={20} color={Colors.accent} />
                    </TouchableOpacity>
                    <Ionicons name="chevron-forward" size={16} color={Colors.textMuted} />
                  </View>
                </TouchableOpacity>
              ))
            )}
          </>
        ) : (
          <>
            {/* Add Button */}
            <TouchableOpacity
              style={styles.addButton}
              onPress={() => { setSearchQuery(''); setShowTeamModal(true); }}
            >
              <Ionicons name="add" size={18} color={Colors.accent} />
              <Text style={styles.addButtonText}>Thêm đội bóng</Text>
            </TouchableOpacity>

            {favTeams.length === 0 ? (
              <View style={styles.emptyState}>
                <Ionicons name="people-outline" size={48} color={Colors.textMuted} />
                <Text style={styles.emptyTitle}>Chưa có đội bóng yêu thích</Text>
                <Text style={styles.emptySubtitle}>Nhấn nút trên để thêm đội bóng</Text>
              </View>
            ) : (
              allTeams.filter(t => favTeams.includes(t.id)).map(team => (
                <TouchableOpacity
                  key={team.id}
                  style={styles.favCard}
                  onPress={() => router.push(`/teams/${team.id}`)}
                  activeOpacity={0.7}
                >
                  <View style={styles.favCardLeft}>
                    <Text style={[styles.favEmoji, { fontSize: 30 }]}>{team.logo}</Text>
                    <View style={styles.favInfo}>
                      <Text style={styles.favName}>{team.name}</Text>
                      <Text style={styles.favSub}>{team.league}</Text>
                    </View>
                  </View>
                  <View style={styles.favCardRight}>
                    <TouchableOpacity
                      onPress={() => toggleTeam(team.id)}
                      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                    >
                      <Ionicons name="star" size={20} color={Colors.accent} />
                    </TouchableOpacity>
                    <Ionicons name="chevron-forward" size={16} color={Colors.textMuted} />
                  </View>
                </TouchableOpacity>
              ))
            )}
          </>
        )}
      </ScrollView>

      {/* Tournament Modal */}
      <Modal visible={showTournamentModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Chọn giải đấu</Text>
              <TouchableOpacity onPress={() => setShowTournamentModal(false)}>
                <Ionicons name="close" size={22} color={Colors.text} />
              </TouchableOpacity>
            </View>
            <View style={styles.searchBox}>
              <Ionicons name="search-outline" size={16} color={Colors.textSecondary} />
              <TextInput
                style={styles.searchInput}
                placeholder="Tìm kiếm giải đấu..."
                placeholderTextColor={Colors.textSecondary}
                value={searchQuery}
                onChangeText={setSearchQuery}
              />
            </View>
            <FlatList
              data={filteredTournaments}
              keyExtractor={item => item.id.toString()}
              renderItem={({ item }) => {
                const isFav = favTournaments.includes(item.id);
                return (
                  <TouchableOpacity
                    style={[styles.modalItem, isFav && styles.modalItemSelected]}
                    onPress={() => toggleTournament(item.id)}
                  >
                    <Text style={styles.modalItemEmoji}>{item.logo}</Text>
                    <View style={styles.modalItemInfo}>
                      <Text style={styles.modalItemName}>{item.name}</Text>
                      <Text style={styles.modalItemSub}>{item.country} • {item.teams} đội</Text>
                    </View>
                    {isFav && <Ionicons name="star" size={18} color={Colors.accent} />}
                  </TouchableOpacity>
                );
              }}
              style={{ maxHeight: 380 }}
            />
          </View>
        </View>
      </Modal>

      {/* Team Modal */}
      <Modal visible={showTeamModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Chọn đội bóng</Text>
              <TouchableOpacity onPress={() => setShowTeamModal(false)}>
                <Ionicons name="close" size={22} color={Colors.text} />
              </TouchableOpacity>
            </View>
            <View style={styles.searchBox}>
              <Ionicons name="search-outline" size={16} color={Colors.textSecondary} />
              <TextInput
                style={styles.searchInput}
                placeholder="Tìm kiếm đội bóng..."
                placeholderTextColor={Colors.textSecondary}
                value={searchQuery}
                onChangeText={setSearchQuery}
              />
            </View>
            <FlatList
              data={filteredTeams}
              keyExtractor={item => item.id.toString()}
              renderItem={({ item }) => {
                const isFav = favTeams.includes(item.id);
                return (
                  <TouchableOpacity
                    style={[styles.modalItem, isFav && styles.modalItemSelected]}
                    onPress={() => toggleTeam(item.id)}
                  >
                    <Text style={[styles.modalItemEmoji, { fontSize: 26 }]}>{item.logo}</Text>
                    <View style={styles.modalItemInfo}>
                      <Text style={styles.modalItemName}>{item.name}</Text>
                      <Text style={styles.modalItemSub}>{item.league}</Text>
                    </View>
                    {isFav && <Ionicons name="star" size={18} color={Colors.accent} />}
                  </TouchableOpacity>
                );
              }}
              style={{ maxHeight: 380 }}
            />
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: {
    paddingHorizontal: 16, paddingTop: 56, paddingBottom: 14,
    backgroundColor: Colors.surface, borderBottomWidth: 1, borderBottomColor: Colors.border,
  },
  headerTitle: { fontSize: 20, fontWeight: '700', color: Colors.text },
  headerSubtitle: { fontSize: 12, color: Colors.textSecondary, marginTop: 2 },
  tabBar: {
    flexDirection: 'row', backgroundColor: Colors.background,
    borderBottomWidth: 1, borderBottomColor: Colors.border,
  },
  tab: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 6, paddingVertical: 12,
    borderBottomWidth: 2, borderBottomColor: 'transparent',
  },
  tabActive: { borderBottomColor: Colors.accent },
  tabText: { fontSize: 13, color: Colors.textSecondary, fontWeight: '500' },
  tabTextActive: { color: Colors.accent, fontWeight: '700' },
  scrollContent: { padding: 14, gap: 10, paddingBottom: 24 },
  addButton: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    borderWidth: 1.5, borderColor: Colors.accent, borderStyle: 'dashed',
    borderRadius: 12, paddingVertical: 12, backgroundColor: Colors.accentDim,
  },
  addButtonText: { color: Colors.accent, fontSize: 14, fontWeight: '600' },
  emptyState: { alignItems: 'center', paddingVertical: 48, gap: 8 },
  emptyTitle: { fontSize: 15, color: Colors.text, fontWeight: '600' },
  emptySubtitle: { fontSize: 13, color: Colors.textSecondary },
  favCard: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: Colors.surface, borderRadius: 12, padding: 14,
    borderWidth: 1, borderColor: Colors.border,
  },
  favCardLeft: { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 },
  favEmoji: { fontSize: 28 },
  favInfo: { flex: 1 },
  favName: { fontSize: 15, fontWeight: '600', color: Colors.text },
  favSub: { fontSize: 12, color: Colors.textSecondary, marginTop: 2 },
  favCardRight: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  // Modal
  modalOverlay: {
    flex: 1, backgroundColor: 'rgba(0,0,0,0.75)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: Colors.surface, borderTopLeftRadius: 20, borderTopRightRadius: 20,
    padding: 20, paddingBottom: 36, maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16,
  },
  modalTitle: { fontSize: 17, fontWeight: '700', color: Colors.text },
  searchBox: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: Colors.surfaceElevated, borderRadius: 10,
    paddingHorizontal: 12, paddingVertical: 10, marginBottom: 12,
  },
  searchInput: { flex: 1, color: Colors.text, fontSize: 14 },
  modalItem: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    paddingVertical: 12, paddingHorizontal: 4,
    borderBottomWidth: 1, borderBottomColor: Colors.border,
  },
  modalItemSelected: { backgroundColor: Colors.accentDim, borderRadius: 8, paddingHorizontal: 8 },
  modalItemEmoji: { fontSize: 22 },
  modalItemInfo: { flex: 1 },
  modalItemName: { fontSize: 14, fontWeight: '600', color: Colors.text },
  modalItemSub: { fontSize: 12, color: Colors.textSecondary },
});
