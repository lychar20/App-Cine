import { StyleSheet, Text, View, TouchableOpacity } from 'react-native';
import React, { useEffect, useState } from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { Ionicons, MaterialCommunityIcons, FontAwesome5 } from '@expo/vector-icons';
import { API_URL } from './config.js';

export default function Welcome({ navigation }) {
    const [userData, setUserData] = useState(null);
    const [latestScore, setLatestScore] = useState(null);
    const [activeTab, setActiveTab] = useState('home');

    useEffect(() => {
        getInfo();
        getLatestScore();
    }, []);

    async function getInfo() {
        const token = await AsyncStorage.getItem('token');
        if (!token) return;
        try {
            const res = await axios.post(`${API_URL}/api/auth/userdata/`, { token });
            setUserData(res.data.data);
        } catch (error) {
            console.error("Error fetching user data", error);
        }
    }

    async function getLatestScore() {
        const token = await AsyncStorage.getItem('token');
        if (!token) return;
        try {
            const response = await axios.get(`${API_URL}/api/auth/get-latest-score`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setLatestScore(response.data.score);
        } catch {}
    }

    const handleLogout = async () => {
        await AsyncStorage.removeItem('token');
        navigation.navigate('Home');
    };

    const renderHome = () => (
        <View style={styles.content}>
            {/* Greeting */}
            <View style={styles.greetingRow}>
                <View>
                    <Text style={styles.greetingText}>
                        Bonjour {userData?.name?.split(' ')[0] || ''} ☀️
                    </Text>
                    <Text style={styles.greetingSubtitle}>Prêt à jouer ?</Text>
                </View>
                <TouchableOpacity onPress={handleLogout}>
                    <FontAwesome5 name="sign-out-alt" size={22} color="#888" />
                </TouchableOpacity>
            </View>

            {/* Logo */}
            <View style={styles.logoContainer}>
                <Text style={styles.logoJ}>J</Text>
                <View style={styles.logoImWrapper}>
                    <Text style={styles.logoSup}>2</Text>
                    <Text style={styles.logoIm}>ım</Text>
                </View>
            </View>
            <Text style={styles.logoTagline}>Quiz & Jeux</Text>

            {/* Dernier score */}
            {latestScore !== null && (
                <View style={styles.scoreCard}>
                    <Text style={styles.scoreCardLabel}>Votre dernier score</Text>
                    <Text style={styles.scoreCardValue}>{latestScore} pts</Text>
                </View>
            )}

            {/* Bouton jouer */}
            <TouchableOpacity
                style={styles.playButton}
                onPress={() => navigation.navigate('MultiplayerLobbyScreen')}
            >
                <Ionicons name="game-controller" size={24} color="#fff" style={{ marginRight: 10 }} />
                <Text style={styles.playButtonText}>Lancer une partie</Text>
            </TouchableOpacity>
        </View>
    );

    const renderScores = () => (
        <View style={styles.content}>
            <Text style={styles.pageTitle}>Scores</Text>
            <TouchableOpacity
                style={styles.playButton}
                onPress={() => navigation.navigate('ScoreSheet')}
            >
                <Text style={styles.playButtonText}>Voir tous les scores</Text>
            </TouchableOpacity>
        </View>
    );

    const renderProfile = () => (
        <View style={styles.content}>
            <Text style={styles.pageTitle}>Mon profil</Text>
            <View style={styles.profileCard}>
                <View style={styles.profileAvatar}>
                    <Text style={styles.profileAvatarText}>
                        {userData?.name?.charAt(0)?.toUpperCase() || '?'}
                    </Text>
                </View>
                <Text style={styles.profileName}>{userData?.name}</Text>
                <Text style={styles.profileEmail}>{userData?.email}</Text>
                {userData?.entity && userData.entity !== 'default' && (
                    <View style={styles.entityBadge}>
                        <Text style={styles.entityBadgeText}>{userData.entity}</Text>
                    </View>
                )}
            </View>

            {latestScore !== null && (
                <View style={styles.scoreCard}>
                    <Text style={styles.scoreCardLabel}>Dernier score</Text>
                    <Text style={styles.scoreCardValue}>{latestScore} pts</Text>
                </View>
            )}

            <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
                <FontAwesome5 name="sign-out-alt" size={18} color="#fff" style={{ marginRight: 10 }} />
                <Text style={styles.logoutButtonText}>Se déconnecter</Text>
            </TouchableOpacity>
        </View>
    );

    return (
        <LinearGradient colors={['#d4f0dc', '#b8e4c4', '#9cd4b0']} style={styles.container}>
            {/* Contenu selon l'onglet */}
            {activeTab === 'home' && renderHome()}
            {activeTab === 'scores' && renderScores()}
            {activeTab === 'profile' && renderProfile()}

            {/* Bottom nav */}
            <View style={styles.bottomNav}>
                <TouchableOpacity style={styles.navItem} onPress={() => setActiveTab('home')}>
                    <Ionicons
                        name={activeTab === 'home' ? 'home' : 'home-outline'}
                        size={26}
                        color={activeTab === 'home' ? '#27AE60' : '#aaa'}
                    />
                    <Text style={[styles.navLabel, activeTab === 'home' && styles.navLabelActive]}>Accueil</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.navItem} onPress={() => setActiveTab('scores')}>
                    <Ionicons
                        name={activeTab === 'scores' ? 'trophy' : 'trophy-outline'}
                        size={26}
                        color={activeTab === 'scores' ? '#27AE60' : '#aaa'}
                    />
                    <Text style={[styles.navLabel, activeTab === 'scores' && styles.navLabelActive]}>Scores</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.navItem} onPress={() => setActiveTab('profile')}>
                    <Ionicons
                        name={activeTab === 'profile' ? 'person' : 'person-outline'}
                        size={26}
                        color={activeTab === 'profile' ? '#27AE60' : '#aaa'}
                    />
                    <Text style={[styles.navLabel, activeTab === 'profile' && styles.navLabelActive]}>Profil</Text>
                </TouchableOpacity>
            </View>
        </LinearGradient>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    content: {
        flex: 1,
        paddingHorizontal: 24,
        paddingTop: 55,
        paddingBottom: 10,
    },
    greetingRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 30,
    },
    greetingText: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#111',
    },
    greetingSubtitle: {
        fontSize: 14,
        color: '#111',
        marginTop: 2,
    },
    logoContainer: {
        flexDirection: 'row',
        alignItems: 'flex-end',
        justifyContent: 'center',
        marginBottom: 4,
    },
    logoJ: {
        fontSize: 64,
        fontWeight: '900',
        color: '#4A7CC7',
        lineHeight: 70,
    },
    logoImWrapper: {
        position: 'relative',
    },
    logoSup: {
        position: 'absolute',
        top: 4,
        left: 4,
        fontSize: 15,
        fontWeight: 'bold',
        color: '#7BC87A',
        zIndex: 1,
    },
    logoIm: {
        fontSize: 64,
        fontWeight: '900',
        color: '#7BC87A',
        lineHeight: 70,
    },
    logoTagline: {
        textAlign: 'center',
        color: '#111',
        fontSize: 14,
        fontWeight: '500',
        marginBottom: 30,
    },
    scoreCard: {
        backgroundColor: '#fff',
        borderRadius: 16,
        padding: 20,
        alignItems: 'center',
        marginBottom: 24,
        shadowColor: '#000',
        shadowOpacity: 0.06,
        shadowRadius: 8,
        elevation: 3,
    },
    scoreCardLabel: {
        fontSize: 13,
        color: '#888',
        marginBottom: 6,
    },
    scoreCardValue: {
        fontSize: 36,
        fontWeight: 'bold',
        color: '#27AE60',
    },
    playButton: {
        backgroundColor: '#27AE60',
        borderRadius: 14,
        padding: 18,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
    },
    playButtonText: {
        color: '#fff',
        fontSize: 17,
        fontWeight: 'bold',
    },
    pageTitle: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#222',
        marginBottom: 24,
    },
    profileCard: {
        backgroundColor: '#fff',
        borderRadius: 16,
        padding: 24,
        alignItems: 'center',
        marginBottom: 20,
        shadowColor: '#000',
        shadowOpacity: 0.06,
        shadowRadius: 8,
        elevation: 3,
    },
    profileAvatar: {
        width: 72,
        height: 72,
        borderRadius: 36,
        backgroundColor: '#27AE60',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 12,
    },
    profileAvatarText: {
        fontSize: 32,
        fontWeight: 'bold',
        color: '#fff',
    },
    profileName: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#222',
    },
    profileEmail: {
        fontSize: 14,
        color: '#888',
        marginTop: 4,
    },
    entityBadge: {
        marginTop: 10,
        backgroundColor: '#e8f5e9',
        paddingHorizontal: 14,
        paddingVertical: 4,
        borderRadius: 20,
    },
    entityBadgeText: {
        color: '#27AE60',
        fontWeight: 'bold',
        fontSize: 13,
        textTransform: 'capitalize',
    },
    logoutButton: {
        backgroundColor: '#e74c3c',
        borderRadius: 14,
        padding: 16,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 10,
    },
    logoutButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
    bottomNav: {
        flexDirection: 'row',
        backgroundColor: 'rgba(255,255,255,0.75)',
        borderTopWidth: 1,
        borderTopColor: 'rgba(255,255,255,0.5)',
        paddingVertical: 10,
        paddingBottom: 24,
        shadowColor: '#000',
        shadowOpacity: 0.06,
        shadowRadius: 10,
        elevation: 10,
    },
    navItem: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    navLabel: {
        fontSize: 11,
        color: '#aaa',
        marginTop: 3,
    },
    navLabelActive: {
        color: '#27AE60',
        fontWeight: 'bold',
    },
});
