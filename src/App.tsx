import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig } from 'framer-motion';
import { onAuthStateChanged, User } from 'firebase/auth';
import { auth } from './firebase';
import {
  cancelBookingInFirestore,
  clearAiChatsInFirestore,
  createBookingInFirestore,
  deleteAddressFromFirestore,
  deleteAiChatEntryFromFirestore,
  deleteSearchHistoryFromFirestore,
  reloadCurrentUser,
  resendVerificationEmail,
  saveAddressToFirestore,
  saveAiChatEntryToFirestore,
  saveSearchHistoryToFirestore,
  sendPasswordReset,
  signInWithEmail,
  signInWithGooglePopup,
  signOutGoogle,
  signUpWithEmail,
  submitContactMessageToFirestore,
  submitReviewToFirestore,
  subscribeAiChats,
  subscribePublicReviews,
  subscribeSavedAddresses,
  subscribeSearchHistory,
  subscribeSlotLocks,
  subscribeUserBookings,
  subscribeUserProfile,
  upsertUserProfile,
} from './services/firestoreMarketplace';
import {
  submitRentalDisputeInFirestore,
  submitRentalReportInFirestore,
  submitRentalReviewInFirestore,
  subscribeRentalBookingsForUser,
  subscribeRentalItems,
  subscribeRentalReviews,
  subscribeResidentVerification,
  updateRentalBookingInFirestore,
  updateRentalDisputeInFirestore,
  upsertRentalItemInFirestore,
  upsertResidentVerificationInFirestore,
  createRentalBookingInFirestore,
  deleteRentalItemInFirestore,
} from './services/firestoreRentals';
import { AiConciergeModal } from './components/AiConciergeModal';
import { CategoryQuickBar } from './components/CategoryQuickBar';
import { FloatingAiLauncher } from './components/FloatingAiLauncher';
import { Footer } from './components/Footer';
import { MobileBottomNav } from './components/MobileBottomNav';
import { PageTransition } from './components/MotionPrimitives';
import { Navbar } from './components/Navbar';
import { PageContextBar } from './components/PageContextBar';
import { AuthPage } from './pages/AuthPage';
import { BookingPage } from './pages/BookingPage';
import { CommunityRentalsPage } from './pages/CommunityRentalsPage';
import { CustomerDashboardPage } from './pages/CustomerDashboardPage';
import { ExploreServicesPage } from './pages/ExploreServicesPage';
import { FindProfessionalsPage } from './pages/FindProfessionalsPage';
import { HomePage } from './pages/HomePage';
import { ProfessionalProfilePage } from './pages/ProfessionalProfilePage';
import { RentalDetailPage } from './pages/RentalDetailPage';
import { ServiceDetailPage } from './pages/ServiceDetailPage';
import { SurveyPage } from './pages/SurveyPage';
import {
  AboutPage,
  ContactPage,
  HowItWorksPage,
  LegalPage,
} from './pages/StaticPages';
import { SERVICES } from './data/services';
import {
  AiChatEntry,
  BookingRecord,
  BusinessContactConfig,
  CustomerAccount,
  DashboardTab,
  DemoReview,
  PageRoute,
  PendingBookingDraft,
  Professional,
  RentalBooking,
  RentalCategorySlug,
  RentalDispute,
  RentalItem,
  RentalReport,
  RentalReview,
  ResidentVerificationProfile,
  SavedAddress,
  SearchHistoryEntry,
  SlotLockRecord,
} from './types/marketplace';
import {
  DEFAULT_ACCOUNT,
  DEFAULT_RESIDENT_VERIFICATION,
  loadContactConfig,
  loadCustomerReviews,
  loadRentalBookings,
  loadRentalDisputes,
  loadRentalItems,
  loadRentalReports,
  loadRentalReviews,
  loadResidentVerification,
  loadSavedRentalIds,
  saveContactConfig,
  saveCustomerReviews,
  saveRentalBookings,
  saveRentalDisputes,
  saveRentalItems,
  saveRentalReports,
  saveRentalReviews,
  saveResidentVerification,
  saveSavedRentalIds,
} from './utils/storage';

function parseHashRoute(): PageRoute {
  const raw = window.location.hash.replace(/^#/, '');
  if (!raw || raw === 'home') return { name: 'home' };
  if (raw === 'services') return { name: 'services' };
  if (raw.startsWith('service/')) return { name: 'service-detail', slug: raw.slice('service/'.length) };
  if (raw === 'professionals') return { name: 'professionals' };
  if (raw.startsWith('professional/')) return { name: 'professional-profile', id: raw.slice('professional/'.length) };
  if (raw === 'book') return { name: 'book' };
  if (raw === 'how-it-works') return { name: 'how-it-works' };
  if (raw === 'about') return { name: 'about' };
  if (raw === 'contact') return { name: 'contact' };
  if (raw === 'account') return { name: 'account', tab: 'bookings' };
  if (raw.startsWith('account/')) {
    return {
      name: 'account',
      tab: (raw.slice('account/'.length) as DashboardTab) || 'bookings',
    };
  }
  if (raw === 'login') return { name: 'login' };
  if (raw === 'signup') return { name: 'signup' };
  if (raw === 'reset-password') return { name: 'reset-password' };
  if (raw === 'privacy') return { name: 'privacy' };
  if (raw === 'terms') return { name: 'terms' };
  if (raw === 'rentals') return { name: 'rentals' };
  if (raw.startsWith('rentals/')) {
    return { name: 'rentals', category: raw.slice('rentals/'.length) as RentalCategorySlug };
  }
  if (raw.startsWith('rental/')) {
    return { name: 'rental-detail', id: raw.slice('rental/'.length) };
  }
  if (raw === 'survey') return { name: 'survey' };
  return { name: 'home' };
}

function routeToHash(r: PageRoute): string {
  switch (r.name) {
    case 'home':
      return '#home';
    case 'services':
      return '#services';
    case 'service-detail':
      return `#service/${r.slug}`;
    case 'professionals':
      return '#professionals';
    case 'professional-profile':
      return `#professional/${r.id}`;
    case 'book':
      return '#book';
    case 'how-it-works':
      return '#how-it-works';
    case 'about':
      return '#about';
    case 'contact':
      return '#contact';
    case 'account':
      return r.tab && r.tab !== 'bookings' ? `#account/${r.tab}` : '#account';
    case 'login':
      return '#login';
    case 'signup':
      return '#signup';
    case 'reset-password':
      return '#reset-password';
    case 'privacy':
      return '#privacy';
    case 'terms':
      return '#terms';
    case 'rentals':
      return r.category ? `#rentals/${r.category}` : '#rentals';
    case 'rental-detail':
      return `#rental/${r.id}`;
    case 'survey':
      return '#survey';
  }
}

export default function App() {
  const [route, setRoute] = useState<PageRoute>(() => parseHashRoute());
  const [navSeq, setNavSeq] = useState(0);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);

  const [cloudBookings, setCloudBookings] = useState<BookingRecord[]>([]);
  const [cloudSlotLocks, setCloudSlotLocks] = useState<SlotLockRecord[]>([]);
  const [localReviews, setLocalReviews] = useState<DemoReview[]>(() => loadCustomerReviews());
  const [cloudReviews, setCloudReviews] = useState<DemoReview[]>([]);

  const [savedProIds, setSavedProIds] = useState<string[]>([]);
  const [savedServiceSlugs, setSavedServiceSlugs] = useState<string[]>([]);
  const [savedAddresses, setSavedAddresses] = useState<SavedAddress[]>([]);
  const [aiChats, setAiChats] = useState<AiChatEntry[]>([]);
  const [pendingBookingDraft, setPendingBookingDraft] =
    useState<PendingBookingDraft | null>(null);
  const [account, setAccount] = useState<CustomerAccount>(DEFAULT_ACCOUNT);
  const [contactConfig, setContactConfig] = useState<BusinessContactConfig>(() =>
    loadContactConfig()
  );

  // Community Rentals State
  const [localRentalItems, setLocalRentalItems] = useState<RentalItem[]>(() =>
    loadRentalItems()
  );
  const [cloudRentalItems, setCloudRentalItems] = useState<RentalItem[]>([]);
  const [localRentalBookings, setLocalRentalBookings] = useState<RentalBooking[]>(() =>
    loadRentalBookings()
  );
  const [cloudRenterBookings, setCloudRenterBookings] = useState<RentalBooking[]>([]);
  const [cloudOwnerBookings, setCloudOwnerBookings] = useState<RentalBooking[]>([]);
  const [savedRentalIds, setSavedRentalIds] = useState<string[]>(() =>
    loadSavedRentalIds()
  );
  const [residentProfile, setResidentProfile] = useState<ResidentVerificationProfile>(
    () => loadResidentVerification()
  );
  const [localRentalReviews, setLocalRentalReviews] = useState<RentalReview[]>(() =>
    loadRentalReviews()
  );
  const [cloudRentalReviews, setCloudRentalReviews] = useState<RentalReview[]>([]);
  const [rentalReports, setRentalReports] = useState<RentalReport[]>(() =>
    loadRentalReports()
  );
  const [rentalDisputes, setRentalDisputes] = useState<RentalDispute[]>(() =>
    loadRentalDisputes()
  );
  const [cloudSearchHistory, setCloudSearchHistory] = useState<SearchHistoryEntry[]>([]);

  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      const saved = window.localStorage.getItem('kaamify_theme');
      const resolved = saved === 'dark' ? 'dark' : 'light';
      if (typeof document !== 'undefined') {
        document.documentElement.classList.toggle('dark', resolved === 'dark');
      }
      return resolved;
    } catch {
      return 'light';
    }
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    try {
      window.localStorage.setItem('kaamify_theme', theme);
    } catch {
      // Ignore storage quota errors
    }
  }, [theme]);

  const [aiModalOpen, setAiModalOpen] = useState(false);
  const [aiInitialQuery, setAiInitialQuery] = useState('');
  const [aiAutoRun, setAiAutoRun] = useState(false);

  const resolveAuthMode = (user: User): CustomerAccount['authMode'] => {
    const hasGoogle = user.providerData.some((p) => p.providerId === 'google.com');
    return hasGoogle ? 'firebase-google' : 'firebase-email';
  };

  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
      setAuthReady(true);
      if (user) {
        setAccount((prev) => ({
          ...prev,
          id: user.uid,
          name: user.displayName || prev.name || user.email?.split('@')[0] || 'Kaamify Member',
          email: user.email || prev.email,
          photoURL: user.photoURL || undefined,
          emailVerified: user.emailVerified,
          isSignedIn: true,
          authMode: resolveAuthMode(user),
          isPrototype: false,
        }));
      } else {
        setAccount(DEFAULT_ACCOUNT);
        setSavedProIds([]);
        setSavedServiceSlugs([]);
        setSavedAddresses([]);
        setAiChats([]);
        setCloudBookings([]);
        setCloudSearchHistory([]);
        setCloudRenterBookings([]);
        setCloudOwnerBookings([]);
        setResidentProfile(DEFAULT_RESIDENT_VERIFICATION);
      }
    });
    return () => unsubAuth();
  }, []);

  useEffect(() => {
    if (!authReady || !firebaseUser) {
      setCloudReviews([]);
      setCloudSlotLocks([]);
      setCloudRentalItems([]);
      setCloudRentalReviews([]);
      return;
    }
    const unsubReviews = subscribePublicReviews((items) => {
      setCloudReviews(items);
    });
    const unsubLocks = subscribeSlotLocks((locks) => {
      setCloudSlotLocks(locks);
    });
    const unsubRentalItems = subscribeRentalItems((items) => {
      setCloudRentalItems(items);
    });
    const unsubRentalReviews = subscribeRentalReviews((revs) => {
      setCloudRentalReviews(revs);
    });
    return () => {
      unsubReviews();
      unsubLocks();
      unsubRentalItems();
      unsubRentalReviews();
    };
  }, [authReady, firebaseUser]);

  useEffect(() => {
    if (!firebaseUser) {
      setCloudBookings([]);
      setCloudRenterBookings([]);
      setCloudOwnerBookings([]);
      setCloudSearchHistory([]);
      setSavedAddresses([]);
      setAiChats([]);
      return;
    }

    const uid = firebaseUser.uid;
    const isVerified = firebaseUser.emailVerified;
    const unsubProfile = subscribeUserProfile(uid, (profile) => {
      if (!profile) {
        if (!isVerified) return;
        const seeded: CustomerAccount = {
          id: uid,
          name:
            firebaseUser.displayName ||
            firebaseUser.email?.split('@')[0] ||
            'Kaamify Member',
          email: firebaseUser.email || '',
          mobile: '',
          city: 'New Delhi',
          defaultArea: '',
          photoURL: firebaseUser.photoURL || undefined,
          emailVerified: firebaseUser.emailVerified,
          isSignedIn: true,
          authMode: resolveAuthMode(firebaseUser),
          isPrototype: false,
        };
        void upsertUserProfile(uid, seeded, [], []);
        return;
      }

      setAccount((prev) => ({
        ...prev,
        id: uid,
        name: profile.name || firebaseUser.displayName || prev.name,
        email: profile.email || firebaseUser.email || prev.email,
        mobile: profile.mobile ?? '',
        city: profile.city || 'New Delhi',
        defaultArea: profile.defaultArea ?? '',
        photoURL: firebaseUser.photoURL || prev.photoURL,
        emailVerified: firebaseUser.emailVerified,
        isSignedIn: true,
        authMode: resolveAuthMode(firebaseUser),
        isPrototype: false,
      }));
      if (Array.isArray(profile.savedProIds)) {
        setSavedProIds(profile.savedProIds);
      }
      if (Array.isArray(profile.savedServiceSlugs)) {
        setSavedServiceSlugs(profile.savedServiceSlugs);
      }
    });

    const unsubBookings = subscribeUserBookings(uid, (items) => {
      setCloudBookings(items);
    });

    const unsubAddresses = subscribeSavedAddresses(uid, (items) => {
      setSavedAddresses(items);
    });

    const unsubAiChats = subscribeAiChats(uid, (items) => {
      setAiChats(items);
    });

    const unsubResident = subscribeResidentVerification(uid, (profile) => {
      if (profile) {
        setResidentProfile(profile);
        saveResidentVerification(profile);
      }
    });

    const unsubRenterBookings = subscribeRentalBookingsForUser(
      uid,
      'renter',
      (list) => setCloudRenterBookings(list)
    );

    const unsubOwnerBookings = subscribeRentalBookingsForUser(
      uid,
      'owner',
      (list) => setCloudOwnerBookings(list)
    );

    const unsubSearchHistory = subscribeSearchHistory(uid, (items) => {
      setCloudSearchHistory(items);
    });

    return () => {
      unsubProfile();
      unsubBookings();
      unsubAddresses();
      unsubAiChats();
      unsubResident();
      unsubRenterBookings();
      unsubOwnerBookings();
      unsubSearchHistory();
    };
  }, [firebaseUser, firebaseUser?.emailVerified]);

  const bookings = firebaseUser ? cloudBookings : [];

  const slotLocks = cloudSlotLocks;

  const liveReviews = useMemo<DemoReview[]>(() => {
    const seen = new Set(cloudReviews.map((r) => r.id));
    return [...cloudReviews, ...localReviews.filter((r) => !seen.has(r.id))];
  }, [cloudReviews, localReviews]);

  const rentalItems = useMemo<RentalItem[]>(() => {
    if (!firebaseUser) return localRentalItems;
    const cloudIds = new Set(cloudRentalItems.map((i) => i.id));
    return [
      ...cloudRentalItems,
      ...localRentalItems.filter((i) => !cloudIds.has(i.id)),
    ];
  }, [firebaseUser, cloudRentalItems, localRentalItems]);

  const rentalBookings = useMemo<RentalBooking[]>(() => {
    if (!firebaseUser) return localRentalBookings;
    const mergedMap = new Map<string, RentalBooking>();
    for (const b of localRentalBookings) mergedMap.set(b.id, b);
    for (const b of cloudRenterBookings) mergedMap.set(b.id, b);
    for (const b of cloudOwnerBookings) mergedMap.set(b.id, b);
    return Array.from(mergedMap.values()).sort((a, b) =>
      b.createdAt.localeCompare(a.createdAt)
    );
  }, [
    firebaseUser,
    localRentalBookings,
    cloudRenterBookings,
    cloudOwnerBookings,
  ]);

  const rentalReviews = useMemo<RentalReview[]>(() => {
    const seen = new Set(cloudRentalReviews.map((r) => r.id));
    return [
      ...cloudRentalReviews,
      ...localRentalReviews.filter((r) => !seen.has(r.id)),
    ];
  }, [cloudRentalReviews, localRentalReviews]);

  const searchHistory = firebaseUser ? cloudSearchHistory : [];

  const isAdminUser =
    Boolean(firebaseUser?.emailVerified) &&
    firebaseUser?.email === 'khirdesh025@gmail.com';

  const ignoreNextHashRef = useRef<string | null>(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [route]);

  useEffect(() => {
    const onHashChange = () => {
      if (ignoreNextHashRef.current && window.location.hash === ignoreNextHashRef.current) {
        ignoreNextHashRef.current = null;
        return;
      }
      ignoreNextHashRef.current = null;
      setRoute(parseHashRoute());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = (nextRoute: PageRoute) => {
    const targetHash = routeToHash(nextRoute);
    if (window.location.hash !== targetHash) {
      ignoreNextHashRef.current = targetHash;
      window.location.hash = targetHash;
    }
    setNavSeq((n) => n + 1);
    setRoute(nextRoute);
  };

  const handleOpenAi = (initialQuery = '', autoRun = false) => {
    setAiInitialQuery(initialQuery);
    setAiAutoRun(autoRun);
    setAiModalOpen(true);
  };

  const handleGoogleSignIn = async () => {
    const user = await signInWithGooglePopup();
    setFirebaseUser(user);
  };

  const handleEmailSignIn = async (email: string, password: string) => {
    const user = await signInWithEmail(email, password);
    setFirebaseUser(user);
  };

  const handleEmailSignUp = async (
    name: string,
    email: string,
    password: string
  ) => {
    const user = await signUpWithEmail(name, email, password);
    setFirebaseUser(user);
    setAccount((prev) => ({
      ...prev,
      id: user.uid,
      name: name.trim(),
      email: user.email || email.trim(),
      emailVerified: user.emailVerified,
      isSignedIn: true,
      authMode: 'firebase-email',
      isPrototype: false,
    }));
  };

  const handlePasswordReset = async (email: string) => {
    await sendPasswordReset(email);
  };

  const handleResendVerification = async () => {
    await resendVerificationEmail();
  };

  const handleCheckVerification = async (): Promise<boolean> => {
    const refreshed = await reloadCurrentUser();
    if (!refreshed) return false;
    setFirebaseUser(refreshed);
    setAccount((prev) => ({
      ...prev,
      emailVerified: refreshed.emailVerified,
    }));
    return refreshed.emailVerified;
  };

  const handleAuthComplete = () => {
    if (pendingBookingDraft) {
      navigate({ name: 'book' });
      return;
    }
    navigate({ name: 'account', tab: 'bookings' });
  };

  const handleRequireAuthForBooking = (
    draft: PendingBookingDraft,
    mode: 'login' | 'signup' = 'login'
  ) => {
    setPendingBookingDraft(draft);
    navigate({ name: mode });
  };

  const handleSignOut = async () => {
    if (firebaseUser) {
      await signOutGoogle();
      setFirebaseUser(null);
    }
    setAccount(DEFAULT_ACCOUNT);
    setSavedProIds([]);
    setSavedServiceSlugs([]);
    setSavedAddresses([]);
    setAiChats([]);
    setCloudBookings([]);
    setCloudSearchHistory([]);
  };

  const handleToggleSave = (proId: string) => {
    if (!firebaseUser) {
      navigate({ name: 'login' });
      return;
    }
    setSavedProIds((prev) => {
      const next = prev.includes(proId)
        ? prev.filter((id) => id !== proId)
        : [...prev, proId];
      if (firebaseUser.emailVerified) {
        void upsertUserProfile(firebaseUser.uid, account, next, savedServiceSlugs);
      }
      return next;
    });
  };

  const handleToggleSaveService = (slug: string) => {
    if (!firebaseUser) {
      navigate({ name: 'login' });
      return;
    }
    setSavedServiceSlugs((prev) => {
      const next = prev.includes(slug)
        ? prev.filter((s) => s !== slug)
        : [...prev, slug];
      if (firebaseUser.emailVerified) {
        void upsertUserProfile(firebaseUser.uid, account, savedProIds, next);
      }
      return next;
    });
  };

  const handleSaveAddress = async (address: {
    id: string;
    label: string;
    address: string;
    area: string;
    city: string;
    pinCode: string;
  }) => {
    if (!firebaseUser || !firebaseUser.emailVerified) {
      throw new Error('Please sign in and verify your email to save addresses.');
    }
    await saveAddressToFirestore(firebaseUser.uid, address);
  };

  const handleDeleteAddress = async (addressId: string) => {
    if (!firebaseUser || !firebaseUser.emailVerified) return;
    await deleteAddressFromFirestore(firebaseUser.uid, addressId);
  };

  const handleSaveAiChatEntry = (
    entry: Omit<AiChatEntry, 'userId' | 'createdAt'>
  ) => {
    if (!firebaseUser || !firebaseUser.emailVerified) return;
    void saveAiChatEntryToFirestore(firebaseUser.uid, entry);
  };

  const handleDeleteAiChat = async (messageId: string) => {
    if (!firebaseUser || !firebaseUser.emailVerified) return;
    await deleteAiChatEntryFromFirestore(firebaseUser.uid, messageId);
  };

  const handleClearAiChats = async () => {
    if (!firebaseUser || !firebaseUser.emailVerified) return;
    const ids = aiChats.map((c) => c.id);
    await clearAiChatsInFirestore(firebaseUser.uid, ids);
  };

  const handleBookPro = (pro: Professional) => {
    navigate({
      name: 'book',
      serviceSlug: pro.serviceSlug,
      serviceOption: pro.servicesOffered[0],
      professionalId: pro.id,
    });
  };

  const handleBookServiceOption = (
    slug: string,
    option: string,
    pro?: Professional
  ) => {
    navigate({
      name: 'book',
      serviceSlug: slug,
      serviceOption: option,
      professionalId: pro?.id,
    });
  };

  const handleSubmitBooking = async (record: BookingRecord) => {
    if (!firebaseUser || !firebaseUser.emailVerified) {
      throw new Error('Please sign in with a verified email to confirm your booking.');
    }
    await createBookingInFirestore(firebaseUser.uid, record);
  };

  const handleCancelBooking = async (booking: BookingRecord, reason: string) => {
    if (!firebaseUser || !firebaseUser.emailVerified) {
      throw new Error('Please sign in with a verified email to cancel this booking.');
    }
    await cancelBookingInFirestore(booking, reason);
  };

  const handleSubmitReview = (
    review: DemoReview & { proId: string; bookingId: string }
  ) => {
    setLocalReviews((prev) => {
      const next = [review, ...prev];
      saveCustomerReviews(next);
      return next;
    });
    if (firebaseUser && firebaseUser.emailVerified) {
      void submitReviewToFirestore(firebaseUser.uid, review);
    }
  };

  const handleUpdateAccount = async (updated: CustomerAccount) => {
    if (!firebaseUser || !firebaseUser.emailVerified) {
      throw new Error('Please verify your email to update your profile.');
    }
    setAccount(updated);
    await upsertUserProfile(
      firebaseUser.uid,
      updated,
      savedProIds,
      savedServiceSlugs
    );
  };

  const handleUpdateContactConfig = (next: BusinessContactConfig) => {
    setContactConfig(next);
    saveContactConfig(next);
  };

  const handleSubmitContactMessage = async (msg: {
    id: string;
    name: string;
    email: string;
    subject: string;
    message: string;
  }) => {
    if (firebaseUser && firebaseUser.emailVerified) {
      await submitContactMessageToFirestore(firebaseUser.uid, msg);
    }
  };

  const handleSaveSearchHistory = (
    entry: Omit<SearchHistoryEntry, 'userId' | 'createdAt'>
  ) => {
    if (!firebaseUser || !firebaseUser.emailVerified) return;
    void saveSearchHistoryToFirestore(firebaseUser.uid, entry);
  };

  const handleDeleteSearchHistory = (searchId: string) => {
    if (!firebaseUser || !firebaseUser.emailVerified) return;
    void deleteSearchHistoryFromFirestore(firebaseUser.uid, searchId);
  };

  /* Community Rentals Handlers */
  const handleToggleSaveRental = (itemId: string) => {
    setSavedRentalIds((prev) => {
      const next = prev.includes(itemId)
        ? prev.filter((id) => id !== itemId)
        : [...prev, itemId];
      saveSavedRentalIds(next);
      return next;
    });
  };

  const handleSaveRentalItem = (item: RentalItem) => {
    setLocalRentalItems((prev) => {
      const exists = prev.some((i) => i.id === item.id);
      const next = exists
        ? prev.map((i) => (i.id === item.id ? item : i))
        : [item, ...prev];
      saveRentalItems(next);
      return next;
    });
    if (firebaseUser && !item.isSampleCatalog) {
      void upsertRentalItemInFirestore(item);
    }
  };

  const handleDeleteRentalItem = (itemId: string) => {
    setLocalRentalItems((prev) => {
      const next = prev.filter((i) => i.id !== itemId);
      saveRentalItems(next);
      return next;
    });
    if (firebaseUser) {
      void deleteRentalItemInFirestore(itemId);
    }
  };

  const handleSaveResidentProfile = (profile: ResidentVerificationProfile) => {
    setResidentProfile(profile);
    saveResidentVerification(profile);
    // Sync verification label onto any listings owned by this user
    setLocalRentalItems((prev) => {
      const isVerified = profile.verificationStatus === 'Verified Resident';
      const next = prev.map((item) =>
        item.ownerId === profile.uid || item.ownerId === account.id
          ? {
              ...item,
              ownerVerified: isVerified,
              ownerVerificationLabel: profile.verificationStatus,
            }
          : item
      );
      saveRentalItems(next);
      return next;
    });
    if (firebaseUser) {
      void upsertResidentVerificationInFirestore({
        ...profile,
        uid: firebaseUser.uid,
      });
    }
  };

  const handleCreateRentalBooking = (booking: RentalBooking) => {
    setLocalRentalBookings((prev) => {
      const next = [booking, ...prev];
      saveRentalBookings(next);
      return next;
    });
    if (firebaseUser) {
      void createRentalBookingInFirestore({
        ...booking,
        renterId: firebaseUser.uid,
      });
    }
  };

  const handleUpdateRentalBooking = (updated: RentalBooking) => {
    setLocalRentalBookings((prev) => {
      const next = prev.map((b) => (b.id === updated.id ? updated : b));
      saveRentalBookings(next);
      return next;
    });
    if (firebaseUser) {
      void updateRentalBookingInFirestore(updated.id, updated);
    }
  };

  const handleSubmitRentalReview = (review: RentalReview) => {
    setLocalRentalReviews((prev) => {
      const next = [review, ...prev];
      saveRentalReviews(next);
      return next;
    });
    if (firebaseUser) {
      void submitRentalReviewInFirestore({
        ...review,
        reviewerId: firebaseUser.uid,
      });
    }
  };

  const handleSubmitRentalReport = (report: RentalReport) => {
    setRentalReports((prev) => {
      const next = [report, ...prev];
      saveRentalReports(next);
      return next;
    });
    if (firebaseUser) {
      void submitRentalReportInFirestore({
        ...report,
        reporterId: firebaseUser.uid,
      });
    }
  };

  const handleCreateRentalDispute = (dispute: RentalDispute) => {
    setRentalDisputes((prev) => {
      const next = [dispute, ...prev];
      saveRentalDisputes(next);
      return next;
    });
    if (firebaseUser) {
      void submitRentalDisputeInFirestore({
        ...dispute,
        raisedByUid: firebaseUser.uid,
      });
    }
  };

  const handleResolveDispute = (
    disputeId: string,
    resolution:
      | 'Resolved - Full Deposit Refunded'
      | 'Resolved - Partial Deduction'
      | 'Closed',
    note: string
  ) => {
    const targetDispute = rentalDisputes.find((d) => d.id === disputeId);
    const now = new Date().toISOString();
    setRentalDisputes((prev) => {
      const next = prev.map((d) =>
        d.id === disputeId
          ? { ...d, status: resolution, resolutionNote: note, resolvedAt: now }
          : d
      );
      saveRentalDisputes(next);
      return next;
    });
    if (targetDispute) {
      const targetBooking = rentalBookings.find(
        (b) => b.id === targetDispute.bookingId
      );
      if (targetBooking) {
        const nextDepositStatus =
          resolution === 'Resolved - Full Deposit Refunded'
            ? ('Refunded' as const)
            : resolution === 'Resolved - Partial Deduction'
            ? ('Partially Deducted (Resolved)' as const)
            : ('Refunded' as const);
        handleUpdateRentalBooking({
          ...targetBooking,
          status: 'Completed',
          depositStatus: nextDepositStatus,
          updatedAt: now,
        });
      }
    }
    if (firebaseUser && isAdminUser) {
      void updateRentalDisputeInFirestore(disputeId, {
        status: resolution,
        resolutionNote: note,
        resolvedAt: now,
      });
    }
  };

  const handleUpdateReportStatus = (
    reportId: string,
    status: RentalReport['status']
  ) => {
    setRentalReports((prev) => {
      const next = prev.map((r) => (r.id === reportId ? { ...r, status } : r));
      saveRentalReports(next);
      return next;
    });
  };

  const handleAdminUpdateResidentStatus = (
    uid: string,
    status: ResidentVerificationProfile['verificationStatus']
  ) => {
    if (residentProfile.uid === uid || residentProfile.uid === account.id) {
      handleSaveResidentProfile({
        ...residentProfile,
        verificationStatus: status,
        updatedAt: new Date().toISOString(),
      });
    }
  };

  const routeKey = useMemo(() => {
    switch (route.name) {
      case 'services':
        return `services:${route.initialGroup ?? 'all'}`;
      case 'service-detail':
        return `service-detail:${route.slug}`;
      case 'professional-profile':
        return `professional-profile:${route.id}`;
      case 'rental-detail':
        return `rental-detail:${route.id}`;
      case 'rentals':
        return `rentals:${route.category ?? 'all'}`;
      case 'login':
      case 'signup':
      case 'reset-password':
        return 'auth';
      default:
        return route.name;
    }
  }, [route]);

  return (
    <MotionConfig reducedMotion="user">
    <div className="min-h-screen flex flex-col pb-16 lg:pb-0 bg-white dark:bg-[#07111E] text-[#202B38] dark:text-slate-200 transition-colors duration-200">
      <Navbar
        currentRoute={route}
        onNavigate={navigate}
        onOpenAi={() => handleOpenAi('')}
        onSignOut={handleSignOut}
        account={account}
        bookingCount={bookings.length}
        theme={theme}
        onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
      />

      <CategoryQuickBar currentRoute={route} onNavigate={navigate} />

      <PageContextBar currentRoute={route} onNavigate={navigate} />

      <main className="flex-1">
        <AnimatePresence mode="wait">
          <PageTransition key={routeKey}>
        {route.name === 'home' && (
          <HomePage
            onNavigate={navigate}
            onOpenAi={handleOpenAi}
            savedProIds={savedProIds}
            onToggleSave={handleToggleSave}
            onBookPro={handleBookPro}
            rentalItems={rentalItems}
            searchHistory={searchHistory}
            onSaveSearchHistory={handleSaveSearchHistory}
          />
        )}

        {route.name === 'services' && (
          <ExploreServicesPage
            key={`${route.initialGroup ?? 'all'}-${route.initialQuery ?? ''}`}
            initialQuery={route.initialQuery}
            initialGroup={route.initialGroup}
            onNavigate={navigate}
            onOpenAi={handleOpenAi}
            rentalItems={rentalItems}
            searchHistory={searchHistory}
            onSaveSearchHistory={handleSaveSearchHistory}
          />
        )}

        {route.name === 'service-detail' && (
          <ServiceDetailPage
            slug={route.slug}
            onNavigate={navigate}
            savedProIds={savedProIds}
            isServiceSaved={savedServiceSlugs.includes(route.slug)}
            onToggleSave={handleToggleSave}
            onToggleSaveService={handleToggleSaveService}
            onBookServiceOption={handleBookServiceOption}
          />
        )}

        {route.name === 'professionals' && (
          <FindProfessionalsPage
            onNavigate={navigate}
            onOpenAi={handleOpenAi}
            savedProIds={savedProIds}
            onToggleSave={handleToggleSave}
            onBookPro={handleBookPro}
            rentalItems={rentalItems}
            searchHistory={searchHistory}
            onSaveSearchHistory={handleSaveSearchHistory}
          />
        )}

        {route.name === 'professional-profile' && (
          <ProfessionalProfilePage
            id={route.id}
            liveReviews={liveReviews}
            onNavigate={navigate}
            isSaved={savedProIds.includes(route.id)}
            onToggleSave={handleToggleSave}
            onBookNow={handleBookPro}
          />
        )}

        {route.name === 'book' && (
          <BookingPage
            key={`${navSeq}-${route.serviceSlug ?? ''}-${route.professionalId ?? ''}-${route.serviceOption ?? ''}-${route.initialPinCode ?? ''}-${route.initialRequiresAssessment ? 'quote' : 'std'}-${route.initialEstimatedTotal ?? ''}-${pendingBookingDraft ? 'draft' : 'fresh'}`}
            initialServiceSlug={route.serviceSlug}
            initialServiceOption={route.serviceOption}
            initialProfessionalId={route.professionalId}
            initialRequirements={route.initialRequirements}
            initialEstimatedTotal={route.initialEstimatedTotal}
            initialRequiresAssessment={route.initialRequiresAssessment}
            initialAdditionalChargesNote={route.initialAdditionalChargesNote}
            initialChefQuoteMode={route.initialChefQuoteMode}
            initialArea={route.initialArea}
            initialCity={route.initialCity}
            initialPinCode={route.initialPinCode}
            pendingDraft={pendingBookingDraft}
            onConsumeDraft={() => setPendingBookingDraft(null)}
            savedAddresses={savedAddresses}
            account={account}
            existingBookings={bookings}
            slotLocks={slotLocks}
            contactConfig={contactConfig}
            onSubmitBooking={handleSubmitBooking}
            onRequireAuthForBooking={handleRequireAuthForBooking}
            onResendVerification={handleResendVerification}
            onCheckVerification={handleCheckVerification}
            onNavigate={navigate}
          />
        )}

        {route.name === 'how-it-works' && <HowItWorksPage onNavigate={navigate} />}

        {route.name === 'about' && <AboutPage onNavigate={navigate} />}

        {route.name === 'contact' && (
          <ContactPage
            contactConfig={contactConfig}
            onUpdateContactConfig={handleUpdateContactConfig}
            onSubmitContactMessage={handleSubmitContactMessage}
          />
        )}

        {route.name === 'account' && (
          <CustomerDashboardPage
            initialTab={route.tab}
            account={account}
            bookings={bookings}
            savedProIds={savedProIds}
            savedServiceSlugs={savedServiceSlugs}
            savedAddresses={savedAddresses}
            aiChats={aiChats}
            contactConfig={contactConfig}
            residentProfile={residentProfile}
            rentalItems={rentalItems}
            rentalBookings={rentalBookings}
            savedRentalIds={savedRentalIds}
            rentalReviews={rentalReviews}
            rentalReports={rentalReports}
            rentalDisputes={rentalDisputes}
            isAdminUser={isAdminUser}
            onGoogleSignIn={handleGoogleSignIn}
            onResendVerification={handleResendVerification}
            onCheckVerification={handleCheckVerification}
            onSignOut={handleSignOut}
            onUpdateAccount={handleUpdateAccount}
            onCancelBooking={handleCancelBooking}
            onSubmitReview={handleSubmitReview}
            onToggleSave={handleToggleSave}
            onToggleSaveService={handleToggleSaveService}
            onSaveAddress={handleSaveAddress}
            onDeleteAddress={handleDeleteAddress}
            onDeleteAiChat={handleDeleteAiChat}
            onClearAiChats={handleClearAiChats}
            onBookPro={handleBookPro}
            onNavigate={navigate}
            onSaveRentalItem={handleSaveRentalItem}
            onDeleteRentalItem={handleDeleteRentalItem}
            onToggleSaveRental={handleToggleSaveRental}
            onUpdateRentalBooking={handleUpdateRentalBooking}
            onSubmitRentalReview={handleSubmitRentalReview}
            onCreateRentalDispute={handleCreateRentalDispute}
            onResolveDispute={handleResolveDispute}
            onUpdateReportStatus={handleUpdateReportStatus}
            onAdminUpdateResidentStatus={handleAdminUpdateResidentStatus}
            searchHistory={searchHistory}
            onDeleteSearchHistory={handleDeleteSearchHistory}
          />
        )}

        {route.name === 'rentals' && (
          <CommunityRentalsPage
            key={route.category ?? 'all-rentals'}
            initialCategory={route.category}
            account={account}
            residentProfile={residentProfile}
            items={rentalItems}
            bookings={rentalBookings}
            reviews={rentalReviews}
            savedRentalIds={savedRentalIds}
            isAdminUser={isAdminUser}
            onNavigate={navigate}
            onToggleSaveRental={handleToggleSaveRental}
            onSaveRentalItem={handleSaveRentalItem}
            onSaveResidentProfile={handleSaveResidentProfile}
            searchHistory={searchHistory}
            onSaveSearchHistory={handleSaveSearchHistory}
          />
        )}

        {route.name === 'rental-detail' && (
          <RentalDetailPage
            key={route.id}
            itemId={route.id}
            items={rentalItems}
            bookings={rentalBookings}
            reviews={rentalReviews}
            savedRentalIds={savedRentalIds}
            account={account}
            residentProfile={residentProfile}
            onNavigate={navigate}
            onToggleSaveRental={handleToggleSaveRental}
            onCreateRentalBooking={handleCreateRentalBooking}
            onSubmitRentalReport={handleSubmitRentalReport}
          />
        )}

        {(route.name === 'login' ||
          route.name === 'signup' ||
          route.name === 'reset-password') && (
          <AuthPage
            mode={route.name}
            account={account}
            hasPendingBooking={Boolean(pendingBookingDraft)}
            pendingServiceName={
              pendingBookingDraft
                ? SERVICES.find(
                    (s) => s.slug === pendingBookingDraft.form.serviceSlug
                  )?.name
                : undefined
            }
            onGoogleSignIn={handleGoogleSignIn}
            onEmailSignIn={handleEmailSignIn}
            onEmailSignUp={handleEmailSignUp}
            onPasswordReset={handlePasswordReset}
            onResendVerification={handleResendVerification}
            onCheckVerification={handleCheckVerification}
            onSignOut={handleSignOut}
            onAuthComplete={handleAuthComplete}
            onNavigate={navigate}
          />
        )}

        {route.name === 'privacy' && <LegalPage type="privacy" />}
        {route.name === 'terms' && <LegalPage type="terms" />}
        {route.name === 'survey' && <SurveyPage onNavigate={navigate} />}
          </PageTransition>
        </AnimatePresence>
      </main>

      <Footer onNavigate={navigate} contactConfig={contactConfig} />

      <MobileBottomNav
        currentRoute={route}
        account={account}
        bookingCount={bookings.length}
        onNavigate={navigate}
      />

      <AnimatePresence>
        {!aiModalOpen && (
          <FloatingAiLauncher
            key="floating-ai-launcher"
            onClick={() => handleOpenAi('', false)}
            elevatedMobile={route.name === 'professional-profile'}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {aiModalOpen && (
          <AiConciergeModal
            key={`${aiInitialQuery || 'default'}-${aiAutoRun ? 'auto' : 'manual'}-${account.isSignedIn ? account.id : 'guest'}`}
            isOpen={aiModalOpen}
            initialQuery={aiInitialQuery}
            autoRun={aiAutoRun}
            elevatedMobile={route.name === 'professional-profile'}
            rentalItems={rentalItems}
            isSignedIn={Boolean(firebaseUser && firebaseUser.emailVerified)}
            cloudChatEntries={aiChats}
            onSaveAiChatEntry={handleSaveAiChatEntry}
            onClearAiChats={() => void handleClearAiChats()}
            onSaveSearchHistory={handleSaveSearchHistory}
            onClose={() => {
              setAiModalOpen(false);
              setAiAutoRun(false);
            }}
            onNavigate={navigate}
          />
        )}
      </AnimatePresence>
    </div>
    </MotionConfig>
  );
}
