import React from 'react';
import {Modal, StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import {Colors} from '../styles/colors';

interface FeatureNotImplementedModalProps {
    visible: boolean;
    onClose: () => void;
}

const styles = StyleSheet.create({
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.45)',
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 25,
    },
    modalContainer: {
        width: '100%',
        backgroundColor: Colors.surface,
        borderRadius: 22,
        padding: 24,
        alignItems: 'center',
    },
    modalIcon: {
        width: 56,
        height: 56,
        borderRadius: 18,
        backgroundColor: '#FFF3CD',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 16,
    },
    modalIconText: {
        fontSize: 24,
    },
    modalTitle: {
        fontSize: 19,
        fontWeight: '700',
        color: '#17191C',
        textAlign: 'center',
    },
    modalDescription: {
        fontSize: 13,
        lineHeight: 19,
        color: '#969BA3',
        textAlign: 'center',
        marginTop: 8,
    },
    modalButton: {
        width: '100%',
        height: 46,
        borderRadius: 13,
        backgroundColor: Colors.primary,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 20,
    },
    modalButtonText: {
        color: '#FFFFFF',
        fontSize: 13,
        fontWeight: '700',
    },
});

export default function FeatureNotImplementedModal({
    visible,
    onClose,
}: FeatureNotImplementedModalProps) {
    return (
        <Modal
            visible={visible}
            transparent
            animationType="fade"
            onRequestClose={onClose}
        >
            <View style={styles.modalOverlay}>
                <View style={styles.modalContainer}>
                    <View style={styles.modalIcon}>
                        <Text style={styles.modalIconText}>🚧</Text>
                    </View>

                    <Text style={styles.modalTitle}>
                        Feature Not Implemented
                    </Text>

                    <Text style={styles.modalDescription}>
                        This feature is currently under development
                        and will be available soon.
                    </Text>

                    <TouchableOpacity
                        style={styles.modalButton}
                        onPress={onClose}
                    >
                        <Text style={styles.modalButtonText}>
                            Got it
                        </Text>
                    </TouchableOpacity>
                </View>
            </View>
        </Modal>
    );
}
