import {StatusBar, StyleSheet, Text, useColorScheme, View} from 'react-native';
import {SafeAreaProvider, useSafeAreaInsets} from 'react-native-safe-area-context';

import HomeScreen from './src/screens/HomeScreen';
import {useEffect, useState} from "react";
import {initializeDatabase} from "./src/database/migrations.ts";
import {seedCategories, seedTransactions} from "./src/database/seed.ts";

function App() {
    const isDarkMode = useColorScheme() === 'dark';

    return (
        <SafeAreaProvider>
            <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'}/>
            <AppContent/>
        </SafeAreaProvider>
    );
}

function AppContent() {
    const insets = useSafeAreaInsets();
    const [isDbReady, setIsDbReady] = useState(false);

    useEffect(() => {
        const setupDatabase = async () => {
            try {
                await initializeDatabase();
                await seedCategories();
                await seedTransactions();

                console.log('Database ready');
                setIsDbReady(true);
            } catch (error) {
                console.error('Database initialization failed:', error);
            }
        };

        setupDatabase().then(r => console.log('Done.'));
    }, []);

    if (!isDbReady) {
        return (
            <View style={[styles.container, styles.centered, {paddingTop: insets.top}]}>
                <Text>Loading...</Text>
            </View>
        );
    }

    return (
        <View style={[styles.container, {
            paddingTop: insets.top,
        }]}>
            <HomeScreen/>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    centered: {
        justifyContent: 'center',
        alignItems: 'center',
    },
});

export default App;