import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Platform, Alert } from 'react-native';
import { Check, Star, ShieldCheck, Zap, X } from 'lucide-react-native';
import { COLORS } from '@tinnitus-agent/shared';

export function PaywallScreen({ onClose }: { onClose: () => void }) {
    const [selectedTier, setSelectedTier] = useState<'monthly' | 'yearly'>('yearly');

    return (
        <View style={styles.container}>
            <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
                {/* Close Button / Header */}
                <View style={styles.header}>
                    <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
                        <X color={COLORS.textMuted} size={24} />
                    </TouchableOpacity>
                </View>

                {/* Hero Section */}
                <View style={styles.hero}>
                    <View style={styles.iconContainer}>
                        <Star color={COLORS.primaryLight} size={48} fill={COLORS.primaryLight} />
                    </View>
                    <Text style={styles.title}>Tinni Premium</Text>
                    <Text style={styles.subtitle}>Mở khoá toàn bộ tiềm năng AI và các bài tập trị liệu chuyên sâu để kiểm soát tiếng ù tai tốt nhất.</Text>
                </View>

                {/* Features List */}
                <View style={styles.featuresList}>
                    <FeatureItem text="Nhắn tin với chuyên gia AI không giới hạn" icon={<Zap color={COLORS.primary} size={20} />} />
                    <FeatureItem text="Tạo âm thanh trị liệu (Notched Music)" icon={<Check color={COLORS.primary} size={20} />} />
                    <FeatureItem text="Phân tích Thính lực đồ đa chiều" icon={<Check color={COLORS.primary} size={20} />} />
                    <FeatureItem text="Hỗ trợ cá nhân hoá 24/7" icon={<ShieldCheck color={COLORS.primary} size={20} />} />
                </View>

                {/* Pricing Tiers */}
                <View style={styles.pricingContainer}>
                    <TouchableOpacity
                        style={[styles.tierCard, selectedTier === 'monthly' && styles.tierCardActive]}
                        onPress={() => setSelectedTier('monthly')}
                    >
                        <Text style={styles.tierName}>Tháng</Text>
                        <Text style={styles.tierPrice}>99.000đ</Text>
                        <Text style={styles.tierSub}>/tháng</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.tierCard, selectedTier === 'yearly' && styles.tierCardActive]}
                        onPress={() => setSelectedTier('yearly')}
                    >
                        <View style={styles.bestValueBadge}>
                            <Text style={styles.bestValueText}>TIẾT KIỆM 50%</Text>
                        </View>
                        <Text style={styles.tierName}>Năm</Text>
                        <Text style={styles.tierPrice}>599.000đ</Text>
                        <Text style={styles.tierSub}>/năm (chỉ 49K/tháng)</Text>
                    </TouchableOpacity>
                </View>

            </ScrollView>

            {/* Footer fixed action */}
            <View style={styles.footer}>
                <Text style={styles.policyText}>Huỷ bất cứ lúc nào. Xem Điều khoản và Quyền riêng tư.</Text>
                <TouchableOpacity
                    style={styles.primaryBtn}
                    onPress={() => Alert.alert(
                        'Sắp ra mắt! 🚀',
                        'Tính năng Premium đang được phát triển. Tinni sẽ thông báo cho bạn khi sẵn sàng nhé!',
                        [{ text: 'OK', style: 'default' }]
                    )}
                >
                    <Text style={styles.primaryBtnText}>
                        Đăng ký ngay {selectedTier === 'yearly' ? 'Gói Năm' : 'Gói Tháng'}
                    </Text>
                </TouchableOpacity>
            </View>
        </View>
    );
}

function FeatureItem({ text, icon }: { text: string; icon: React.ReactNode }) {
    return (
        <View style={styles.featureItem}>
            <View style={styles.featureIconWrap}>{icon}</View>
            <Text style={styles.featureText}>{text}</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    scrollContent: {
        paddingHorizontal: 24,
        paddingBottom: 40,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
        paddingTop: Platform.OS === 'ios' ? 60 : 24,
    },
    closeBtn: {
        padding: 8,
        backgroundColor: COLORS.surface,
        borderRadius: 20,
    },
    hero: {
        alignItems: 'center',
        marginTop: 20,
        marginBottom: 32,
    },
    iconContainer: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: 'rgba(0, 188, 212, 0.15)',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 20,
    },
    title: {
        fontSize: 32,
        fontWeight: '800',
        color: COLORS.text,
        marginBottom: 12,
        textAlign: 'center',
    },
    subtitle: {
        fontSize: 16,
        color: COLORS.textMuted,
        textAlign: 'center',
        lineHeight: 24,
        paddingHorizontal: 16,
    },
    featuresList: {
        gap: 16,
        marginBottom: 40,
    },
    featureItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        backgroundColor: COLORS.surface,
        padding: 16,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: COLORS.border,
    },
    featureIconWrap: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: 'rgba(0, 188, 212, 0.1)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    featureText: {
        flex: 1,
        fontSize: 15,
        color: COLORS.text,
        fontWeight: '500',
    },
    pricingContainer: {
        gap: 16,
        marginBottom: 40,
    },
    tierCard: {
        backgroundColor: COLORS.surface,
        borderWidth: 2,
        borderColor: COLORS.border,
        borderRadius: 20,
        padding: 24,
        alignItems: 'center',
        position: 'relative',
    },
    tierCardActive: {
        borderColor: COLORS.primary,
        backgroundColor: 'rgba(0, 188, 212, 0.05)',
    },
    bestValueBadge: {
        position: 'absolute',
        top: -12,
        backgroundColor: COLORS.warning,
        paddingHorizontal: 12,
        paddingVertical: 4,
        borderRadius: 12,
    },
    bestValueText: {
        color: '#fff',
        fontSize: 12,
        fontWeight: '800',
    },
    tierName: {
        fontSize: 18,
        color: COLORS.text,
        fontWeight: '700',
        marginBottom: 8,
    },
    tierPrice: {
        fontSize: 32,
        color: COLORS.text,
        fontWeight: '800',
        marginBottom: 4,
    },
    tierSub: {
        fontSize: 14,
        color: COLORS.textMuted,
    },
    footer: {
        padding: 24,
        paddingBottom: Platform.OS === 'ios' ? 40 : 24,
        backgroundColor: COLORS.surface,
        borderTopWidth: 1,
        borderTopColor: COLORS.border,
    },
    policyText: {
        fontSize: 12,
        color: COLORS.textMuted,
        textAlign: 'center',
        marginBottom: 16,
    },
    primaryBtn: {
        backgroundColor: COLORS.primary,
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 18,
        borderRadius: 16,
    },
    primaryBtnText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: '800',
    }
});
