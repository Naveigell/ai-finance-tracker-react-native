import React, {useState, useEffect} from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    TextInput,
    Modal,
    ScrollView,
} from 'react-native';
import {Colors} from '../styles/colors';
import {spendingLimitRepository, SpendingLimit} from '../database/repository/spendingLimitRepository';
import {useTranslation} from 'react-i18next';

interface LimitSettingsProps {
    visible: boolean;
    onClose: () => void;
    onSave: () => void;
}

const LimitSettings: React.FC<LimitSettingsProps> = ({visible, onClose, onSave}) => {
    const {t} = useTranslation();
    const [dailyLimit, setDailyLimit] = useState('');
    const [monthlyLimit, setMonthlyLimit] = useState('');
    const [dailyLimitEnabled, setDailyLimitEnabled] = useState(false);
    const [monthlyLimitEnabled, setMonthlyLimitEnabled] = useState(false);

    useEffect(() => {
        if (visible) {
            loadLimits();
        }
    }, [visible]);

    const loadLimits = async () => {
        const limit = await spendingLimitRepository.getSpendingLimit();
        setDailyLimit(limit.daily_limit ? limit.daily_limit.toString() : '');
        setMonthlyLimit(limit.monthly_limit ? limit.monthly_limit.toString() : '');
        setDailyLimitEnabled(limit.daily_limit_enabled);
        setMonthlyLimitEnabled(limit.monthly_limit_enabled);
    };

    const handleSave = async () => {
        const limit: SpendingLimit = {
            daily_limit: dailyLimitEnabled ? parseFloat(dailyLimit) || null : null,
            monthly_limit: monthlyLimitEnabled ? parseFloat(monthlyLimit) || null : null,
            daily_limit_enabled: dailyLimitEnabled,
            monthly_limit_enabled: monthlyLimitEnabled,
        };

        await spendingLimitRepository.upsertSpendingLimit(limit);
        onSave();
        onClose();
    };

    const formatCurrency = (value: string) => {
        if (!value) return '';
        const num = parseFloat(value.replace(/[^0-9]/g, ''));
        return num.toLocaleString('id-ID');
    };

    return (
        <Modal
            visible={visible}
            animationType="slide"
            transparent
            onRequestClose={onClose}
        >
            <View style={styles.overlay}>
                <View style={styles.container}>
                    <View style={styles.header}>
                        <Text style={styles.title}>{t('limitSettings')}</Text>
                        <TouchableOpacity onPress={onClose}>
                            <Text style={styles.closeText}>{t('close')}</Text>
                        </TouchableOpacity>
                    </View>

                    <ScrollView style={styles.content}>
                        {/* Daily Limit */}
                        <View style={styles.limitSection}>
                            <View style={styles.limitHeader}>
                                <Text style={styles.limitLabel}>{t('dailyLimit')}</Text>
                                <TouchableOpacity
                                    style={[
                                        styles.toggle,
                                        dailyLimitEnabled && styles.toggleEnabled,
                                    ]}
                                    onPress={() => setDailyLimitEnabled(!dailyLimitEnabled)}
                                >
                                    <View
                                        style={[
                                            styles.toggleCircle,
                                            dailyLimitEnabled && styles.toggleCircleEnabled,
                                        ]}
                                    />
                                </TouchableOpacity>
                            </View>
                            <View style={styles.inputContainer}>
                                <Text style={styles.inputPrefix}>Rp</Text>
                                <TextInput
                                    style={[
                                        styles.input,
                                        !dailyLimitEnabled && styles.inputDisabled,
                                    ]}
                                    placeholder="0"
                                    value={dailyLimit}
                                    onChangeText={(text) => {
                                        const num = text.replace(/[^0-9]/g, '');
                                        setDailyLimit(num);
                                    }}
                                    keyboardType="numeric"
                                    editable={dailyLimitEnabled}
                                />
                            </View>
                        </View>

                        {/* Monthly Limit */}
                        <View style={styles.limitSection}>
                            <View style={styles.limitHeader}>
                                <Text style={styles.limitLabel}>{t('monthlyLimit')}</Text>
                                <TouchableOpacity
                                    style={[
                                        styles.toggle,
                                        monthlyLimitEnabled && styles.toggleEnabled,
                                    ]}
                                    onPress={() => setMonthlyLimitEnabled(!monthlyLimitEnabled)}
                                >
                                    <View
                                        style={[
                                            styles.toggleCircle,
                                            monthlyLimitEnabled && styles.toggleCircleEnabled,
                                        ]}
                                    />
                                </TouchableOpacity>
                            </View>
                            <View style={styles.inputContainer}>
                                <Text style={styles.inputPrefix}>Rp</Text>
                                <TextInput
                                    style={[
                                        styles.input,
                                        !monthlyLimitEnabled && styles.inputDisabled,
                                    ]}
                                    placeholder="0"
                                    value={monthlyLimit}
                                    onChangeText={(text) => {
                                        const num = text.replace(/[^0-9]/g, '');
                                        setMonthlyLimit(num);
                                    }}
                                    keyboardType="numeric"
                                    editable={monthlyLimitEnabled}
                                />
                            </View>
                        </View>
                    </ScrollView>

                    <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
                        <Text style={styles.saveButtonText}>{t('saveChanges')}</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        justifyContent: 'flex-end',
    },
    container: {
        backgroundColor: '#FFFFFF',
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        maxHeight: '80%',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 20,
        borderBottomWidth: 1,
        borderBottomColor: '#F0F1F3',
    },
    title: {
        fontSize: 18,
        fontWeight: '700',
        color: '#17191C',
    },
    closeText: {
        fontSize: 16,
        color: Colors.primary,
        fontWeight: '600',
    },
    content: {
        padding: 20,
    },
    limitSection: {
        marginBottom: 24,
    },
    limitHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },
    limitLabel: {
        fontSize: 15,
        fontWeight: '600',
        color: '#17191C',
    },
    toggle: {
        width: 48,
        height: 28,
        borderRadius: 14,
        backgroundColor: '#E0E0E0',
        padding: 2,
    },
    toggleEnabled: {
        backgroundColor: Colors.primary,
    },
    toggleCircle: {
        width: 24,
        height: 24,
        borderRadius: 12,
        backgroundColor: '#FFFFFF',
        shadowColor: '#000',
        shadowOffset: {width: 0, height: 2},
        shadowOpacity: 0.1,
        shadowRadius: 2,
        elevation: 2,
    },
    toggleCircleEnabled: {
        marginLeft: 'auto',
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#E0E0E0',
        borderRadius: 12,
        paddingHorizontal: 16,
        paddingVertical: 14,
    },
    input: {
        flex: 1,
        fontSize: 16,
        color: '#17191C',
        marginLeft: 8,
    },
    inputDisabled: {
        backgroundColor: '#F5F5F5',
        color: '#999999',
    },
    inputPrefix: {
        fontSize: 16,
        color: '#969BA3',
        fontWeight: '500',
    },
    saveButton: {
        backgroundColor: Colors.primary,
        margin: 20,
        paddingVertical: 16,
        borderRadius: 12,
        alignItems: 'center',
    },
    saveButtonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '600',
    },
});

export default LimitSettings;
