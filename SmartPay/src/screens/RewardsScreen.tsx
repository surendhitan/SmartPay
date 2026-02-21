import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ScrollView,
    Dimensions,
    Alert,
    Animated,
    ImageBackground,
    Platform,
    Share,
    Modal,
    Linking,
    ViewStyle
} from 'react-native';
import { ChevronLeft, Gift, Award, PartyPopper, Zap, Crown, Sparkles, Trophy, X, Copy, Share2, MessageCircle } from 'lucide-react-native';
import { FontAwesome } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../context/ThemeContext';
import { StatusBar } from 'expo-status-bar';

interface RewardsScreenProps {
    navigation: any;
    route: any;
}

const { width } = Dimensions.get('window');
const CARD_WIDTH = (width - 48) / 2;

// Platform specific share links
const SHARE_LINKS = {
    whatsapp: 'whatsapp://send?text=',
    instagram: 'instagram://app',
    facebook: 'fb://facewebmodal/f?href=',
    twitter: 'https://twitter.com/intent/tweet?text=',
    email: 'mailto:?subject=Join SmartPay&body=',
    sms: 'sms:?body='
};

export default function RewardsScreen({ navigation, route }: RewardsScreenProps) {
    const { colors, isDark } = useTheme();
    const totalRewards = route.params?.user?.totalRewards || route.params?.totalRewards || 1250;

    // Referral State
    const [showInviteModal, setShowInviteModal] = useState(false);
    const [referralCode] = useState('SMARTPAY2025'); // In real app, fetch from user profile
    const appLink = 'https://smartpay.tecxy.in/app';

    // Animation specific state
    const [fadeAnim] = useState(new Animated.Value(0));
    const [scaleAnim] = useState(new Animated.Value(0.9));

    const [rewards, setRewards] = useState([
        { id: 1, title: 'Cashback', amount: '₹50', unlocked: false, color: ['#FF9A9E', '#FECFEF'], icon: Zap },
        { id: 2, title: 'Discount', amount: '20% OFF', unlocked: false, color: ['#a18cd1', '#fbc2eb'], icon: Gift },
        { id: 3, title: 'Cashback', amount: '₹100', unlocked: false, color: ['#84fab0', '#8fd3f4'], icon: Crown },
        { id: 4, title: 'Better Luck', amount: 'Next Time', unlocked: false, color: ['#e0c3fc', '#8ec5fc'], icon: Sparkles },
        { id: 5, title: 'Goldback', amount: '0.5g', unlocked: false, color: ['#f6d365', '#fda085'], icon: Trophy },
        { id: 6, title: 'Mystery', amount: '???', unlocked: false, color: ['#4facfe', '#00f2fe'], icon: Gift },
    ]);

    useEffect(() => {
        Animated.parallel([
            Animated.timing(fadeAnim, {
                toValue: 1,
                duration: 800,
                useNativeDriver: true,
            }),
            Animated.spring(scaleAnim, {
                toValue: 1,
                friction: 8,
                tension: 40,
                useNativeDriver: true,
            }),
        ]).start();
    }, []);

    const handleScratch = (id: number) => {
        const reward = rewards.find(r => r.id === id);
        if (reward?.unlocked) return; // Already scratched

        // Unlock the reward
        const updatedRewards = rewards.map(r =>
            r.id === id ? { ...r, unlocked: true } : r
        );
        setRewards(updatedRewards);

        // Show celebration
        if (reward?.amount !== 'Next Time') {
            Alert.alert(
                '🎉 Congratulations!',
                `You won ${reward?.amount}!`,
                [{ text: 'Woohoo!', style: 'default' }]
            );
        }
    };

    const handleCopyCode = async () => {
        await Clipboard.setStringAsync(referralCode);
        Alert.alert('Copied!', 'Referral code copied to clipboard');
    };

    const handleShare = async (platform?: string) => {
        const message = `Join SmartPay! Use my code ${referralCode} to get ₹100 cashback on your first transaction. Download now: ${appLink}`;

        try {
            if (!platform) {
                // System default share
                await Share.share({
                    message: message,
                    title: 'Invite to SmartPay',
                    url: appLink, // iOS only
                });
                return;
            }

            let url = '';

            switch (platform) {
                case 'whatsapp':
                    url = `${SHARE_LINKS.whatsapp}${encodeURIComponent(message)}`;
                    break;
                case 'instagram':
                    url = SHARE_LINKS.instagram; // Usually just opens the app
                    break;
                case 'facebook':
                    url = `${SHARE_LINKS.facebook}${encodeURIComponent(appLink)}`;
                    break;
                case 'twitter':
                    url = `${SHARE_LINKS.twitter}${encodeURIComponent(message)}`;
                    break;
                case 'email':
                    url = `${SHARE_LINKS.email}${encodeURIComponent(message)}`;
                    break;
                case 'sms':
                    url = `${SHARE_LINKS.sms}${encodeURIComponent(message)}`;
                    break;
                default:
                    await Share.share({ message });
                    return;
            }

            // Check if app is installed (optional but good practice)
            const supported = await Linking.canOpenURL(url);

            if (supported) {
                await Linking.openURL(url);
            } else {
                // Fallback to general share if app not installed
                if (platform === 'instagram' || platform === 'facebook') {
                    Alert.alert('App not found', `Could not open ${platform}. Sharing via other options instead.`);
                    await Share.share({ message });
                } else {
                    await Share.share({ message });
                }
            }
        } catch (error) {
            console.error('Sharing Error:', error);
            // Fallback
            await Share.share({ message });
        }
    };

    const RewardCard = ({ item, index }: { item: any, index: number }) => {
        const cardScale = new Animated.Value(1);

        const onPressIn = () => {
            Animated.spring(cardScale, {
                toValue: 0.95,
                useNativeDriver: true,
            }).start();
        };

        const onPressOut = () => {
            Animated.spring(cardScale, {
                toValue: 1,
                useNativeDriver: true,
            }).start();
        };

        return (
            <Animated.View style={{ transform: [{ scale: cardScale }] }}>
                <TouchableOpacity
                    style={[styles.cardContainer]}
                    onPress={() => handleScratch(item.id)}
                    onPressIn={onPressIn}
                    onPressOut={onPressOut}
                    activeOpacity={1}
                >
                    {item.unlocked ? (
                        <LinearGradient
                            colors={item.color}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 1 }}
                            style={styles.cardGradient}
                        >
                            <View style={styles.cardContent}>
                                <item.icon size={32} color="#fff" style={styles.cardIcon} />
                                <Text style={styles.rewardAmount}>{item.amount}</Text>
                                <Text style={styles.rewardTitle}>{item.title}</Text>
                            </View>
                            <View style={styles.shimmer} />
                        </LinearGradient>
                    ) : (
                        <View style={[styles.scratchSurface, { backgroundColor: isDark ? '#2A2A2A' : '#F0F0F0', borderColor: isDark ? '#333' : '#E0E0E0' }]}>
                            <View style={styles.patternOverlay} />
                            <Gift size={32} color={colors.primary} style={{ marginBottom: 8 }} />
                            <Text style={[styles.scratchText, { color: colors.textSecondary }]}>Tap to Reveal</Text>
                        </View>
                    )}
                </TouchableOpacity>
            </Animated.View>
        );
    };

    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            <StatusBar style="light" />

            {/* Unique Header Design */}
            <LinearGradient
                colors={['#6C63FF', '#4834D4']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.headerBackground}
            >
                <View style={styles.headerContent}>
                    <TouchableOpacity
                        onPress={() => navigation.goBack()}
                        style={styles.backButton}
                        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                    >
                        <ChevronLeft size={24} color="#fff" />
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>Rewards Zone</Text>
                    <TouchableOpacity style={styles.infoButton}>
                        <Award size={24} color="#fff" />
                    </TouchableOpacity>
                </View>

                <Animated.View style={[styles.totalRewardCard, { opacity: fadeAnim, transform: [{ scale: scaleAnim }] }]}>
                    <View style={styles.trophyContainer}>
                        <Trophy size={40} color="#FFD700" fill="#FFD700" />
                    </View>
                    <View style={styles.rewardTextContainer}>
                        <Text style={styles.totalLabel}>Total Lifetime Rewards</Text>
                        <Text style={styles.totalAmount}>₹{totalRewards.toLocaleString('en-IN')}</Text>
                    </View>
                    <Sparkles size={24} color="#FFF" style={styles.sparkleIcon} />
                </Animated.View>
            </LinearGradient>

            <ScrollView
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
                overScrollMode="never"
            >
                <View style={styles.sectionHeader}>
                    <Text style={[styles.sectionTitle, { color: colors.text }]}>Your Scratch Cards</Text>
                    <View style={[styles.badge, { backgroundColor: colors.primary + '20' }]}>
                        <Text style={[styles.badgeText, { color: colors.primary }]}>{rewards.filter(r => !r.unlocked).length} New</Text>
                    </View>
                </View>

                <View style={styles.grid}>
                    {rewards.map((item, index) => (
                        <RewardCard key={item.id} item={item} index={index} />
                    ))}
                </View>

                {/* Promotional Banner */}
                <LinearGradient
                    colors={['#FF9966', '#FF5E62']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.promoBanner}
                >
                    <View style={styles.promoContent}>
                        <View>
                            <Text style={styles.promoTitle}>Invite Friends</Text>
                            <Text style={styles.promoDesc}>Get up to ₹100 for every referral</Text>
                        </View>
                        <TouchableOpacity
                            style={styles.promoButton}
                            onPress={() => setShowInviteModal(true)}
                        >
                            <Text style={styles.promoButtonText}>Invite</Text>
                        </TouchableOpacity>
                    </View>
                </LinearGradient>

                <View style={{ height: 40 }} />
            </ScrollView>

            {/* Invite Modal */}
            <Modal
                visible={showInviteModal}
                transparent={true}
                animationType="slide"
                onRequestClose={() => setShowInviteModal(false)}
            >
                <TouchableOpacity
                    style={styles.modalOverlay}
                    activeOpacity={1}
                    onPress={() => setShowInviteModal(false)}
                >
                    <TouchableOpacity
                        activeOpacity={1}
                        style={[styles.modalContent, isDark && styles.bgDark]}
                    >
                        <View style={styles.modalHeader}>
                            <Text style={[styles.modalTitle, isDark && styles.textLight]}>Invite Friends</Text>
                            <TouchableOpacity onPress={() => setShowInviteModal(false)} style={styles.closeButton}>
                                <X size={24} color={isDark ? '#fff' : '#333'} />
                            </TouchableOpacity>
                        </View>

                        {/* Referral Code */}
                        <View style={[styles.referralContainer, isDark && { backgroundColor: '#333', borderColor: '#444' }]}>
                            <View style={styles.referralCodeContainer}>
                                <Text style={[styles.referralLabel, isDark && { color: '#aaa' }]}>Your Referral Code</Text>
                                <Text style={[styles.referralCode, isDark && { color: '#fff' }]}>{referralCode}</Text>
                            </View>
                            <TouchableOpacity style={styles.copyButton} onPress={handleCopyCode}>
                                <Text style={styles.copyButtonText}>COPY</Text>
                            </TouchableOpacity>
                        </View>

                        {/* Share Options Grid */}
                        <View style={styles.shareGrid}>
                            <TouchableOpacity style={styles.shareItem} onPress={() => handleShare('whatsapp')}>
                                <View style={[styles.shareIconContainer, { backgroundColor: '#25D366' }]}>
                                    <FontAwesome name="whatsapp" size={32} color="#fff" />
                                </View>
                                <Text style={[styles.shareLabel, isDark && { color: '#ddd' }]}>WhatsApp</Text>
                            </TouchableOpacity>

                            <TouchableOpacity style={styles.shareItem} onPress={() => handleShare('instagram')}>
                                <View style={[styles.shareIconContainer, { backgroundColor: '#E1306C' }]}>
                                    <FontAwesome name="instagram" size={32} color="#fff" />
                                </View>
                                <Text style={[styles.shareLabel, isDark && { color: '#ddd' }]}>Instagram</Text>
                            </TouchableOpacity>

                            <TouchableOpacity style={styles.shareItem} onPress={() => handleShare('facebook')}>
                                <View style={[styles.shareIconContainer, { backgroundColor: '#1877F2' }]}>
                                    <FontAwesome name="facebook" size={32} color="#fff" />
                                </View>
                                <Text style={[styles.shareLabel, isDark && { color: '#ddd' }]}>Facebook</Text>
                            </TouchableOpacity>

                            <TouchableOpacity style={styles.shareItem} onPress={() => handleShare('twitter')}>
                                <View style={[styles.shareIconContainer, { backgroundColor: '#1DA1F2' }]}>
                                    <FontAwesome name="twitter" size={32} color="#fff" />
                                </View>
                                <Text style={[styles.shareLabel, isDark && { color: '#ddd' }]}>Twitter</Text>
                            </TouchableOpacity>

                            <TouchableOpacity style={styles.shareItem} onPress={() => handleShare('sms')}>
                                <View style={[styles.shareIconContainer, { backgroundColor: '#FFD700' }]}>
                                    <TopIcon name="comment" size={28} color="#fff" type="fa" />
                                </View>
                                <Text style={[styles.shareLabel, isDark && { color: '#ddd' }]}>Message</Text>
                            </TouchableOpacity>

                            <TouchableOpacity style={styles.shareItem} onPress={() => handleShare()}>
                                <View style={[styles.shareIconContainer, { backgroundColor: '#6C63FF' }]}>
                                    <Share2 size={28} color="#fff" />
                                </View>
                                <Text style={[styles.shareLabel, isDark && { color: '#ddd' }]}>More</Text>
                            </TouchableOpacity>
                        </View>

                    </TouchableOpacity>
                </TouchableOpacity>
            </Modal>
        </View>
    );
}

// Helper component for Icon mix if needed, or just use FontAwesome directly in render
const TopIcon = ({ name, size, color, type }: any) => {
    if (type === 'fa') return <FontAwesome name={name} size={size} color={color} />;
    return <Share2 size={size} color={color} />;
}


const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    headerBackground: {
        paddingTop: Platform.OS === 'ios' ? 60 : 50,
        paddingBottom: 30,
        paddingHorizontal: 20,
        borderBottomLeftRadius: 30,
        borderBottomRightRadius: 30,
        marginBottom: 10,
    },
    headerContent: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 25,
    },
    backButton: {
        padding: 8,
        backgroundColor: 'rgba(255,255,255,0.2)',
        borderRadius: 12,
    },
    infoButton: {
        padding: 8,
        backgroundColor: 'rgba(255,255,255,0.2)',
        borderRadius: 12,
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#fff',
        letterSpacing: 0.5,
    },
    totalRewardCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(255,255,255,0.15)',
        borderRadius: 20,
        padding: 20,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.3)',
    },
    trophyContainer: {
        width: 60,
        height: 60,
        borderRadius: 30,
        backgroundColor: 'rgba(255,255,255,0.2)',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 16,
    },
    rewardTextContainer: {
        flex: 1,
    },
    totalLabel: {
        color: 'rgba(255,255,255,0.9)',
        fontSize: 14,
        fontWeight: '500',
        marginBottom: 4,
    },
    totalAmount: {
        color: '#fff',
        fontSize: 32,
        fontWeight: '800',
        textShadowColor: 'rgba(0,0,0,0.1)',
        textShadowOffset: { width: 0, height: 2 },
        textShadowRadius: 4,
    },
    sparkleIcon: {
        position: 'absolute',
        top: 10,
        right: 10,
        opacity: 0.6,
    },
    scrollContent: {
        padding: 20,
        paddingTop: 10,
    },
    sectionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 20,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '700',
        marginRight: 10,
    },
    badge: {
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 12,
    },
    badgeText: {
        fontSize: 12,
        fontWeight: 'bold',
    },
    grid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        marginBottom: 25,
    },
    cardContainer: {
        width: CARD_WIDTH,
        height: CARD_WIDTH * 1.1, // Slightly taller aspect ratio
        marginBottom: 16,
        borderRadius: 20,
        overflow: 'hidden',
        elevation: 4,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
    },
    cardGradient: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 15,
    },
    scratchSurface: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderRadius: 20,
    },
    patternOverlay: {
        // Placeholder for pattern logic if needed
        ...StyleSheet.absoluteFillObject,
        opacity: 0.05,
        backgroundColor: '#000',
    },
    cardContent: {
        alignItems: 'center',
    },
    cardIcon: {
        marginBottom: 12,
        opacity: 0.9,
    },
    rewardAmount: {
        color: '#fff',
        fontSize: 22,
        fontWeight: 'bold',
        marginBottom: 4,
        textAlign: 'center',
    },
    rewardTitle: {
        color: 'rgba(255,255,255,0.9)',
        fontSize: 13,
        fontWeight: '600',
        textAlign: 'center',
    },
    scratchText: {
        fontSize: 14,
        fontWeight: '600',
        marginTop: 8,
    },
    shimmer: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: 2,
        backgroundColor: 'rgba(255,255,255,0.5)',
    },
    promoBanner: {
        borderRadius: 20,
        padding: 20,
        marginTop: 10,
        elevation: 5,
        shadowColor: '#FF5E62',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
    },
    promoContent: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    promoTitle: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 4,
    },
    promoDesc: {
        color: 'rgba(255,255,255,0.9)',
        fontSize: 13,
    },
    promoButton: {
        backgroundColor: '#fff',
        paddingHorizontal: 20,
        paddingVertical: 10,
        borderRadius: 25,
    },
    promoButtonText: {
        color: '#FF5E62',
        fontWeight: 'bold',
        fontSize: 14,
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'flex-end',
    },
    modalContent: {
        backgroundColor: '#fff',
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        padding: 24,
        paddingBottom: Platform.OS === 'ios' ? 40 : 24,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -2 },
        shadowOpacity: 0.1,
        shadowRadius: 10,
        elevation: 20,
    },
    bgDark: {
        backgroundColor: '#1A1A1A',
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 24,
    },
    modalTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#333',
    },
    textLight: {
        color: '#fff',
    },
    closeButton: {
        padding: 4,
    },
    referralContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F5F5F5',
        borderRadius: 12,
        padding: 16,
        marginBottom: 24,
        borderWidth: 1,
        borderColor: '#E0E0E0',
        borderStyle: 'dashed',
    },
    referralCodeContainer: {
        flex: 1,
    },
    referralLabel: {
        fontSize: 12,
        color: '#666',
        marginBottom: 4,
        fontWeight: '600',
        textTransform: 'uppercase',
    },
    referralCode: {
        fontSize: 22,
        fontWeight: 'bold',
        color: '#333',
        letterSpacing: 1,
    },
    copyButton: {
        backgroundColor: '#E8E8FF',
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderRadius: 8,
    },
    copyButtonText: {
        color: '#6C63FF',
        fontWeight: 'bold',
        fontSize: 14,
    },
    shareGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        marginBottom: 16,
    },
    shareItem: {
        width: '23%', // 4 items per row approximately
        alignItems: 'center',
        marginBottom: 16,
    },
    shareIconContainer: {
        width: 56,
        height: 56,
        borderRadius: 28,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 8,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    shareLabel: {
        fontSize: 12,
        color: '#666',
        fontWeight: '500',
        textAlign: 'center',
    },
});
