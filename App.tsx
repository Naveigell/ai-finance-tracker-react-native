import {StatusBar, StyleSheet, Text, useColorScheme, View, Animated, Easing} from 'react-native';
import {SafeAreaProvider, useSafeAreaInsets} from 'react-native-safe-area-context';
import {NavigationContainer} from '@react-navigation/native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';

import HomeScreen from './src/screens/HomeScreen';
import AddTransactionScreen from './src/screens/AddTransactionScreen';
import {useEffect, useState, useRef} from "react";
import {initializeDatabase} from "./src/database/migrations.ts";
import {seedCategories, seedTransactions} from "./src/database/seed.ts";
import EditTransactionScreen from "./src/screens/EditTransactionScreen.tsx";
import TransactionsScreen from "./src/screens/TransactionsScreen.tsx";
import SettingsScreen from "./src/screens/SettingsScreen.tsx";
import CalendarScreen from "./src/screens/CalendarScreen.tsx";
import {GestureHandlerRootView} from "react-native-gesture-handler";
import {tfidfModel} from "./src/ml/TfidfModel.ts";
import './src/i18n';
import {Colors} from "./src/styles/colors";

const Stack = createNativeStackNavigator();

function LoadingScreen() {
    const scaleAnim = useRef(new Animated.Value(0)).current;
    const rotateAnim = useRef(new Animated.Value(0)).current;
    const fadeAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        const scaleAnimation = Animated.loop(
            Animated.sequence([
                Animated.timing(scaleAnim, {
                    toValue: 1,
                    duration: 1000,
                    easing: Easing.inOut(Easing.quad),
                    useNativeDriver: true,
                }),
                Animated.timing(scaleAnim, {
                    toValue: 0,
                    duration: 1000,
                    easing: Easing.inOut(Easing.quad),
                    useNativeDriver: true,
                }),
            ])
        );

        const rotateAnimation = Animated.loop(
            Animated.timing(rotateAnim, {
                toValue: 1,
                duration: 2000,
                easing: Easing.linear,
                useNativeDriver: true,
            })
        );

        const fadeAnimation = Animated.loop(
            Animated.sequence([
                Animated.timing(fadeAnim, {
                    toValue: 1,
                    duration: 800,
                    easing: Easing.inOut(Easing.quad),
                    useNativeDriver: true,
                }),
                Animated.timing(fadeAnim, {
                    toValue: 0.3,
                    duration: 800,
                    easing: Easing.inOut(Easing.quad),
                    useNativeDriver: true,
                }),
            ])
        );

        scaleAnimation.start();
        rotateAnimation.start();
        fadeAnimation.start();

        return () => {
            scaleAnimation.stop();
            rotateAnimation.stop();
            fadeAnimation.stop();
        };
    }, []);

    const rotateInterpolate = rotateAnim.interpolate({
        inputRange: [0, 1],
        outputRange: ['0deg', '360deg'],
    });

    return (
        <View style={styles.loadingContainer}>
            <View style={styles.loadingContent}>
                <Animated.View
                    style={[
                        styles.spinnerContainer,
                        {
                            transform: [{ rotate: rotateInterpolate }],
                        },
                    ]}
                >
                    <Animated.View
                        style={[
                            styles.spinnerRing,
                            {
                                transform: [{ scale: scaleAnim }],
                                opacity: fadeAnim,
                            },
                        ]}
                    />
                </Animated.View>
                <Animated.Text
                    style={[
                        styles.loadingText,
                        { opacity: fadeAnim },
                    ]}
                >
                    💰
                </Animated.Text>
                <Text style={styles.appName}>AI Finance Tracker</Text>
                <Text style={styles.loadingSubtext}>Loading your financial data...</Text>
            </View>
        </View>
    );
}

function App() {
    const isDarkMode = useColorScheme() === 'dark';

    return (
        <GestureHandlerRootView style={styles.container}>
            <SafeAreaProvider>
                <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'}/>
                <NavigationContainer>
                    <AppContent/>
                </NavigationContainer>
            </SafeAreaProvider>
        </GestureHandlerRootView>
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
                // await seedTransactions();

                console.log('Database ready');

                await tfidfModel.loadModel();
                console.log('TF-IDF model loaded');
                
                setIsDbReady(true);
            } catch (error) {
                console.error('Initialization failed:', error);
                setIsDbReady(true); // Still show app even if ML fails
            }
        };

        setupDatabase().then(r => console.log('Done.'));
    }, []);

    if (!isDbReady) {
        return <LoadingScreen />;
    }

    return (
        <Stack.Navigator screenOptions={{
            headerShown: false,
            contentStyle: {paddingTop: insets.top}
        }}>
            <Stack.Screen name="Home" component={HomeScreen} />
            <Stack.Screen name="AddTransaction" component={AddTransactionScreen} />
            <Stack.Screen name="EditTransaction" component={EditTransactionScreen} />
            <Stack.Screen name="Transactions" component={TransactionsScreen} />
            <Stack.Screen name="Calendar" component={CalendarScreen} />
            <Stack.Screen name="Settings" component={SettingsScreen} />
        </Stack.Navigator>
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
    loadingContainer: {
        flex: 1,
        backgroundColor: Colors.background,
        justifyContent: 'center',
        alignItems: 'center',
    },
    loadingContent: {
        alignItems: 'center',
    },
    spinnerContainer: {
        width: 120,
        height: 120,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 20,
    },
    spinnerRing: {
        width: 80,
        height: 80,
        borderRadius: 40,
        borderWidth: 4,
        borderColor: Colors.primary,
        borderTopColor: 'transparent',
        borderRightColor: 'transparent',
    },
    loadingText: {
        fontSize: 48,
        marginBottom: 10,
    },
    appName: {
        fontSize: 24,
        fontWeight: '700',
        color: Colors.text,
        marginBottom: 8,
    },
    loadingSubtext: {
        fontSize: 14,
        color: Colors.textSecondary || '#969BA3',
    },
});

export default App;