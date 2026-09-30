import {StyleSheet, Text, TouchableOpacity, View} from "react-native";
import {useNavigation} from "@react-navigation/native";
import {useSafeAreaInsets} from "react-native-safe-area-context";
import React, {useState} from "react";
import FeatureNotImplementedModal from "../components/FeatureNotImplementedModal.tsx";

const styles = StyleSheet.create({
    bottomNavigation: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: '#FFFFFF',
        borderTopWidth: 1,
        borderTopColor: '#ECEEF1',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-around',
        paddingHorizontal: 10,
    },

    bottomItem: {
        width: 65,
        alignItems: 'center',
    },

    bottomIcon: {
        fontSize: 20,
        color: '#A0A5AC',
        marginBottom: 4,
    },

    bottomIconActive: {
        color: '#5D63E8',
    },

    bottomLabel: {
        fontSize: 10,
        color: '#A0A5AC',
    },

    bottomLabelActive: {
        color: '#5D63E8',
        fontWeight: '600',
    },

    addButton: {
        width: 52,
        height: 52,
        borderRadius: 18,
        backgroundColor: '#17191C',
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: -25,
        borderWidth: 5,
        borderColor: '#F7F8FA',
    },

    addButtonText: {
        color: '#FFFFFF',
        fontSize: 27,
        fontWeight: '300',
    },
});

type BottomNavItemProps = {
    icon: string;
    label: string;
    active?: boolean;
    onPress: () => void;
};

const BottomNavItem = ({
                           icon,
                           label,
                           active = false,
                           onPress,
                       }: BottomNavItemProps) => {
    return (
        <TouchableOpacity
            style={styles.bottomItem}
            onPress={onPress}
        >
            <Text
                style={[
                    styles.bottomIcon,
                    active && styles.bottomIconActive,
                ]}
            >
                {icon}
            </Text>

            <Text
                style={[
                    styles.bottomLabel,
                    active && styles.bottomLabelActive,
                ]}
            >
                {label}
            </Text>
        </TouchableOpacity>
    );
};

export default function AppNavigator() {
    const navigation = useNavigation();
    const insets = useSafeAreaInsets();
    const [modalVisible, setModalVisible] = useState(false);

    return (
        <View style={[styles.bottomNavigation, {paddingBottom: insets.bottom}]}>
            <BottomNavItem
                icon="⌂"
                label="Home"
                active
                onPress={(): void => {
                }}
            />

            <BottomNavItem
                icon="▥"
                label="Transactions"
                onPress={(): void => {
                    navigation.navigate('Transactions' as never);
                }}
            />

            <TouchableOpacity
                style={styles.addButton}
                onPress={(): void => {
                    navigation.navigate('AddTransaction' as never);
                }}
            >
                <Text style={styles.addButtonText}>+</Text>
            </TouchableOpacity>

            <BottomNavItem
                icon="◔"
                label="Analytics"
                onPress={(): void => {
                    setModalVisible(true);
                }}
            />

            <BottomNavItem
                icon="⚙"
                label="Settings"
                onPress={(): void => {
                    navigation.navigate('Settings' as never);
                }}
            />

            <FeatureNotImplementedModal
                visible={modalVisible}
                onClose={() => setModalVisible(false)}
            />
        </View>
    );
}