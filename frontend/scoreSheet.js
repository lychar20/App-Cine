import { View, Text, StyleSheet, FlatList, ActivityIndicator, TouchableOpacity } from 'react-native';
import React, { useEffect, useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import axios from 'axios';
import { API_URL } from './config.js';

export default function ScoreSheet({ navigation }) {
    const [scores, setScores] = useState([]);
    const [loading, setLoading] = useState(true);

    const getUserNameById = async (userId) => {
        try {
            const response = await axios.get(`${API_URL}/api/auth/get-user/${userId}`);
            return response.data.name;
        } catch {
            return 'Inconnu';
        }
    };

    const allScore = async () => {
        try {
            const response = await axios.get(`${API_URL}/api/auth/get-all-score`);
            const scoresWithUserNames = await Promise.all(
                response.data.map(async (scoreData) => {
                    const userName = await getUserNameById(scoreData.userId);
                    return { ...scoreData, userName };
                })
            );
            setScores(scoresWithUserNames);
        } catch (error) {
            console.log("ERROR", error.response ? error.response.data : error.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        allScore();
    }, []);

    const renderItem = ({ item, index }) => (
        <View style={styles.scoreRow}>
            <View style={[styles.rank, index < 3 && styles.rankTop]}>
                <Text style={[styles.rankText, index < 3 && styles.rankTextTop]}>
                    {index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : `#${index + 1}`}
                </Text>
            </View>
            <Text style={styles.playerName}>{item.userName || 'Inconnu'}</Text>
            <Text style={styles.scoreValue}>{item.score} pts</Text>
        </View>
    );

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                    <Ionicons name="arrow-back" size={24} color="#222" />
                </TouchableOpacity>
                <Text style={styles.title}>Classement</Text>
                <View style={{ width: 40 }} />
            </View>

            {loading ? (
                <ActivityIndicator size="large" color="#27AE60" style={{ marginTop: 40 }} />
            ) : (
                <FlatList
                    data={scores}
                    keyExtractor={item => item._id}
                    renderItem={renderItem}
                    contentContainerStyle={{ padding: 16 }}
                    ListEmptyComponent={
                        <Text style={styles.empty}>Aucun score disponible.</Text>
                    }
                />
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
        alignItems: 'flex-start',
    },
    title: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#222',
    },
    scoreRow: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#fff',
        borderRadius: 12,
        padding: 14,
        marginBottom: 10,
        shadowColor: '#000',
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2,
    },
    rank: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#f0f0f0',
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 14,
    },
    rankTop: {
        backgroundColor: '#fff9e6',
    },
    rankText: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#888',
    },
    rankTextTop: {
        fontSize: 20,
    },
    playerName: {
        flex: 1,
        fontSize: 16,
        fontWeight: '600',
        color: '#222',
    },
    scoreValue: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#27AE60',
    },
    empty: {
        textAlign: 'center',
        color: '#aaa',
        fontSize: 16,
        marginTop: 40,
    },
});
