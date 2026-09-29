import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import {Colors} from "../styles/colors.ts";

const styles = StyleSheet.create({
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingTop: 12,
        paddingBottom: 22,
    },

    greeting: {
        fontSize: 14,
        color: '#8A8F98',
        marginBottom: 3,
    },

    username: {
        fontSize: 24,
        fontWeight: '700',
        color: '#17191C',
    },

    profileButton: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: '#17191C',
        justifyContent: 'center',
        alignItems: 'center',
    },

    profileText: {
        color: Colors.surface,
        fontSize: 17,
        fontWeight: '700',
    },
});

export default function HeaderComponent() {
    // Calculate the greeting based on the current system hour
    const getGreeting = () => {
        const hour = new Date().getHours();

        if (hour >= 5 && hour < 12) {
            return 'Good morning';
        } else if (hour >= 12 && hour < 17) {
            return 'Good afternoon';
        } else if (hour >= 17 && hour < 22) {
            return 'Good evening';
        } else {
            return 'Good night';
        }
    };

    return (
        <View style={styles.header}>
            <View>
                {/* Dynamic greeting replacing the hardcoded text */}
                <Text style={styles.greeting}>{getGreeting()}</Text>
                <Text style={styles.username}>Hello</Text>
            </View>

            <TouchableOpacity style={styles.profileButton}>
                <Text style={styles.profileText}>Y</Text>
            </TouchableOpacity>
        </View>
    );
}
