import { View, StyleSheet, Text, FlatList } from 'react-native'
import React, { useEffect, useState } from 'react'
import { TouchableOpacity } from "react-native-gesture-handler";
import { Ionicons } from '@expo/vector-icons';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL } from '../../config.js';

export default function MultiplayerLobbyScreen({ navigation }) {
  const [activeRooms, setActiveRooms] = useState([]);
  const [userEntity, setUserEntity] = useState('default');

  useEffect(() => {
    const fetchUserEntity = async () => {
      try {
        const token = await AsyncStorage.getItem('token');
        if (!token) return;
        const res = await axios.post(`${API_URL}/api/auth/userdata/`, { token });
        setUserEntity(res.data.data?.entity || 'default');
      } catch {}
    };
    fetchUserEntity();
  }, []);

  useEffect(() => {
    const fetchActiveRooms = async () => {
      try {
        const response = await axios.get(`${API_URL}/api/auth/active/`);
        setActiveRooms(response.data.rooms || []);
      } catch (error) {
        console.error("Erreur lors de la récupération des salles actives:", error);
      }
    };
    fetchActiveRooms();
    const interval = setInterval(fetchActiveRooms, 3000);
    return () => clearInterval(interval);
  }, []);

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.navigate('Welcome')} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color="#222" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Parties en cours</Text>
        <View style={{ width: 40 }} />
      </View>

      {/* Bouton créer une partie */}
      <View style={styles.createSection}>
        <TouchableOpacity
          style={styles.createButton}
          onPress={() => navigation.navigate('CreateGameScreen')}
        >
          <Ionicons name="add-circle-outline" size={22} color="#fff" style={{ marginRight: 8 }} />
          <Text style={styles.createButtonText}>Créer une partie</Text>
        </TouchableOpacity>
      </View>

      {/* Liste des salles */}
      <Text style={styles.sectionTitle}>Rejoindre une partie</Text>

      {activeRooms.length > 0 ? (
        <FlatList
          data={activeRooms}
          keyExtractor={item => item._id}
          contentContainerStyle={{ paddingHorizontal: 20 }}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.roomCard}
              onPress={() => navigation.navigate('PlayOn', {
                roomId: item._id,
                categoryId: item.categoryId,
                host: item.host,
                entity: userEntity,
              })}
            >
              <View style={styles.roomCardLeft}>
                <Ionicons name="game-controller-outline" size={24} color="#27AE60" />
              </View>
              <View style={styles.roomCardBody}>
                <Text style={styles.roomCategory}>{item.category}</Text>
                <Text style={styles.roomHost}>Créée par {item.userName}</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#ccc" />
            </TouchableOpacity>
          )}
        />
      ) : (
        <View style={styles.emptyContainer}>
          <Ionicons name="game-controller-outline" size={60} color="#ddd" />
          <Text style={styles.noRoomsText}>Aucune partie disponible.</Text>
          <Text style={styles.noRoomsSubtext}>Créez la première partie !</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f7fa',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 55,
    paddingBottom: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  backBtn: {
    width: 40,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#222',
  },
  createSection: {
    paddingHorizontal: 20,
    paddingVertical: 20,
  },
  createButton: {
    backgroundColor: '#27AE60',
    borderRadius: 14,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  createButtonText: {
    color: '#fff',
    fontSize: 17,
    fontWeight: 'bold',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#888',
    paddingHorizontal: 20,
    marginBottom: 12,
  },
  roomCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 16,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  roomCardLeft: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#e8f5e9',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  roomCardBody: {
    flex: 1,
  },
  roomCategory: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#222',
  },
  roomHost: {
    fontSize: 13,
    color: '#888',
    marginTop: 2,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: 60,
  },
  noRoomsText: {
    color: '#aaa',
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 16,
  },
  noRoomsSubtext: {
    color: '#ccc',
    fontSize: 14,
    marginTop: 6,
  },
});
