import React, { useEffect, useState } from "react";
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, TextInput, View, Alert } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Entypo, MaterialCommunityIcons } from '@expo/vector-icons';
import { TouchableOpacity } from "react-native-gesture-handler";
import Axios from "axios";
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL } from './config.js';
import { socket } from './socket/index.js';

export default function Home({ navigation }) {
    const [checkValidEmail, setCheckValidEmail] = useState(false);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    const handleCheckEmail = (text) => {
        let re = /\S+@\S+\.\S+/;
        setEmail(text);
        setCheckValidEmail(!re.test(text) && text.length > 0);
    };

    useEffect(() => {
        socket.on("receive_answer", (data) => {
            console.log("Réponse reçue:", data);
        });
        return () => { socket.off("receive_answer"); };
    }, []);

    const OnSignIn = () => {
        if (!email || !password) {
            alert("Veuillez remplir tous les champs");
            return;
        }
        Axios.post(`${API_URL}/api/auth/login/`, { email, password })
            .then(async (response) => {
                if (response.data.userType === 'admin') {
                    await AsyncStorage.setItem('adminToken', response.data.data);
                    await AsyncStorage.setItem('adminEntity', response.data.entity);
                    navigation.navigate('AdminDashboard');
                } else {
                    AsyncStorage.setItem('token', JSON.stringify(response.data.data));
                    navigation.navigate('Welcome');
                }
            })
            .catch((error) => {
                const msg = error.response?.data?.message || 'Identifiants incorrects.';
                Alert.alert('Connexion impossible', msg);
            });
    };

    return (
        <LinearGradient colors={['#d4f0dc', '#b8e4c4', '#9cd4b0']} style={styles.container}>
            <StatusBar style="auto" />

            {/* Logo J²im */}
            <View style={styles.logoContainer}>
                <Text style={styles.logoJ}>J</Text>
                <View style={styles.logoImWrapper}>
                    <Text style={styles.logoSup}>2</Text>
                    <Text style={styles.logoIm}>ım</Text>
                </View>
            </View>

            <Text style={styles.subtitle}>Quiz & Jeux</Text>

            {/* Email */}
            <View style={styles.inputContainer}>
                <Entypo name="email" size={20} color='#27AE60' style={{ marginRight: 10 }} />
                <TextInput
                    style={styles.input}
                    placeholder="Votre email"
                    placeholderTextColor="#aaa"
                    value={email}
                    onChangeText={handleCheckEmail}
                    keyboardType="email-address"
                    autoCapitalize="none"
                />
            </View>
            {checkValidEmail && <Text style={styles.textFailed}>Format email invalide</Text>}

            {/* Mot de passe */}
            <View style={styles.inputContainer}>
                <MaterialCommunityIcons name="security" size={20} color='#27AE60' style={{ marginRight: 10 }} />
                <TextInput
                    style={styles.input}
                    placeholder="Mot de passe"
                    placeholderTextColor="#aaa"
                    secureTextEntry
                    onChangeText={setPassword}
                />
            </View>

            <TouchableOpacity style={styles.loginButton} onPress={OnSignIn}>
                <Text style={styles.loginButtonText}>Me connecter</Text>
            </TouchableOpacity>

            <View style={styles.newAccount}>
                <Text style={styles.newAccountText}>Pas encore de compte ?</Text>
                <TouchableOpacity onPress={() => navigation.navigate('SignUpScreen')}>
                    <Text style={styles.newAccountLink}> Créer un compte</Text>
                </TouchableOpacity>
            </View>
        </LinearGradient>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        paddingHorizontal: 24,
        justifyContent: 'center',
    },
    logoContainer: {
        flexDirection: 'row',
        alignItems: 'flex-end',
        justifyContent: 'center',
        marginBottom: 8,
    },
    logoJ: {
        fontSize: 80,
        fontWeight: '900',
        color: '#4A7CC7',
        lineHeight: 86,
    },
    logoImWrapper: {
        position: 'relative',
    },
    logoSup: {
        position: 'absolute',
        top: 5,
        left: 5,
        fontSize: 18,
        fontWeight: 'bold',
        color: '#7BC87A',
        zIndex: 1,
    },
    logoIm: {
        fontSize: 80,
        fontWeight: '900',
        color: '#7BC87A',
        lineHeight: 86,
    },
    subtitle: {
        textAlign: 'center',
        fontSize: 16,
        color: '#111',
        fontWeight: '500',
        marginBottom: 40,
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1.5,
        borderColor: 'rgba(255,255,255,0.7)',
        borderRadius: 12,
        paddingHorizontal: 14,
        paddingVertical: 12,
        marginBottom: 16,
        backgroundColor: 'rgba(255,255,255,0.75)',
    },
    input: {
        flex: 1,
        fontSize: 16,
        color: '#333',
    },
    textFailed: {
        color: '#e74c3c',
        fontSize: 12,
        marginTop: -10,
        marginBottom: 10,
        marginLeft: 4,
    },
    loginButton: {
        backgroundColor: '#27AE60',
        borderRadius: 12,
        padding: 16,
        alignItems: 'center',
        marginTop: 8,
        marginBottom: 24,
    },
    loginButtonText: {
        color: '#fff',
        fontSize: 17,
        fontWeight: 'bold',
    },
    newAccount: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
    },
    newAccountText: {
        color: '#111',
        fontSize: 15,
    },
    newAccountLink: {
        color: '#27AE60',
        fontSize: 15,
        fontWeight: 'bold',
    },
});
