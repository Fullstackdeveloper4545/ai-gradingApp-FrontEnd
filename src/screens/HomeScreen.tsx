import React from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { gradeCardApi, type GradeCard } from '../services/gradeCardApi';
import { userApi, type UserProfile } from '../services/userApi';

type HomeScreenProps = {
  name: string;
  token: string;
  role: 'user' | 'admin';
  themeMode: 'light' | 'dark';
  onThemeChange: (nextTheme: 'light' | 'dark') => void;
  onLogout: () => void;
};

type AppTab = 'home' | 'market' | 'scan' | 'sell' | 'profile';

type QuickShortcut = {
  icon: string;
  label: string;
  bg: string;
};

type ProductCard = {
  name: string;
  price: string;
  grade: string;
  image: string;
};

type TrendingCard = ProductCard & {
  series: string;
};

type MarketCard = {
  name: string;
  set: string;
  rarity: string;
  price: string;
  grade: string;
  condition: string;
  image: string;
};

type ViewState =
  | { kind: 'tab'; tab: AppTab }
  | { kind: 'marketDetail'; card: MarketCard };

type AdminTab = 'dashboard' | 'listings' | 'grades' | 'orders' | 'users' | 'settings' | 'changePassword';

const SHORTCUTS: QuickShortcut[] = [
  { icon: 'BUY', label: 'Buy', bg: '#DDEFFC' },
  { icon: 'SEL', label: 'Sell', bg: '#DFF3E7' },
  { icon: 'SCN', label: 'Scan', bg: '#F4EDDD' },
  { icon: 'GRD', label: 'Grade', bg: '#F8EEDC' },
  { icon: 'ORD', label: 'Orders', bg: '#E0F0FB' },
];

const FEATURED_CARDS: ProductCard[] = [
  {
    name: 'Charizard VMAX',
    price: '250',
    grade: '10',
    image:
      'https://images.unsplash.com/photo-1613771404721-1f92d799e49f?auto=format&fit=crop&w=700&q=80',
  },
  {
    name: 'Pikachu VMAX',
    price: '180',
    grade: '9',
    image:
      'https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=700&q=80',
  },
  {
    name: 'Mewtwo',
    price: '95',
    grade: '8',
    image:
      'https://images.unsplash.com/photo-1608889175115-e5b58c09759c?auto=format&fit=crop&w=700&q=80',
  },
];

const TRENDING_CARDS: TrendingCard[] = [
  {
    name: 'Charizard VMAX',
    series: 'Shining Fates - Secret Rare',
    price: '250',
    grade: '10',
    image:
      'https://images.unsplash.com/photo-1613771404721-1f92d799e49f?auto=format&fit=crop&w=900&q=80',
  },
  {
    name: 'Pikachu VMAX',
    series: 'Vivid Voltage - Ultra Rare',
    price: '180',
    grade: '9',
    image:
      'https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=900&q=80',
  },
];

const MARKET_FILTERS = ['All Sets', 'Shining Fates', 'Vivid Voltage', 'Hidden Fates', 'Evolving Skies'];

const MARKET_CARDS: MarketCard[] = [
  {
    name: 'Charizard VMAX',
    set: 'Shining Fates',
    rarity: 'Secret Rare',
    price: '250',
    grade: '10',
    condition: 'Near Mint',
    image:
      'https://images.unsplash.com/photo-1613771404721-1f92d799e49f?auto=format&fit=crop&w=800&q=80',
  },
  {
    name: 'Pikachu VMAX',
    set: 'Vivid Voltage',
    rarity: 'Ultra Rare',
    price: '180',
    grade: '8',
    condition: 'Mint',
    image:
      'https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=800&q=80',
  },
  {
    name: 'Mewtwo GX',
    set: 'Hidden Fates',
    rarity: 'Rare Holo',
    price: '95',
    grade: '9',
    condition: 'Excellent',
    image:
      'https://images.unsplash.com/photo-1608889175115-e5b58c09759c?auto=format&fit=crop&w=800&q=80',
  },
  {
    name: 'Blastoise EX',
    set: 'Evolutions',
    rarity: 'Full Art',
    price: '120',
    grade: '9',
    condition: 'Near Mint',
    image:
      'https://images.unsplash.com/photo-1627856013091-fed6e4e30025?auto=format&fit=crop&w=800&q=80',
  },
];

const BOTTOM_TABS = [
  { key: 'home', label: 'Home', icon: 'H' },
  { key: 'market', label: 'Market', icon: 'M' },
  { key: 'scan', label: 'Scan', icon: 'S' },
  { key: 'sell', label: 'Sell', icon: 'SL' },
  { key: 'profile', label: 'Profile', icon: 'P' },
] as const;

const ADMIN_STATS = [
  { id: 'users', icon: 'US', value: '2,847', label: 'Total Users', change: '+12%', positive: true },
  { id: 'listings', icon: 'LI', value: '1,234', label: 'Active Listings', change: '+8%', positive: true },
  { id: 'grades', icon: 'GR', value: '56', label: 'Pending Grades', change: '-3%', positive: false },
  { id: 'orders', icon: 'OR', value: '892', label: 'Orders', change: '+15%', positive: true },
] as const;

const ADMIN_RECENT_ACTIVITY = [
  { id: 'a1', text: 'New user registered: MistyWater', time: '2 min ago' },
  { id: 'a2', text: 'Listing approved: Charizard VMAX', time: '15 min ago' },
  { id: 'a3', text: 'Grading completed: PSA 10 Pikachu', time: '1 hr ago' },
  { id: 'a4', text: 'Order #ORD-892 delivered', time: '2 hrs ago' },
  { id: 'a5', text: 'User BrockRock blocked by admin', time: '3 hrs ago' },
] as const;

const ADMIN_BOTTOM_TABS = [
  { id: 'dashboard', label: 'Dashboard', icon: 'DB' },
  { id: 'listings', label: 'Listings', icon: 'LS' },
  { id: 'grades', label: 'Grades', icon: 'GR' },
  { id: 'orders', label: 'Orders', icon: 'OR' },
  { id: 'users', label: 'Users', icon: 'US' },
  { id: 'settings', label: 'Settings', icon: 'ST' },
] as const;

const ADMIN_LISTINGS = [
  {
    id: 'l1',
    name: 'Charizard VMAX',
    seller: 'CardMaster9',
    price: '$250',
    grade: 'Near Mint',
    image:
      'https://images.unsplash.com/photo-1613771404721-1f92d799e49f?auto=format&fit=crop&w=500&q=80',
  },
  {
    id: 'l2',
    name: 'Pikachu VMAX',
    seller: 'PokeCollector',
    price: '$180',
    grade: 'Mint',
    image:
      'https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=500&q=80',
  },
  {
    id: 'l3',
    name: 'Mewtwo GX',
    seller: 'TrainerJoe',
    price: '$95',
    grade: 'Excellent',
    image:
      'https://images.unsplash.com/photo-1608889175115-e5b58c09759c?auto=format&fit=crop&w=500&q=80',
  },
  {
    id: 'l4',
    name: 'Blastoise EX',
    seller: 'AquaTrader',
    price: '$120',
    grade: 'Near Mint',
    image:
      'https://images.unsplash.com/photo-1627856013091-fed6e4e30025?auto=format&fit=crop&w=500&q=80',
  },
  {
    id: 'l5',
    name: 'Gengar VMAX',
    seller: 'GhostKing',
    price: '$310',
    grade: 'Mint',
    image:
      'https://images.unsplash.com/photo-1635321593217-40050ad13c74?auto=format&fit=crop&w=500&q=80',
  },
  {
    id: 'l6',
    name: 'Umbreon VMAX',
    seller: 'DarkTrader',
    price: '$450',
    grade: 'Near Mint',
    image:
      'https://images.unsplash.com/photo-1529699211952-734e80c4d42b?auto=format&fit=crop&w=500&q=80',
  },
] as const;

const ADMIN_GRADING_REQUESTS = [
  {
    id: 'g1',
    name: 'Charizard VMAX',
    code: 'GRD-001',
    service: 'Standard',
    date: '2026-01-20',
    status: 'Graded',
    statusTone: 'success',
    result: 'PSA 10',
    image:
      'https://images.unsplash.com/photo-1613771404721-1f92d799e49f?auto=format&fit=crop&w=500&q=80',
  },
  {
    id: 'g2',
    name: 'Umbreon VMAX',
    code: 'GRD-002',
    service: 'Express',
    date: '2026-02-10',
    status: 'In Review',
    statusTone: 'warning',
    result: '',
    image:
      'https://images.unsplash.com/photo-1529699211952-734e80c4d42b?auto=format&fit=crop&w=500&q=80',
  },
  {
    id: 'g3',
    name: 'Gengar VMAX',
    code: 'GRD-003',
    service: 'Standard',
    date: '2026-02-16',
    status: 'Submitted',
    statusTone: 'neutral',
    result: '',
    image:
      'https://images.unsplash.com/photo-1635321593217-40050ad13c74?auto=format&fit=crop&w=500&q=80',
  },
] as const;

const ADMIN_ORDERS = [
  {
    id: 'o1',
    name: 'Charizard VMAX',
    code: 'ORD-001',
    date: '2026-02-15',
    roleText: 'You -> CardMaster89',
    price: '$250',
    status: 'Shipped',
    statusTone: 'info',
    image:
      'https://images.unsplash.com/photo-1613771404721-1f92d799e49f?auto=format&fit=crop&w=500&q=80',
  },
  {
    id: 'o2',
    name: 'Pikachu VMAX',
    code: 'ORD-002',
    date: '2026-02-10',
    roleText: 'PokeCollector -> You',
    price: '$180',
    status: 'Delivered',
    statusTone: 'success',
    image:
      'https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=500&q=80',
  },
  {
    id: 'o3',
    name: 'Mewtwo GX',
    code: 'ORD-003',
    date: '2026-02-17',
    roleText: 'You -> TrainerJoe',
    price: '$95',
    status: 'Pending',
    statusTone: 'warning',
    image:
      'https://images.unsplash.com/photo-1608889175115-e5b58c09759c?auto=format&fit=crop&w=500&q=80',
  },
] as const;

const NOOP = () => {};

export function HomeScreen({
  name,
  token,
  role,
  themeMode,
  onThemeChange,
  onLogout,
}: HomeScreenProps): React.JSX.Element {
  const [currentView, setCurrentView] = React.useState<ViewState>({ kind: 'tab', tab: 'home' });
  const [history, setHistory] = React.useState<ViewState[]>([]);
  const [frontUploaded, setFrontUploaded] = React.useState(false);
  const [backUploaded, setBackUploaded] = React.useState(false);
  const [marketSearchQuery, setMarketSearchQuery] = React.useState('');
  const [sellTitle, setSellTitle] = React.useState('');
  const [sellSet, setSellSet] = React.useState('');
  const [sellCondition, setSellCondition] = React.useState('');
  const [sellPrice, setSellPrice] = React.useState('');
  const [sellDescription, setSellDescription] = React.useState('');
  const [adminTab, setAdminTab] = React.useState<AdminTab>('dashboard');
  const [adminUsers, setAdminUsers] = React.useState<UserProfile[]>([]);
  const [adminGradeCards, setAdminGradeCards] = React.useState<GradeCard[]>([]);
  const [meProfile, setMeProfile] = React.useState<UserProfile | null>(null);
  const [myGradeCards, setMyGradeCards] = React.useState<GradeCard[]>([]);
  const [profileImageDraft, setProfileImageDraft] = React.useState('');
  const [adminNewUserName, setAdminNewUserName] = React.useState('');
  const [adminNewUserEmail, setAdminNewUserEmail] = React.useState('');
  const [adminNewUserPassword, setAdminNewUserPassword] = React.useState('');
  const [apiMessage, setApiMessage] = React.useState('');
  const [apiError, setApiError] = React.useState('');
  const [apiLoading, setApiLoading] = React.useState(false);
  const [adminPushNotificationsEnabled, setAdminPushNotificationsEnabled] = React.useState(false);
  const [adminTwoFactorEnabled, setAdminTwoFactorEnabled] = React.useState(false);
  const [adminLanguage, setAdminLanguage] = React.useState<'English' | 'Hindi'>('English');
  const [adminCurrentPassword, setAdminCurrentPassword] = React.useState('');
  const [adminNewPassword, setAdminNewPassword] = React.useState('');
  const [adminConfirmPassword, setAdminConfirmPassword] = React.useState('');

  const withApi = async (runner: () => Promise<void>) => {
    setApiError('');
    setApiMessage('');
    setApiLoading(true);
    try {
      await runner();
    } catch (error) {
      setApiError(error instanceof Error ? error.message : 'Request failed');
    } finally {
      setApiLoading(false);
    }
  };

  const refreshAdminUsers = React.useCallback(async () => {
    const response = await userApi.listUsers(token);
    setAdminUsers(response.data);
  }, [token]);

  const refreshAdminGradeCards = React.useCallback(async () => {
    const response = await gradeCardApi.listAll(token);
    setAdminGradeCards(response.data);
  }, [token]);

  const refreshUserProfile = React.useCallback(async () => {
    const [profileResponse, cardsResponse] = await Promise.all([
      userApi.getMyProfile(token),
      gradeCardApi.listMine(token),
    ]);
    setMeProfile(profileResponse.data);
    setMyGradeCards(cardsResponse.data);
  }, [token]);

  React.useEffect(() => {
    if (role === 'admin') {
      Promise.all([refreshAdminUsers(), refreshAdminGradeCards()]).catch(() => undefined);
    } else {
      refreshUserProfile().catch(() => undefined);
    }
  }, [refreshAdminGradeCards, refreshAdminUsers, refreshUserProfile, role]);

  React.useEffect(() => {
    setProfileImageDraft(meProfile?.profileImageUrl || '');
  }, [meProfile?.profileImageUrl]);

  const isDark = themeMode === 'dark';
  const totalUsers = adminUsers.length;
  const totalPendingGrades = adminGradeCards.filter((card) => card.status !== 'graded').length;
  const totalOrders = ADMIN_ORDERS.length;
  const totalListings = ADMIN_LISTINGS.length;

  if (role === 'admin') {
    return (
      <View style={[styles.adminRoot, isDark && styles.adminRootDark]}>
        <ScrollView
          style={styles.adminScroll}
          contentContainerStyle={styles.adminContent}
          showsVerticalScrollIndicator={false}>
          {adminTab === 'dashboard' ? (
            <>
              <View style={styles.adminTopRow}>
                <Pressable style={styles.adminBackButton} onPress={onLogout}>
                  <Text style={styles.adminBackText}>{'<'}</Text>
                </Pressable>
                <Text style={styles.adminHeaderTitle}>Admin Dashboard</Text>
              </View>
              <View style={styles.adminStatsGrid}>
                {[
                  { id: 'users', icon: 'US', value: String(totalUsers), label: 'Total Users' },
                  { id: 'listings', icon: 'LI', value: String(totalListings), label: 'Active Listings' },
                  { id: 'grades', icon: 'GR', value: String(totalPendingGrades), label: 'Pending Grades' },
                  { id: 'orders', icon: 'OR', value: String(totalOrders), label: 'Orders' },
                ].map((stat) => (
                  <View key={stat.id} style={styles.adminStatCard}>
                    <View style={styles.adminStatTopRow}>
                      <View style={styles.adminStatIconWrap}>
                        <Text style={styles.adminStatIconText}>{stat.icon}</Text>
                      </View>
                      <Text style={[styles.adminStatChangeText, styles.positiveText]}>Live</Text>
                    </View>
                    <Text style={styles.adminStatValue}>{stat.value}</Text>
                    <Text style={styles.adminStatLabel}>{stat.label}</Text>
                  </View>
                ))}
              </View>

              <Text style={styles.adminSectionTitle}>Recent Activity</Text>
              <View style={styles.adminActivityList}>
                {ADMIN_RECENT_ACTIVITY.map((item) => (
                  <View key={item.id} style={styles.adminActivityRow}>
                    <View style={styles.adminActivityLeft}>
                      <View style={styles.adminActivityDot} />
                      <Text style={styles.adminActivityText}>{item.text}</Text>
                    </View>
                    <Text style={styles.adminActivityTime}>{item.time}</Text>
                  </View>
                ))}
              </View>
              <Pressable style={styles.adminLogoutButton} onPress={onLogout}>
                <Text style={styles.adminLogoutText}>Logout</Text>
              </Pressable>
            </>
          ) : null}

          {adminTab === 'listings' ? (
            <>
              <View style={styles.adminTopRow}>
                <Pressable style={styles.adminBackButton} onPress={() => setAdminTab('dashboard')}>
                  <Text style={styles.adminBackText}>{'<'}</Text>
                </Pressable>
                <Text style={styles.adminListingsTitle}>Listings</Text>
              </View>
              <View style={styles.adminListingsList}>
                {ADMIN_LISTINGS.map((listing) => (
                  <View key={listing.id} style={styles.adminListingCard}>
                    <Image source={{ uri: listing.image }} style={styles.adminListingImage} />
                    <View style={styles.adminListingCenter}>
                      <Text style={styles.adminListingName}>{listing.name}</Text>
                      <Text style={styles.adminListingSeller}>
                        {listing.seller} - {listing.price}
                      </Text>
                      <View style={styles.adminListingBadge}>
                        <Text style={styles.adminListingBadgeText}>{listing.grade}</Text>
                      </View>
                    </View>
                    <View style={styles.adminListingActionColumn}>
                      <Pressable style={[styles.adminListingActionButton, styles.adminApproveButton]} onPress={NOOP}>
                        <Text style={styles.adminApproveButtonText}>✓</Text>
                      </Pressable>
                      <Pressable style={[styles.adminListingActionButton, styles.adminRejectButton]} onPress={NOOP}>
                        <Text style={styles.adminRejectButtonText}>×</Text>
                      </Pressable>
                    </View>
                  </View>
                ))}
              </View>
            </>
          ) : null}

          {adminTab === 'grades' ? (
            <>
              <View style={styles.adminSimpleHeader}>
                <Text style={styles.adminSimpleHeaderTitle}>Grading Requests</Text>
                <Pressable
                  style={styles.profileEditButton}
                  onPress={() =>
                    withApi(async () => {
                      await refreshAdminGradeCards();
                      setApiMessage('Grades refreshed');
                    })
                  }>
                  <Text style={styles.profileEditText}>Refresh</Text>
                </Pressable>
              </View>
              <View style={styles.adminSimpleList}>
                {adminGradeCards.map((card) => (
                  <View key={card._id} style={styles.adminSimpleCard}>
                    <Image source={{ uri: card.frontImageUrl }} style={styles.adminSimpleCardImage} />
                    <View style={styles.adminSimpleCardMiddle}>
                      <Text style={styles.adminSimpleCardTitle}>{card.title}</Text>
                      <Text style={styles.adminSimpleCardMeta}>
                        {(typeof card.owner === 'string'
                          ? card.owner
                          : `${card.owner?.firstName || ''} ${card.owner?.lastName || ''}`.trim()) || 'Unknown'}{' '}
                        - {card.setName || 'Unknown Set'}
                      </Text>
                      <Text style={styles.adminSimpleCardDate}>
                        {card.createdAt ? new Date(card.createdAt).toLocaleDateString() : 'Unknown date'}
                      </Text>
                    </View>
                    <View style={styles.adminSimpleCardRight}>
                      <View
                        style={[
                          styles.adminStatusPill,
                          card.status === 'graded' && styles.adminStatusPillSuccess,
                          card.status === 'in_review' && styles.adminStatusPillWarning,
                          card.status === 'submitted' && styles.adminStatusPillNeutral,
                        ]}>
                        <Text
                          style={[
                            styles.adminStatusPillText,
                            card.status === 'graded' && styles.adminStatusPillTextSuccess,
                            card.status === 'in_review' && styles.adminStatusPillTextWarning,
                            card.status === 'submitted' && styles.adminStatusPillTextNeutral,
                          ]}>
                          {card.status}
                        </Text>
                      </View>
                      {!!card.score ? <Text style={styles.adminResultText}>Score: {card.score}/10</Text> : null}
                      <Pressable
                        style={styles.profileEditButton}
                        onPress={() =>
                          withApi(async () => {
                            await gradeCardApi.setGrade(token, card._id, { status: 'in_review' });
                            await refreshAdminGradeCards();
                            setApiMessage('Marked in review');
                          })
                        }>
                        <Text style={styles.profileEditText}>Review</Text>
                      </Pressable>
                      <Pressable
                        style={styles.profileEditButton}
                        onPress={() =>
                          withApi(async () => {
                            await gradeCardApi.setGrade(token, card._id, { status: 'graded', score: 9 });
                            await refreshAdminGradeCards();
                            setApiMessage('Marked graded');
                          })
                        }>
                        <Text style={styles.profileEditText}>Grade 9</Text>
                      </Pressable>
                      <Pressable
                        style={styles.profileEditButton}
                        onPress={() =>
                          withApi(async () => {
                            await gradeCardApi.generateAiSummary(token, card._id);
                            await refreshAdminGradeCards();
                            setApiMessage('AI summary generated');
                          })
                        }>
                        <Text style={styles.profileEditText}>AI</Text>
                      </Pressable>
                      <Pressable
                        style={styles.profileLogoutRow}
                        onPress={() =>
                          withApi(async () => {
                            await gradeCardApi.deleteCard(token, card._id);
                            await refreshAdminGradeCards();
                            setApiMessage('Grade request deleted');
                          })
                        }>
                        <Text style={styles.profileLogoutText}>Delete</Text>
                      </Pressable>
                    </View>
                  </View>
                ))}
                {adminGradeCards.length === 0 ? (
                  <Text style={styles.profileMenuText}>No grade requests found</Text>
                ) : null}
              </View>
            </>
          ) : null}

          {adminTab === 'orders' ? (
            <>
              <View style={styles.adminSimpleHeader}>
                <Text style={styles.adminSimpleHeaderTitle}>Orders</Text>
              </View>
              <View style={styles.adminSimpleList}>
                {ADMIN_ORDERS.map((order) => (
                  <View key={order.id} style={styles.adminSimpleCard}>
                    <Image source={{ uri: order.image }} style={styles.adminSimpleCardImage} />
                    <View style={styles.adminSimpleCardMiddle}>
                      <Text style={styles.adminSimpleCardTitle}>{order.name}</Text>
                      <Text style={styles.adminSimpleCardMeta}>
                        {order.code} - {order.date}
                      </Text>
                      <Text style={styles.adminSimpleCardDate}>{order.roleText}</Text>
                    </View>
                    <View style={styles.adminSimpleCardRight}>
                      <Text style={styles.adminOrderPrice}>{order.price}</Text>
                      <View
                        style={[
                          styles.adminStatusPill,
                          order.statusTone === 'info' && styles.adminStatusPillInfo,
                          order.statusTone === 'success' && styles.adminStatusPillSuccess,
                          order.statusTone === 'warning' && styles.adminStatusPillWarning,
                        ]}>
                        <Text
                          style={[
                            styles.adminStatusPillText,
                            order.statusTone === 'info' && styles.adminStatusPillTextInfo,
                            order.statusTone === 'success' && styles.adminStatusPillTextSuccess,
                            order.statusTone === 'warning' && styles.adminStatusPillTextWarning,
                          ]}>
                          {order.status}
                        </Text>
                      </View>
                    </View>
                  </View>
                ))}
              </View>
            </>
          ) : null}

          {adminTab === 'users' ? (
            <>
              <View style={styles.adminSimpleHeader}>
                <Text style={styles.adminSimpleHeaderTitle}>Users</Text>
              </View>
              <View style={styles.adminSettingsGroup}>
                <TextInput
                  style={styles.adminPasswordInput}
                  value={adminNewUserName}
                  onChangeText={setAdminNewUserName}
                  placeholder="Full name"
                  placeholderTextColor="#7A8796"
                />
                <TextInput
                  style={styles.adminPasswordInput}
                  value={adminNewUserEmail}
                  onChangeText={setAdminNewUserEmail}
                  placeholder="Email"
                  autoCapitalize="none"
                  keyboardType="email-address"
                  placeholderTextColor="#7A8796"
                />
                <TextInput
                  style={styles.adminPasswordInput}
                  value={adminNewUserPassword}
                  onChangeText={setAdminNewUserPassword}
                  placeholder="Temporary password"
                  placeholderTextColor="#7A8796"
                />
                <Pressable
                  style={styles.adminPasswordUpdateButton}
                  onPress={() =>
                    withApi(async () => {
                      const [firstName, ...tail] = adminNewUserName.trim().split(' ');
                      const lastName = tail.join(' ') || '-';
                      if (!firstName || !adminNewUserEmail || !adminNewUserPassword) {
                        throw new Error('Name, email and password are required');
                      }
                      await userApi.addUser(token, {
                        firstName,
                        lastName,
                        email: adminNewUserEmail.trim(),
                        password: adminNewUserPassword,
                      });
                      setApiMessage('User created successfully');
                      setAdminNewUserName('');
                      setAdminNewUserEmail('');
                      setAdminNewUserPassword('');
                      await refreshAdminUsers();
                    })
                  }>
                  <Text style={styles.adminPasswordUpdateText}>Add User</Text>
                </Pressable>
              </View>
              <View style={styles.adminSimpleList}>
                {adminUsers.map((user) => (
                  <View key={user.id} style={styles.adminUserCard}>
                    <View style={styles.adminUserAvatar}>
                      <Text style={styles.adminUserAvatarText}>U</Text>
                    </View>
                    <View style={styles.adminUserInfo}>
                      <Text style={styles.adminUserName}>{`${user.firstName} ${user.lastName}`}</Text>
                      <Text style={styles.adminUserMeta}>
                        {user.email} - {user.emailVerified ? 'Verified' : 'Unverified'}
                      </Text>
                    </View>
                    <View style={styles.adminUserStatusWrap}>
                      <Text style={styles.adminUserStatusText}>{user.isBanned ? 'Blocked' : 'Active'}</Text>
                      <Pressable
                        style={[styles.adminToggleTrack, !user.isBanned && styles.adminToggleTrackEnabled]}
                        onPress={() =>
                          withApi(async () => {
                            if (user.isBanned) {
                              await userApi.unbanUser(token, user.id);
                              setApiMessage('User unbanned successfully');
                            } else {
                              await userApi.banUser(token, user.id);
                              setApiMessage('User banned successfully');
                            }
                            await refreshAdminUsers();
                          })
                        }>
                        <View style={[styles.adminToggleKnob, !user.isBanned && styles.adminToggleKnobEnabled]} />
                      </Pressable>
                      <Pressable
                        style={styles.profileEditButton}
                        onPress={() =>
                          withApi(async () => {
                            if (user.emailVerified) {
                              await userApi.unverifyUser(token, user.id);
                              setApiMessage('User unverified successfully');
                            } else {
                              await userApi.verifyUser(token, user.id);
                              setApiMessage('User verified successfully');
                            }
                            await refreshAdminUsers();
                          })
                        }>
                        <Text style={styles.profileEditText}>{user.emailVerified ? 'Unverify' : 'Verify'}</Text>
                      </Pressable>
                      <Pressable
                        style={styles.profileEditButton}
                        onPress={() =>
                          withApi(async () => {
                            await userApi.deactivateUser(token, user.id);
                            setApiMessage('User deactivated successfully');
                            await refreshAdminUsers();
                          })
                        }>
                        <Text style={styles.profileEditText}>Deactivate</Text>
                      </Pressable>
                      <Pressable
                        style={styles.profileLogoutRow}
                        onPress={() =>
                          withApi(async () => {
                            await userApi.deleteUser(token, user.id);
                            setApiMessage('User deleted successfully');
                            await refreshAdminUsers();
                          })
                        }>
                        <Text style={styles.profileLogoutText}>Delete</Text>
                      </Pressable>
                    </View>
                  </View>
                ))}
              </View>
              {!!apiMessage ? <Text style={styles.successText}>{apiMessage}</Text> : null}
              {!!apiError ? <Text style={styles.errorText}>{apiError}</Text> : null}
              {apiLoading ? <Text style={styles.profileMenuText}>Loading...</Text> : null}
            </>
          ) : null}

          {adminTab === 'settings' ? (
            <>
              <View style={styles.adminSimpleHeader}>
                <Text style={styles.adminSimpleHeaderTitle}>Settings</Text>
              </View>

              <Text style={styles.adminSettingsSectionTitle}>GENERAL</Text>
              <View style={styles.adminSettingsGroup}>
                <View style={styles.adminSettingsRow}>
                  <View style={styles.adminSettingsLeft}>
                    <Text style={styles.adminSettingsIcon}>N</Text>
                    <Text style={styles.adminSettingsLabel}>Push Notifications</Text>
                  </View>
                  <Pressable
                    style={[
                      styles.adminToggleTrack,
                      adminPushNotificationsEnabled && styles.adminToggleTrackEnabled,
                    ]}
                    onPress={() => setAdminPushNotificationsEnabled((prev) => !prev)}>
                    <View
                      style={[
                        styles.adminToggleKnob,
                        adminPushNotificationsEnabled && styles.adminToggleKnobEnabled,
                      ]}
                    />
                  </Pressable>
                </View>
                <View style={styles.adminSettingsDivider} />
                <Pressable
                  style={styles.adminSettingsRow}
                  onPress={() => setAdminLanguage((prev) => (prev === 'English' ? 'Hindi' : 'English'))}>
                  <View style={styles.adminSettingsLeft}>
                    <Text style={styles.adminSettingsIcon}>L</Text>
                    <Text style={styles.adminSettingsLabel}>Language</Text>
                  </View>
                  <Text style={styles.adminSettingsValue}>{adminLanguage}</Text>
                </Pressable>
                <View style={styles.adminSettingsDivider} />
                <Pressable
                  style={styles.adminSettingsRow}
                  onPress={() => onThemeChange(themeMode === 'light' ? 'dark' : 'light')}>
                  <View style={styles.adminSettingsLeft}>
                    <Text style={styles.adminSettingsIcon}>T</Text>
                    <Text style={styles.adminSettingsLabel}>Theme</Text>
                  </View>
                  <Text style={styles.adminSettingsValue}>{themeMode === 'dark' ? 'Dark' : 'Light'}</Text>
                </Pressable>
              </View>

              <Text style={styles.adminSettingsSectionTitle}>SECURITY</Text>
              <View style={styles.adminSettingsGroup}>
                <Pressable style={styles.adminSettingsRow} onPress={() => setAdminTab('changePassword')}>
                  <View style={styles.adminSettingsLeft}>
                    <Text style={styles.adminSettingsIcon}>P</Text>
                    <Text style={styles.adminSettingsLabel}>Change Password</Text>
                  </View>
                  <Text style={styles.adminSettingsArrow}>{'>'}</Text>
                </Pressable>
                <View style={styles.adminSettingsDivider} />
                <View style={styles.adminSettingsRow}>
                  <View style={styles.adminSettingsLeft}>
                    <Text style={styles.adminSettingsIcon}>S</Text>
                    <Text style={styles.adminSettingsLabel}>Two-Factor Auth</Text>
                  </View>
                  <Pressable
                    style={[styles.adminToggleTrack, adminTwoFactorEnabled && styles.adminToggleTrackEnabled]}
                    onPress={() => setAdminTwoFactorEnabled((prev) => !prev)}>
                    <View style={[styles.adminToggleKnob, adminTwoFactorEnabled && styles.adminToggleKnobEnabled]} />
                  </Pressable>
                </View>
              </View>
            </>
          ) : null}

          {adminTab === 'changePassword' ? (
            <View style={styles.adminPasswordRoot}>
              <View style={styles.adminPasswordHeader}>
                <Pressable style={styles.adminPasswordBackButton} onPress={() => setAdminTab('settings')}>
                  <Text style={styles.adminPasswordBackText}>{'<'}</Text>
                </Pressable>
                <Text style={styles.adminPasswordHeaderTitle}>Change Password</Text>
              </View>

              <View style={styles.adminPasswordContent}>
                <Text style={styles.adminPasswordLabel}>Current Password</Text>
                <TextInput
                  style={styles.adminPasswordInput}
                  value={adminCurrentPassword}
                  onChangeText={setAdminCurrentPassword}
                  placeholder="********"
                  placeholderTextColor="#6E829A"
                  secureTextEntry
                />

                <Text style={styles.adminPasswordLabel}>New Password</Text>
                <TextInput
                  style={styles.adminPasswordInput}
                  value={adminNewPassword}
                  onChangeText={setAdminNewPassword}
                  placeholder="********"
                  placeholderTextColor="#6E829A"
                  secureTextEntry
                />

                <Text style={styles.adminPasswordLabel}>Confirm New Password</Text>
                <TextInput
                  style={styles.adminPasswordInput}
                  value={adminConfirmPassword}
                  onChangeText={setAdminConfirmPassword}
                  placeholder="********"
                  placeholderTextColor="#6E829A"
                  secureTextEntry
                />

                <Pressable style={styles.adminPasswordUpdateButton} onPress={NOOP}>
                  <Text style={styles.adminPasswordUpdateText}>Update Password</Text>
                </Pressable>
              </View>
            </View>
          ) : null}                                                    
        </ScrollView>

        {adminTab !== 'changePassword' ? (
          <View style={styles.adminBottomBar}>
            {ADMIN_BOTTOM_TABS.map((tab) => (
              <Pressable key={tab.id} style={styles.adminTabItem} onPress={() => setAdminTab(tab.id as AdminTab)}>
                <Text style={[styles.adminTabIcon, adminTab === tab.id && styles.adminTabIconActive]}>{tab.icon}</Text>
                <Text style={[styles.adminTabLabel, adminTab === tab.id && styles.adminTabLabelActive]}>
                  {tab.label}
                </Text>
              </Pressable>
            ))}
          </View>
        ) : null}
      </View>
    );
  }

  const canGoBack = history.length > 0;
  const activeTab: AppTab = currentView.kind === 'marketDetail' ? 'market' : currentView.tab;
  const showTabBar = currentView.kind !== 'marketDetail';

  const navigate = (next: ViewState) => {
    if (JSON.stringify(next) === JSON.stringify(currentView)) {
      return;
    }
    setHistory((prev) => [...prev, currentView]);
    setCurrentView(next);
  };

  const goBack = () => {
    setHistory((prev) => {
      if (prev.length === 0) {
        return prev;
      }
      const previous = prev[prev.length - 1];
      setCurrentView(previous);
      return prev.slice(0, -1);
    });
  };

  const onTabPress = (tab: AppTab) => {
    navigate({ kind: 'tab', tab });
  };

  return (
    <View style={[styles.root, isDark && styles.rootDark]}>
      {currentView.kind === 'marketDetail'
        ? renderMarketDetailContent(currentView.card, canGoBack, goBack, isDark)
        : null}

      {currentView.kind === 'tab' && currentView.tab === 'home'
        ? renderHomeContent(canGoBack, goBack, isDark)
        : null}

      {currentView.kind === 'tab' && currentView.tab === 'market'
        ? renderMarketContent(
            (card) => navigate({ kind: 'marketDetail', card }),
            marketSearchQuery,
            setMarketSearchQuery,
            canGoBack,
            goBack,
            isDark,
          )
        : null}

      {currentView.kind === 'tab' && currentView.tab === 'scan'
        ? renderScanContent(
            frontUploaded,
            backUploaded,
            () => setFrontUploaded((prev) => !prev),
            () => setBackUploaded((prev) => !prev),
            () =>
              withApi(async () => {
                if (!frontUploaded) {
                  throw new Error('Upload front image first');
                }
                const payload = await gradeCardApi.submit(token, {
                  title: sellTitle || 'Pokemon Card',
                  setName: sellSet || 'Unknown Set',
                  condition: sellCondition || 'Unknown',
                  frontImageUrl:
                    'https://images.unsplash.com/photo-1613771404721-1f92d799e49f?auto=format&fit=crop&w=800&q=80',
                  backImageUrl: backUploaded
                    ? 'https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=800&q=80'
                    : '',
                });
                setApiMessage(payload.message || 'Card submitted for grading');
                await refreshUserProfile();
              }),
            canGoBack,
            goBack,
            apiLoading,
            isDark,
          )
        : null}

      {currentView.kind === 'tab' && currentView.tab === 'sell'
        ? renderSellContent(
            sellTitle,
            setSellTitle,
            sellSet,
            setSellSet,
            sellCondition,
            setSellCondition,
            sellPrice,
            setSellPrice,
            sellDescription,
            setSellDescription,
            () =>
              withApi(async () => {
                if (!sellTitle.trim()) {
                  throw new Error('Card title is required');
                }
                const payload = await gradeCardApi.submit(token, {
                  title: sellTitle.trim(),
                  setName: sellSet.trim(),
                  condition: sellCondition.trim(),
                  frontImageUrl:
                    'https://images.unsplash.com/photo-1613771404721-1f92d799e49f?auto=format&fit=crop&w=800&q=80',
                  backImageUrl:
                    'https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=800&q=80',
                });
                setApiMessage(payload.message || 'Listing submitted');
                setSellTitle('');
                setSellSet('');
                setSellCondition('');
                setSellPrice('');
                setSellDescription('');
                await refreshUserProfile();
              }),
            apiLoading,
            isDark,
          )
        : null}

      {currentView.kind === 'tab' && currentView.tab === 'profile'
        ? renderProfileContent({
            fallbackName: name,
            profile: meProfile,
            gradeCards: myGradeCards,
            profileImageDraft,
            setProfileImageDraft,
            onSaveProfile: async () =>
              withApi(async () => {
                await userApi.updateMyProfile(token, {
                  firstName: meProfile?.firstName || name,
                  lastName: meProfile?.lastName || '-',
                  profileImageUrl: profileImageDraft,
                });
                await userApi.uploadProfileImage(token, profileImageDraft);
                setApiMessage('Profile image updated');
                await refreshUserProfile();
              }),
            onRefresh: async () =>
              withApi(async () => {
                await refreshUserProfile();
                setApiMessage('Profile refreshed');
              }),
            onLogout,
            canGoBack,
            onBack: goBack,
            apiMessage,
            apiError,
            apiLoading,
            isDark,
          })
        : null}

      {!!apiMessage && currentView.kind === 'tab' && currentView.tab !== 'profile' ? (
        <Text style={styles.successText}>{apiMessage}</Text>
      ) : null}
      {!!apiError && currentView.kind === 'tab' && currentView.tab !== 'profile' ? (
        <Text style={styles.errorText}>{apiError}</Text>
      ) : null}
      {apiLoading && currentView.kind === 'tab' && currentView.tab !== 'profile' ? (
        <Text style={styles.profileMenuText}>Loading...</Text>
      ) : null}

      {showTabBar ? (
        <View style={[styles.bottomBar, isDark && styles.bottomBarDark]}>
          {BOTTOM_TABS.map((tab) => {
            if (tab.key === 'scan') {
              const scanActive = activeTab === 'scan';
              return (
                <Pressable key={tab.key} style={styles.scanTabSlot} onPress={() => onTabPress(tab.key)}>
                  <View style={[styles.scanButton, scanActive && styles.scanButtonActive]}>
                    <Text style={styles.scanIcon}>{tab.icon}</Text>
                  </View>
                  <Text style={[styles.tabLabel, scanActive && styles.tabLabelActive]}>Scan</Text>
                </Pressable>
              );
            }

            const isActive = tab.key === activeTab;
            return (
              <Pressable key={tab.key} style={styles.tabItem} onPress={() => onTabPress(tab.key)}>
                <Text style={[styles.tabIcon, isActive && styles.tabIconActive]}>{tab.icon}</Text>
                <Text style={[styles.tabLabel, isActive && styles.tabLabelActive]}>{tab.label}</Text>
              </Pressable>
            );
          })}
        </View>
      ) : null}
    </View>
  );
}

function PageHeader({
  title,
  canGoBack,
  onBack,
  isDark,
}: {
  title: string;
  canGoBack: boolean;
  onBack: () => void;
  isDark: boolean;
}): React.JSX.Element {
  return (
    <View style={styles.pageHeaderRow}>
      <Pressable
        style={[styles.pageHeaderSide, !canGoBack && styles.pageHeaderSideDisabled]}
        onPress={canGoBack ? onBack : undefined}>
        <Text style={[styles.pageHeaderBackText, isDark && styles.pageHeaderBackTextDark]}>{'<'}</Text>
      </Pressable>

      <Text style={[styles.pageHeaderTitle, isDark && styles.pageHeaderTitleDark]}>{title}</Text>

      <Pressable style={styles.pageHeaderSide} onPress={NOOP}>
        <Text style={[styles.bellIcon, isDark && styles.pageHeaderBackTextDark]}>N</Text>
        <View style={styles.bellDot} />
      </Pressable>
    </View>
  );
}

function renderHomeContent(canGoBack: boolean, onBack: () => void, isDark: boolean): React.JSX.Element {
  return (
    <ScrollView
      contentContainerStyle={[styles.content, isDark && styles.contentDark]}
      showsVerticalScrollIndicator={false}>
      <PageHeader title="PokeMarket" canGoBack={canGoBack} onBack={onBack} isDark={isDark} />

      <View style={styles.quickRow}>
        {SHORTCUTS.map((item) => (
          <View key={item.label} style={styles.quickItem}>
            <View style={[styles.quickIconCircle, { backgroundColor: item.bg }]}>
              <Text style={styles.quickIcon}>{item.icon}</Text>
            </View>
            <Text style={styles.quickLabel}>{item.label}</Text>
          </View>
        ))}
      </View>

      <View style={styles.sectionHeadingRow}>
        <Text style={styles.sectionHeading}>Featured Cards</Text>
        <Text style={styles.sectionLink}>See All &gt;</Text>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.cardRow}>
        {FEATURED_CARDS.map((card) => (
          <View key={card.name} style={styles.productCard}>
            <View style={styles.badgeRow}>
              <View style={styles.hotBadge}>
                <Text style={styles.hotBadgeText}>HOT</Text>
              </View>
              <View style={styles.priceBadge}>
                <Text style={styles.priceBadgeText}>P SA {card.grade}</Text>
              </View>
            </View>

            <Image source={{ uri: card.image }} style={styles.productImage} />

            <View style={styles.productInfo}>
              <Text style={styles.productName}>{card.name}</Text>
              <Text style={styles.productPrice}>${card.price}</Text>
            </View>
          </View>
        ))}
      </ScrollView>

      <View style={styles.divider} />

      <Text style={styles.trendingTitle}>Trending</Text>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.cardRow}>
        {TRENDING_CARDS.map((card) => (
          <View key={card.name} style={styles.trendingCard}>
            <View style={styles.badgeRow}>
              <View style={styles.hotBadge}>
                <Text style={styles.hotBadgeText}>HOT</Text>
              </View>
              <View style={styles.priceBadge}>
                <Text style={styles.priceBadgeText}>P SA {card.grade}</Text>
              </View>
            </View>

            <Image source={{ uri: card.image }} style={styles.trendingImage} />

            <View style={styles.productInfo}>
              <Text style={styles.productName}>{card.name}</Text>
              <Text style={styles.productMeta}>{card.series}</Text>
              <Text style={styles.productPrice}>${card.price}</Text>
            </View>
          </View>
        ))}
      </ScrollView>
    </ScrollView>
  );
}

function renderMarketContent(
  onOpenCard: (card: MarketCard) => void,
  searchQuery: string,
  onChangeSearch: (value: string) => void,
  canGoBack: boolean,
  onBack: () => void,
  isDark: boolean,
): React.JSX.Element {
  const normalizedQuery = searchQuery.trim().toLowerCase();
  const visibleCards = normalizedQuery
    ? MARKET_CARDS.filter((card) =>
        `${card.name} ${card.set} ${card.rarity} ${card.condition}`
          .toLowerCase()
          .includes(normalizedQuery),
      )
    : MARKET_CARDS;

  return (
    <ScrollView
      contentContainerStyle={[styles.marketContent, isDark && styles.contentDark]}
      showsVerticalScrollIndicator={false}>
      <PageHeader title="Marketplace" canGoBack={canGoBack} onBack={onBack} isDark={isDark} />

      <View style={styles.searchRow}>
        <View style={styles.searchBox}>
          <Text style={styles.searchIcon}>O</Text>
          <TextInput
            style={styles.searchInput}
            value={searchQuery}
            onChangeText={onChangeSearch}
            placeholder="Search cards..."
            placeholderTextColor="#73859A"
            returnKeyType="search"
          />
        </View>
        <Pressable style={styles.filterButton} onPress={NOOP}>
          <Text style={styles.filterIcon}>F</Text>
        </Pressable>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterChipsRow}>
        {MARKET_FILTERS.map((filter, index) => {
          const active = index === 0;
          return (
            <Pressable key={filter} style={[styles.filterChip, active && styles.filterChipActive]} onPress={NOOP}>
              <Text style={[styles.filterChipText, active && styles.filterChipTextActive]}>{filter}</Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <View style={styles.marketGrid}>
        {visibleCards.map((card) => (
          <Pressable key={card.name} style={styles.marketCard} onPress={() => onOpenCard(card)}>
            <View style={styles.badgeRow}>
              <View style={styles.hotBadge}>
                <Text style={styles.hotBadgeText}>HOT</Text>
              </View>
              <View style={styles.priceBadge}>
                <Text style={styles.priceBadgeText}>P SA {card.grade}</Text>
              </View>
            </View>

            <Image source={{ uri: card.image }} style={styles.marketImage} />

            <View style={styles.marketInfo}>
              <Text style={styles.marketName}>{card.name}</Text>
              <Text style={styles.marketMeta}>
                {card.set} - {card.rarity}
              </Text>
              <View style={styles.marketPriceRow}>
                <Text style={styles.marketPrice}>${card.price}</Text>
                <View style={styles.conditionBadge}>
                  <Text style={styles.conditionText}>{card.condition}</Text>
                </View>
              </View>
            </View>
          </Pressable>
        ))}
      </View>
    </ScrollView>
  );
}

function renderMarketDetailContent(
  card: MarketCard,
  canGoBack: boolean,
  onBack: () => void,
  isDark: boolean,
): React.JSX.Element {
  return (
    <View style={[styles.detailRoot, isDark && styles.rootDark]}>
      <ScrollView contentContainerStyle={styles.detailContent} showsVerticalScrollIndicator={false}>
        <View style={styles.detailTopBar}>
          <Pressable
            style={[styles.detailTopButton, !canGoBack && styles.pageHeaderSideDisabled]}
            onPress={canGoBack ? onBack : undefined}>
            <Text style={styles.detailTopIcon}>{'<'}</Text>
          </Pressable>
          <View style={styles.detailTopActions}>
            <Pressable style={styles.detailTopButton} onPress={NOOP}>
              <Text style={styles.detailTopIcon}>O</Text>
            </Pressable>
            <Pressable style={styles.detailTopButton} onPress={NOOP}>
              <Text style={styles.detailTopIcon}>+</Text>
            </Pressable>
          </View>
        </View>

        <Image source={{ uri: card.image }} style={styles.detailImage} />

        <View style={styles.detailNameRow}>
          <Text style={styles.detailName}>{card.name}</Text>
          <Text style={styles.detailPrice}>${card.price}</Text>
        </View>

        <Text style={styles.detailSet}>{card.set}</Text>

        <View style={styles.detailTagsRow}>
          <View style={styles.detailTag}>
            <Text style={styles.detailTagText}>{card.rarity}</Text>
          </View>
          <View style={styles.detailTag}>
            <Text style={styles.detailTagText}>{card.condition}</Text>
          </View>
          <View style={[styles.detailTag, styles.detailTagGrade]}>
            <Text style={styles.detailTagGradeText}>PSA {card.grade}</Text>
          </View>
        </View>

        <View style={styles.sellerCard}>
          <View style={styles.sellerAvatar}>
            <Text style={styles.sellerAvatarText}>U</Text>
          </View>
          <View style={styles.sellerInfo}>
            <Text style={styles.sellerName}>CardMaster99</Text>
            <Text style={styles.sellerMeta}>4.8 - 120 sales</Text>
          </View>
          <Pressable style={styles.chatButton} onPress={NOOP}>
            <Text style={styles.chatButtonIcon}>C</Text>
          </Pressable>
        </View>
      </ScrollView>

      <View style={styles.buyBar}>
        <Pressable style={styles.buyButton} onPress={NOOP}>
          <Text style={styles.buyButtonText}>Buy Now - ${card.price}</Text>
        </Pressable>
      </View>
    </View>
  );
}

function renderScanContent(
  frontUploaded: boolean,
  backUploaded: boolean,
  onUploadFront: () => void,
  onUploadBack: () => void,
  onSubmitGradeCard: () => void,
  canGoBack: boolean,
  onBack: () => void,
  loading: boolean,
  isDark: boolean,
): React.JSX.Element {
  return (
    <ScrollView
      contentContainerStyle={[styles.scanContent, isDark && styles.contentDark]}
      showsVerticalScrollIndicator={false}>
      <PageHeader title="Scan Card" canGoBack={canGoBack} onBack={onBack} isDark={isDark} />

      <View style={styles.scanFrame}>
        <View style={styles.scanInnerFrame}>
          <Text style={styles.scanCameraIcon}>CAM</Text>
          <Text style={styles.scanHint}>Position card in frame</Text>
        </View>
      </View>

      <View style={styles.uploadActionsRow}>
        <Pressable
          style={[styles.uploadButton, frontUploaded && styles.uploadButtonDone]}
          onPress={onUploadFront}>
          <Text style={[styles.uploadButtonText, frontUploaded && styles.uploadButtonTextDone]}>
            {frontUploaded ? 'Front Uploaded' : 'Upload Front'}
          </Text>
        </Pressable>
        <Pressable
          style={[styles.uploadButton, backUploaded && styles.uploadButtonDone]}
          onPress={onUploadBack}>
          <Text style={[styles.uploadButtonText, backUploaded && styles.uploadButtonTextDone]}>
            {backUploaded ? 'Back Uploaded' : 'Upload Back'}
          </Text>
        </Pressable>
      </View>

      <Pressable style={styles.captureButton} onPress={onSubmitGradeCard}>
        <Text style={styles.captureButtonText}>{loading ? 'Submitting...' : 'Capture &amp; Scan'}</Text>
      </Pressable>
    </ScrollView>
  );
}

function renderSellContent(
  title: string,
  onChangeTitle: (value: string) => void,
  setName: string,
  onChangeSetName: (value: string) => void,
  condition: string,
  onChangeCondition: (value: string) => void,
  price: string,
  onChangePrice: (value: string) => void,
  description: string,
  onChangeDescription: (value: string) => void,
  onSubmit: () => void,
  loading: boolean,
  isDark: boolean,
): React.JSX.Element {
  return (
    <ScrollView
      contentContainerStyle={[styles.sellContent, isDark && styles.contentDark]}
      showsVerticalScrollIndicator={false}>
      <View style={styles.sellHeaderRow}>
        <Text style={styles.sellHeaderTitle}>Sell Card</Text>
        <Pressable style={styles.sellBellButton} onPress={NOOP}>
          <Text style={styles.sellBellIcon}>N</Text>
          <View style={styles.sellBellDot} />
        </Pressable>
      </View>

      <View style={styles.sellImageRow}>
        {[0, 1, 2].map((slot) => (
          <Pressable key={slot} style={styles.sellImageBox} onPress={NOOP}>
            <Text style={styles.sellImageIcon}>IMG+</Text>
          </Pressable>
        ))}
      </View>

      <Text style={styles.sellLabel}>Card Title</Text>
      <TextInput
        style={styles.sellInput}
        value={title}
        onChangeText={onChangeTitle}
        placeholder="e.g. Charizard VMAX"
        placeholderTextColor="#8795A7"
      />

      <View style={styles.sellTwoColRow}>
        <View style={styles.sellTwoColItem}>
          <Text style={styles.sellLabel}>Set</Text>
          <TextInput
            style={styles.sellInput}
            value={setName}
            onChangeText={onChangeSetName}
            placeholder="e.g. Shining Fates"
            placeholderTextColor="#8795A7"
          />
        </View>
        <View style={styles.sellTwoColItem}>
          <Text style={styles.sellLabel}>Condition</Text>
          <TextInput
            style={styles.sellInput}
            value={condition}
            onChangeText={onChangeCondition}
            placeholder="e.g. Near Mint"
            placeholderTextColor="#8795A7"
          />
        </View>
      </View>

      <Text style={styles.sellLabel}>Price ($)</Text>
      <TextInput
        style={styles.sellInput}
        value={price}
        onChangeText={onChangePrice}
        placeholder="0.00"
        placeholderTextColor="#8795A7"
        keyboardType="decimal-pad"
      />

      <Text style={styles.sellLabel}>Description</Text>
      <TextInput
        style={styles.sellDescriptionInput}
        value={description}
        onChangeText={onChangeDescription}
        placeholder="Describe your card..."
        placeholderTextColor="#8795A7"
        multiline
        textAlignVertical="top"
      />

      <Pressable style={styles.previewButton} onPress={onSubmit}>
        <Text style={styles.previewButtonText}>{loading ? 'Submitting...' : 'Submit for Grading'}</Text>
      </Pressable>
    </ScrollView>
  );
}

function renderProfileContent({
  fallbackName,
  profile,
  gradeCards,
  profileImageDraft,
  setProfileImageDraft,
  onSaveProfile,
  onRefresh,
  onLogout,
  canGoBack,
  onBack,
  apiMessage,
  apiError,
  apiLoading,
  isDark,
}: {
  fallbackName: string;
  profile: UserProfile | null;
  gradeCards: GradeCard[];
  profileImageDraft: string;
  setProfileImageDraft: (value: string) => void;
  onSaveProfile: () => Promise<void>;
  onRefresh: () => Promise<void>;
  onLogout: () => void;
  canGoBack: boolean;
  onBack: () => void;
  apiMessage: string;
  apiError: string;
  apiLoading: boolean;
  isDark: boolean;
}): React.JSX.Element {
  const menuItems = [
    { icon: 'ORD', label: 'My Orders' },
    { icon: 'SAVE', label: 'Saved Items' },
    { icon: 'ADR', label: 'Addresses' },
    { icon: 'NOTI', label: 'Notifications' },
    { icon: 'SET', label: 'Settings' },
    { icon: 'HELP', label: 'Help & Support' },
  ];

  return (
    <View style={[styles.profileRoot, isDark && styles.profileRootDark]}>
      <View style={styles.profileHeaderRow}>
        {canGoBack ? (
          <Pressable style={styles.pageHeaderSide} onPress={onBack}>
            <Text style={styles.pageHeaderBackText}>{'<'}</Text>
          </Pressable>
        ) : null}
        <Text style={styles.profileTitle}>Profile</Text>
      </View>

      <View style={styles.profileUserCard}>
        <View style={styles.profileAvatar}>
          <Text style={styles.profileAvatarIcon}>U</Text>
        </View>
        <View style={styles.profileUserInfo}>
          <Text style={styles.profileUserName}>
            {profile ? `${profile.firstName} ${profile.lastName}` : fallbackName}
          </Text>
          <Text style={styles.profileUserHandle}>{profile?.email || '@user'}</Text>
        </View>
        <Pressable style={styles.profileEditButton} onPress={() => onRefresh().catch(() => undefined)}>
          <Text style={styles.profileEditText}>Refresh</Text>
        </Pressable>
      </View>

      <TextInput
        style={styles.sellInput}
        value={profileImageDraft}
        onChangeText={setProfileImageDraft}
        placeholder="Profile image URL"
        placeholderTextColor="#8795A7"
      />
      <Pressable style={styles.previewButton} onPress={() => onSaveProfile().catch(() => undefined)}>
        <Text style={styles.previewButtonText}>Upload Profile Image</Text>
      </Pressable>

      <View style={styles.profileStatsRow}>
        <View style={styles.profileStatCard}>
          <Text style={styles.profileStatValue}>{gradeCards.length}</Text>
          <Text style={styles.profileStatLabel}>Cards</Text>
        </View>
        <View style={styles.profileStatCard}>
          <Text style={styles.profileStatValue}>{gradeCards.filter((item) => item.status === 'graded').length}</Text>
          <Text style={styles.profileStatLabel}>Graded</Text>
        </View>
        <View style={styles.profileStatCard}>
          <Text style={styles.profileStatValue}>{profile?.emailVerified ? 'Y' : 'N'}</Text>
          <Text style={styles.profileStatLabel}>Verified</Text>
        </View>
      </View>

      <View style={styles.profileMenuList}>
        {menuItems.map((item) => (
          <Pressable key={item.label} style={styles.profileMenuItem} onPress={NOOP}>
            <View style={styles.profileMenuLeft}>
              <Text style={styles.profileMenuIcon}>{item.icon}</Text>
              <Text style={styles.profileMenuText}>{item.label}</Text>
            </View>
            <Text style={styles.profileMenuArrow}>&gt;</Text>
          </Pressable>
        ))}
      </View>

      {!!apiMessage ? <Text style={styles.successText}>{apiMessage}</Text> : null}
      {!!apiError ? <Text style={styles.errorText}>{apiError}</Text> : null}
      {apiLoading ? <Text style={styles.profileMenuText}>Loading...</Text> : null}

      <Pressable style={styles.profileLogoutRow} onPress={onLogout}>
        <Text style={styles.profileLogoutIcon}>OUT</Text>
        <Text style={styles.profileLogoutText}>Log Out</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  adminRoot: {
    flex: 1,
    backgroundColor: '#ECEEF2',
  },
  adminRootDark: {
    backgroundColor: '#0E1621',
  },
  adminScroll: {
    flex: 1,
  },
  adminContent: {
    paddingHorizontal: 14,
    paddingTop: 14,
    paddingBottom: 118,
  },
  adminTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  adminBackButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  adminBackText: {
    color: '#1B2736',
    fontSize: 24,
    fontWeight: '800',
    lineHeight: 26,
  },
  adminHeaderTitle: {
    color: '#212934',
    fontSize: 34,
    lineHeight: 38,
    letterSpacing: -0.3,
    fontWeight: '800',
  },
  adminStatsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 10,
    marginBottom: 16,
  },
  adminStatCard: {
    width: '49%',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#DEE3EA',
    backgroundColor: '#F3F5F8',
    paddingHorizontal: 12,
    paddingTop: 10,
    paddingBottom: 12,
  },
  adminStatTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  adminStatIconWrap: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#DCEBF8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  adminStatIconText: {
    color: '#0A95E0',
    fontSize: 9,
    fontWeight: '700',
  },
  adminStatChangeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  positiveText: {
    color: '#17A95A',
  },
  negativeText: {
    color: '#E45858',
  },
  adminStatValue: {
    color: '#061430',
    fontSize: 28,
    lineHeight: 30,
    fontWeight: '800',
  },
  adminStatLabel: {
    color: '#4A5B71',
    fontSize: 13,
    marginTop: 1,
  },
  adminSectionTitle: {
    color: '#142236',
    fontSize: 26,
    lineHeight: 30,
    letterSpacing: -0.2,
    fontWeight: '800',
    marginBottom: 10,
  },
  adminActivityList: {
    rowGap: 8,
  },
  adminActivityRow: {
    height: 46,
    borderWidth: 1,
    borderColor: '#DEE3EA',
    borderRadius: 12,
    backgroundColor: '#F5F7FA',
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  adminActivityLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    paddingRight: 8,
  },
  adminActivityDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#149EE8',
    marginRight: 10,
  },
  adminActivityText: {
    color: '#182435',
    fontSize: 13,
    flex: 1,
  },
  adminActivityTime: {
    color: '#5B6B7E',
    fontSize: 12,
  },
  adminLogoutButton: {
    marginTop: 16,
    alignSelf: 'center',
    borderRadius: 10,
    backgroundColor: '#149EE8',
    paddingHorizontal: 18,
    paddingVertical: 9,
  },
  adminLogoutText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  adminListingsTitle: {
    color: '#1D2530',
    fontSize: 34,
    lineHeight: 38,
    letterSpacing: -0.3,
    fontWeight: '800',
  },
  adminListingsList: {
    rowGap: 12,
  },
  adminListingCard: {
    minHeight: 78,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#D9DFE7',
    backgroundColor: '#F2F4F7',
    paddingHorizontal: 12,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
  },
  adminListingImage: {
    width: 44,
    height: 44,
    borderRadius: 10,
    backgroundColor: '#E2E7EE',
  },
  adminListingCenter: {
    flex: 1,
    paddingHorizontal: 10,
  },
  adminListingName: {
    color: '#0C1829',
    fontSize: 17,
    lineHeight: 20,
    letterSpacing: -0.1,
    fontWeight: '800',
  },
  adminListingSeller: {
    color: '#4A5D73',
    fontSize: 13,
    marginTop: 2,
  },
  adminListingBadge: {
    alignSelf: 'flex-start',
    marginTop: 5,
    borderWidth: 1,
    borderColor: '#CBD3DD',
    borderRadius: 999,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  adminListingBadgeText: {
    color: '#243244',
    fontSize: 10,
    fontWeight: '600',
  },
  adminListingActionColumn: {
    flexDirection: 'row',
    alignItems: 'center',
    columnGap: 8,
  },
  adminListingActionButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  adminApproveButton: {
    backgroundColor: '#DCEEE4',
  },
  adminRejectButton: {
    backgroundColor: '#F7E9E9',
  },
  adminApproveButtonText: {
    color: '#24A35E',
    fontSize: 14,
    fontWeight: '700',
  },
  adminRejectButtonText: {
    color: '#EA6464',
    fontSize: 16,
    lineHeight: 17,
    fontWeight: '700',
  },
  adminSimpleHeader: {
    height: 44,
    marginHorizontal: -14,
    paddingHorizontal: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#D8DCE3',
    justifyContent: 'center',
    marginBottom: 12,
  },
  adminSimpleHeaderTitle: {
    color: '#1C2531',
    fontSize: 31,
    fontWeight: '700',
  },
  adminSimpleList: {
    rowGap: 10,
  },
  adminSimpleCard: {
    minHeight: 86,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#D7DCE4',
    backgroundColor: '#F4F6F8',
    paddingHorizontal: 12,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
  },
  adminSimpleCardImage: {
    width: 52,
    height: 52,
    borderRadius: 12,
    backgroundColor: '#DEE3E9',
  },
  adminSimpleCardMiddle: {
    flex: 1,
    paddingHorizontal: 10,
  },
  adminSimpleCardTitle: {
    color: '#101A28',
    fontSize: 23,
    lineHeight: 26,
    fontWeight: '700',
  },
  adminSimpleCardMeta: {
    color: '#50627A',
    fontSize: 13,
    marginTop: 1,
  },
  adminSimpleCardDate: {
    color: '#50627A',
    fontSize: 13,
    marginTop: 1,
  },
  adminSimpleCardRight: {
    alignItems: 'flex-end',
    justifyContent: 'center',
    minWidth: 78,
  },
  adminStatusPill: {
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  adminStatusPillSuccess: {
    backgroundColor: '#DCEFE2',
  },
  adminStatusPillWarning: {
    backgroundColor: '#FCECCF',
  },
  adminStatusPillNeutral: {
    backgroundColor: '#E6EBF1',
  },
  adminStatusPillInfo: {
    backgroundColor: '#D9F2FE',
  },
  adminStatusPillText: {
    fontSize: 11,
    fontWeight: '700',
  },
  adminStatusPillTextSuccess: {
    color: '#1EA85D',
  },
  adminStatusPillTextWarning: {
    color: '#F39C12',
  },
  adminStatusPillTextNeutral: {
    color: '#7A8DA3',
  },
  adminStatusPillTextInfo: {
    color: '#0997E6',
  },
  adminResultText: {
    color: '#111D2D',
    fontSize: 17,
    marginTop: 5,
    fontWeight: '700',
  },
  adminOrderPrice: {
    color: '#0898E8',
    fontSize: 22,
    lineHeight: 24,
    fontWeight: '700',
    marginBottom: 5,
  },
  adminUserCard: {
    minHeight: 92,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#D7DCE4',
    backgroundColor: '#F4F6F8',
    paddingHorizontal: 12,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
  },
  adminUserAvatar: {
    width: 52,
    height: 52,
    borderRadius: 14,
    backgroundColor: '#DCEAF3',
    alignItems: 'center',
    justifyContent: 'center',
  },
  adminUserAvatarText: {
    color: '#0398E9',
    fontSize: 14,
    fontWeight: '700',
  },
  adminUserInfo: {
    flex: 1,
    marginLeft: 10,
  },
  adminUserName: {
    color: '#102035',
    fontSize: 24,
    lineHeight: 26,
    fontWeight: '700',
  },
  adminUserMeta: {
    color: '#49607D',
    fontSize: 14,
    marginTop: 2,
  },
  adminUserStatusWrap: {
    alignItems: 'flex-end',
    minWidth: 70,
  },
  adminUserStatusText: {
    color: '#415A78',
    fontSize: 14,
    marginBottom: 5,
  },
  adminToggleTrack: {
    width: 48,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#D9DEE6',
    padding: 3,
    justifyContent: 'center',
  },
  adminToggleTrackEnabled: {
    backgroundColor: '#1BA4E8',
  },
  adminToggleKnob: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#EFF2F6',
  },
  adminToggleKnobEnabled: {
    alignSelf: 'flex-end',
    backgroundColor: '#FFFFFF',
  },
  adminSettingsSectionTitle: {
    color: '#49607D',
    fontSize: 13,
    letterSpacing: 0.6,
    fontWeight: '700',
    marginBottom: 7,
    marginTop: 6,
    marginLeft: 2,
  },
  adminSettingsGroup: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#D7DCE4',
    backgroundColor: '#F4F6F8',
    overflow: 'hidden',
    marginBottom: 14,
  },
  adminSettingsRow: {
    minHeight: 58,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  adminSettingsLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  adminSettingsIcon: {
    width: 24,
    color: '#546983',
    fontSize: 12,
    fontWeight: '700',
  },
  adminSettingsLabel: {
    color: '#08172A',
    fontSize: 18,
    fontWeight: '500',
  },
  adminSettingsDivider: {
    height: 1,
    backgroundColor: '#D7DDE5',
    marginLeft: 12,
  },
  adminSettingsValue: {
    color: '#4F617A',
    fontSize: 15,
    fontWeight: '500',
  },
  adminSettingsArrow: {
    color: '#74859A',
    fontSize: 18,
    fontWeight: '700',
  },
  adminPasswordRoot: {
    marginHorizontal: -14,
    marginTop: -14,
    minHeight: 760,
    backgroundColor: '#ECEEF2',
  },
  adminPasswordHeader: {
    height: 68,
    borderBottomWidth: 1,
    borderBottomColor: '#D7DCE4',
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
  },
  adminPasswordBackButton: {
    width: 26,
    height: 26,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  adminPasswordBackText: {
    color: '#2A333F',
    fontSize: 24,
    lineHeight: 24,
  },
  adminPasswordHeaderTitle: {
    color: '#202932',
    fontSize: 31,
    fontWeight: '600',
  },
  adminPasswordContent: {
    paddingHorizontal: 18,
    paddingTop: 14,
  },
  adminPasswordLabel: {
    color: '#0D1C2E',
    fontSize: 19,
    fontWeight: '500',
    marginBottom: 8,
    marginTop: 10,
  },
  adminPasswordInput: {
    height: 64,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#D2D9E2',
    backgroundColor: '#EDF0F4',
    paddingHorizontal: 14,
    color: '#1D2939',
    fontSize: 16,
    marginBottom: 8,
  },
  adminPasswordUpdateButton: {
    height: 52,
    borderRadius: 14,
    marginTop: 14,
    backgroundColor: '#1187D8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  adminPasswordUpdateText: {
    color: '#FFFFFF',
    fontSize: 26,
    lineHeight: 28,
    fontWeight: '700',
  },
  adminPlaceholderWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 80,
  },
  adminPlaceholderTitle: {
    color: '#1A2739',
    fontSize: 20,
    fontWeight: '800',
  },
  adminPlaceholderText: {
    color: '#5E6F83',
    fontSize: 13,
    marginTop: 6,
  },
  adminBottomBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 64,
    backgroundColor: '#00AFF0',
    borderTopWidth: 1,
    borderTopColor: '#00AFF0',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingHorizontal: 4,
  },
  adminTabItem: {
    alignItems: 'center',
    width: 50,
    gap: 2,
  },
  adminTabIcon: {
    color: '#FFFFFF',
    fontSize: 8,
    fontWeight: '700',
  },
  adminTabIconActive: {
    color: '#FFFFFF',
  },
  adminTabLabel: {
    color: '#FFFFFF',
    fontSize: 9,
  },
  adminTabLabelActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  root: {
    flex: 1,
    backgroundColor: '#F1F3F6',
  },
  rootDark: {
    backgroundColor: '#101922',
  },
  pageHeaderRow: {
    height: 36,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  pageHeaderSide: {
    width: 30,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pageHeaderSideDisabled: {
    opacity: 0.35,
  },
  pageHeaderBackText: {
    color: '#1C2733',
    fontSize: 20,
    fontWeight: '800',
  },
  pageHeaderBackTextDark: {
    color: '#DCE6F5',
  },
  pageHeaderTitle: {
    color: '#2D333A',
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: -0.4,
  },
  pageHeaderTitleDark: {
    color: '#E5EDF8',
  },
  content: {
    paddingHorizontal: 10,
    paddingTop: 8,
    paddingBottom: 110,
  },
  contentDark: {
    backgroundColor: '#101922',
  },
  bellIcon: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1C2733',
  },
  bellDot: {
    position: 'absolute',
    right: 4,
    top: 5,
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#FF4A4A',
  },
  quickRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  quickItem: {
    alignItems: 'center',
    width: 62,
  },
  quickIconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  quickIcon: {
    fontSize: 10,
    fontWeight: '700',
    color: '#1C2733',
  },
  quickLabel: {
    fontSize: 12,
    color: '#2C333A',
    fontWeight: '500',
  },
  sectionHeadingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  sectionHeading: {
    fontSize: 30,
    lineHeight: 34,
    fontWeight: '700',
    color: '#141A22',
  },
  sectionLink: {
    color: '#1399EB',
    fontSize: 20,
    fontWeight: '500',
  },
  cardRow: {
    gap: 10,
    paddingRight: 10,
  },
  productCard: {
    width: 176,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#DCE2E9',
  },
  trendingCard: {
    width: 292,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#DCE2E9',
  },
  badgeRow: {
    position: 'absolute',
    top: 6,
    left: 6,
    right: 6,
    zIndex: 2,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  hotBadge: {
    backgroundColor: '#F04A43',
    borderRadius: 10,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  hotBadgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '700',
  },
  priceBadge: {
    backgroundColor: '#FFC531',
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  priceBadgeText: {
    color: '#242424',
    fontSize: 10,
    fontWeight: '700',
  },
  productImage: {
    width: '100%',
    height: 160,
    backgroundColor: '#CBD5E1',
  },
  trendingImage: {
    width: '100%',
    height: 150,
    backgroundColor: '#CBD5E1',
  },
  productInfo: {
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  productName: {
    color: '#1D2430',
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 4,
  },
  productMeta: {
    color: '#65778C',
    fontSize: 12,
    marginBottom: 4,
  },
  productPrice: {
    color: '#0E98EA',
    fontSize: 28,
    fontWeight: '700',
  },
  divider: {
    marginVertical: 12,
    width: 180,
    height: 3,
    backgroundColor: '#B7BCC4',
    borderRadius: 2,
  },
  trendingTitle: {
    fontSize: 31,
    fontWeight: '700',
    color: '#1C222B',
    marginBottom: 8,
  },
  marketContent: {
    paddingHorizontal: 10,
    paddingTop: 8,
    paddingBottom: 110,
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  searchBox: {
    flex: 1,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#F3F6FA',
    borderWidth: 1,
    borderColor: '#D4DEE8',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
  },
  searchIcon: {
    fontSize: 12,
    fontWeight: '700',
    color: '#70849A',
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    color: '#1D2430',
    fontSize: 16,
    paddingVertical: 0,
  },
  filterButton: {
    marginLeft: 8,
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#16A0EC',
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterIcon: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  filterChipsRow: {
    paddingRight: 8,
    paddingBottom: 8,
    gap: 8,
  },
  filterChip: {
    height: 30,
    borderRadius: 15,
    paddingHorizontal: 12,
    backgroundColor: '#E8EDF3',
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterChipActive: {
    backgroundColor: '#159EEA',
  },
  filterChipText: {
    color: '#61758B',
    fontSize: 12,
    fontWeight: '600',
  },
  filterChipTextActive: {
    color: '#FFFFFF',
  },
  marketGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  marketCard: {
    width: '49%',
    borderRadius: 14,
    overflow: 'hidden',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DCE2E9',
    marginBottom: 10,
  },
  marketImage: {
    width: '100%',
    height: 192,
    backgroundColor: '#CBD5E1',
  },
  marketInfo: {
    paddingHorizontal: 8,
    paddingVertical: 8,
  },
  marketName: {
    color: '#1D2430',
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 2,
  },
  marketMeta: {
    color: '#65778C',
    fontSize: 11,
    marginBottom: 6,
  },
  marketPriceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  marketPrice: {
    color: '#0E98EA',
    fontSize: 28,
    fontWeight: '700',
  },
  scanContent: {
    paddingHorizontal: 10,
    paddingTop: 8,
    paddingBottom: 96,
  },
  scanFrame: {
    borderRadius: 16,
    backgroundColor: '#2B355D',
    padding: 12,
    marginTop: 12,
  },
  scanInnerFrame: {
    height: 250,
    borderRadius: 12,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: '#1FB2FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scanCameraIcon: {
    color: '#96A5BA',
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 10,
  },
  scanHint: {
    color: '#E5EEF9',
    fontSize: 12,
    fontWeight: '500',
  },
  uploadActionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
    marginTop: 18,
  },
  uploadButton: {
    flex: 1,
    height: 42,
    borderRadius: 12,
    backgroundColor: '#EEF4FB',
    borderWidth: 1,
    borderColor: '#C8D6E5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  uploadButtonDone: {
    backgroundColor: '#DFF5E9',
    borderColor: '#67C58F',
  },
  uploadButtonText: {
    color: '#2A3B4E',
    fontSize: 13,
    fontWeight: '700',
  },
  uploadButtonTextDone: {
    color: '#17683A',
  },
  captureButton: {
    marginTop: 14,
    height: 50,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1297E8',
    marginHorizontal: 38,
  },
  captureButtonText: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '800',
  },
  conditionBadge: {
    backgroundColor: '#EFF1F4',
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  conditionText: {
    color: '#1C2430',
    fontSize: 10,
    fontWeight: '600',
  },
  detailRoot: {
    flex: 1,
    backgroundColor: '#F1F3F6',
  },
  detailContent: {
    paddingHorizontal: 10,
    paddingTop: 8,
    paddingBottom: 100,
  },
  detailTopBar: {
    height: 34,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  detailTopActions: {
    flexDirection: 'row',
    gap: 8,
  },
  detailTopButton: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  detailTopIcon: {
    color: '#192332',
    fontSize: 20,
    fontWeight: '700',
  },
  detailImage: {
    width: '100%',
    height: 326,
    borderRadius: 24,
    backgroundColor: '#CBD5E1',
    marginBottom: 12,
  },
  detailNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 2,
  },
  detailName: {
    color: '#121C2D',
    fontSize: 34,
    fontWeight: '800',
    flex: 1,
    marginRight: 10,
  },
  detailPrice: {
    color: '#0E98EA',
    fontSize: 40,
    fontWeight: '800',
  },
  detailSet: {
    color: '#6C8096',
    fontSize: 24,
    marginBottom: 10,
  },
  detailTagsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  detailTag: {
    backgroundColor: '#F2F4F7',
    borderWidth: 1,
    borderColor: '#D9E3ED',
    borderRadius: 14,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  detailTagText: {
    color: '#182231',
    fontSize: 12,
    fontWeight: '600',
  },
  detailTagGrade: {
    backgroundColor: '#FFC531',
    borderColor: '#FFC531',
  },
  detailTagGradeText: {
    color: '#161616',
    fontSize: 12,
    fontWeight: '700',
  },
  sellerCard: {
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DFE5EC',
    paddingHorizontal: 10,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
  },
  sellerAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#EEF2F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sellerAvatarText: {
    color: '#6A7E95',
    fontWeight: '700',
    fontSize: 12,
  },
  sellerInfo: {
    flex: 1,
    marginLeft: 10,
  },
  sellerName: {
    color: '#0E1A2B',
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 2,
  },
  sellerMeta: {
    color: '#6C8096',
    fontSize: 11,
    fontWeight: '500',
  },
  chatButton: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: '#D7E0EA',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F8FAFC',
  },
  chatButtonIcon: {
    color: '#5D6F84',
    fontSize: 14,
  },
  buyBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#F6F8FB',
    borderTopWidth: 1,
    borderColor: '#DDE5ED',
    paddingHorizontal: 10,
    paddingTop: 12,
    paddingBottom: 12,
  },
  buyButton: {
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1297E8',
  },
  buyButtonText: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '800',
  },
  placeholderRoot: {
    flex: 1,
    paddingHorizontal: 10,
    paddingTop: 8,
    paddingBottom: 70,
  },
  placeholderHeaderWrap: {
    marginBottom: 6,
  },
  placeholderText: {
    color: '#6B7D92',
    fontSize: 14,
    marginTop: 8,
  },
  profileRoot: {
    flex: 1,
    paddingHorizontal: 12,
    paddingTop: 0,
    paddingBottom: 90,
  },
  profileRootDark: {
    backgroundColor: '#101922',
  },
  profileHeaderRow: {
    height: 34,
    justifyContent: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#D7DEE8',
    marginHorizontal: -12,
    paddingHorizontal: 12,
    marginBottom: 12,
  },
  profileTitle: {
    color: '#1E2735',
    fontSize: 29,
    fontWeight: '700',
  },
  profileUserCard: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#D8E0EA',
    backgroundColor: '#F7F9FC',
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  profileAvatar: {
    width: 58,
    height: 58,
    borderRadius: 14,
    backgroundColor: '#D9EDF9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileAvatarIcon: {
    color: '#0698EA',
    fontSize: 16,
    fontWeight: '700',
  },
  profileUserInfo: {
    flex: 1,
    marginLeft: 10,
  },
  profileUserName: {
    color: '#121D2E',
    fontSize: 26,
    fontWeight: '700',
    marginBottom: 2,
  },
  profileUserHandle: {
    color: '#4A5C73',
    fontSize: 16,
  },
  profileEditButton: {
    height: 26,
    borderRadius: 13,
    backgroundColor: '#D6EDFC',
    paddingHorizontal: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileEditText: {
    color: '#0F99EB',
    fontSize: 12,
    fontWeight: '700',
  },
  profileStatsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  profileStatCard: {
    width: '31.8%',
    height: 66,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#D9E1EB',
    backgroundColor: '#F8FAFC',
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileStatValue: {
    color: '#101C2E',
    fontSize: 32,
    fontWeight: '700',
    lineHeight: 32,
  },
  profileStatLabel: {
    color: '#52667D',
    fontSize: 13,
    marginTop: 2,
  },
  profileMenuList: {
    marginTop: 4,
  },
  profileMenuItem: {
    height: 42,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  profileMenuLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  profileMenuIcon: {
    width: 28,
    color: '#5A6F88',
    fontSize: 10,
    fontWeight: '700',
  },
  profileMenuText: {
    color: '#1A2637',
    fontSize: 16,
    fontWeight: '500',
  },
  profileMenuArrow: {
    color: '#6B7F95',
    fontSize: 16,
    fontWeight: '700',
  },
  profileLogoutRow: {
    marginTop: 8,
    height: 36,
    flexDirection: 'row',
    alignItems: 'center',
  },
  profileLogoutIcon: {
    width: 28,
    color: '#FC4A4A',
    fontSize: 10,
    fontWeight: '700',
  },
  profileLogoutText: {
    color: '#FC4A4A',
    fontSize: 16,
    fontWeight: '500',
  },
  sellContent: {
    paddingHorizontal: 12,
    paddingTop: 8,
    paddingBottom: 110,
  },
  sellHeaderRow: {
    height: 36,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  sellHeaderTitle: {
    color: '#1D2530',
    fontSize: 30,
    fontWeight: '700',
  },
  sellBellButton: {
    width: 30,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sellBellIcon: {
    color: '#1D2530',
    fontSize: 16,
    fontWeight: '700',
  },
  sellBellDot: {
    position: 'absolute',
    top: 6,
    right: 3,
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#FF4A4A',
  },
  sellImageRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  sellImageBox: {
    width: '31.5%',
    aspectRatio: 1,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#D0D8E2',
    borderStyle: 'dashed',
    backgroundColor: '#F4F6F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sellImageIcon: {
    color: '#6E7E93',
    fontSize: 11,
    fontWeight: '700',
  },
  sellLabel: {
    color: '#1F2B3B',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 6,
  },
  sellInput: {
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#CAD3DE',
    backgroundColor: '#F4F6F9',
    paddingHorizontal: 12,
    color: '#1A2432',
    fontSize: 16,
    marginBottom: 12,
  },
  sellTwoColRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  sellTwoColItem: {
    flex: 1,
  },
  sellDescriptionInput: {
    minHeight: 94,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#CAD3DE',
    backgroundColor: '#F4F6F9',
    paddingHorizontal: 12,
    paddingTop: 12,
    color: '#1A2432',
    fontSize: 14,
    marginBottom: 18,
  },
  previewButton: {
    height: 44,
    borderRadius: 14,
    backgroundColor: '#159EEA',
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewButtonText: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '700',
  },
  bottomBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    height: 72,
    backgroundColor: '#00AFF0',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    borderTopWidth: 1,
    borderColor: '#00AFF0',
    paddingHorizontal: 10,
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  bottomBarDark: {
    backgroundColor: '#0A79A8',
    borderColor: '#0A79A8',
  },
  tabItem: {
    width: 58,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  tabIcon: {
    fontSize: 12,
    color: '#FFFFFF',
    fontWeight: '700',
  },
  tabIconActive: {
    color: '#FFFFFF',
  },
  tabLabel: {
    fontSize: 10,
    color: '#FFFFFF',
  },
  tabLabelActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  scanTabSlot: {
    width: 64,
    alignItems: 'center',
    marginTop: -22,
  },
  scanButton: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#31ADEE',
    borderWidth: 4,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 2,
    shadowColor: '#178BCB',
    shadowOpacity: 0.3,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 5,
  },
  scanButtonActive: {
    backgroundColor: '#1297E8',
  },
  scanIcon: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  successText: {
    marginTop: 10,
    color: '#0F6A3F',
    fontWeight: '600',
    fontSize: 14,
  },
  errorText: {
    marginTop: 10,
    color: '#B42318',
    fontWeight: '600',
    fontSize: 14,
  },
});
