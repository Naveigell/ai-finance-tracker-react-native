import {StatusBar, StyleSheet, Text, useColorScheme, View} from 'react-native';
import {SafeAreaProvider, useSafeAreaInsets} from 'react-native-safe-area-context';
import {NavigationContainer} from '@react-navigation/native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';

import HomeScreen from './src/screens/HomeScreen';
import AddTransactionScreen from './src/screens/AddTransactionScreen';
import {useEffect, useState} from "react";
import {initializeDatabase} from "./src/database/migrations.ts";
import {seedCategories, seedTransactions} from "./src/database/seed.ts";
import {linearSVCModel} from "./src/ml/LinearSVCModel";
import EditTransactionScreen from "./src/screens/EditTransactionScreen.tsx";
import TransactionsScreen from "./src/screens/TransactionsScreen.tsx";
import SettingsScreen from "./src/screens/SettingsScreen.tsx";
import {GestureHandlerRootView} from "react-native-gesture-handler";

const Stack = createNativeStackNavigator();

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
                
                // Load ML model
                // await linearSVCModel.loadModel();
                // console.log('ML model loaded');
                
                setIsDbReady(true);
            } catch (error) {
                console.error('Initialization failed:', error);
                setIsDbReady(true); // Still show app even if ML fails
            }
        };

        setupDatabase().then(r => console.log('Done.'));
    }, []);

    if (!isDbReady) {
        return (
            <View style={[styles.container, styles.centered]}>
                <Text>Loading...</Text>
            </View>
        );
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
});

export default App;