import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import {
  AccessCodeRecord,
  AnnouncementRecord,
  DEFAULT_SITE_SETTINGS,
  EntitlementRecord,
  SiteSettings,
  TestResultRecord,
  UnlockRequestRecord,
  UserProfile,
} from '../types';

export function todayDateKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export async function ensureUserProfile(
  uid: string,
  email: string,
  displayName: string,
): Promise<UserProfile> {
  const path = `users/${uid}`;
  try {
    const ref = doc(db, 'users', uid);
    const snap = await getDoc(ref);
    if (snap.exists()) {
      return snap.data() as UserProfile;
    }
    const profile: UserProfile = {
      uid,
      email,
      displayName: (displayName || email.split('@')[0] || 'Student').slice(0, 100),
      city: 'Pakistan',
      targetCollege: 'MBBS / BDS 2027',
      whatsappNumber: '',
    };
    await setDoc(ref, {
      ...profile,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return profile;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function updateUserProfile(
  uid: string,
  updates: Pick<UserProfile, 'displayName' | 'city' | 'targetCollege' | 'whatsappNumber'>,
): Promise<void> {
  const path = `users/${uid}`;
  try {
    const ref = doc(db, 'users', uid);
    await updateDoc(ref, {
      displayName: updates.displayName.trim().slice(0, 100),
      city: updates.city.trim().slice(0, 80),
      targetCollege: updates.targetCollege.trim().slice(0, 120),
      whatsappNumber: updates.whatsappNumber.trim().slice(0, 30),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function submitTestResult(
  payload: Omit<TestResultRecord, 'id' | 'createdAt'>,
): Promise<string> {
  const resultId = `res_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const path = `results/${resultId}`;
  try {
    await setDoc(doc(db, 'results', resultId), {
      userId: payload.userId,
      studentName: payload.studentName.trim().slice(0, 100) || 'Student',
      city: (payload.city || 'Pakistan').trim().slice(0, 80),
      testType: payload.testType,
      testId: payload.testId,
      testTitle: payload.testTitle.slice(0, 160),
      subject: payload.subject.slice(0, 60),
      score: Math.max(0, Math.min(200, Math.round(payload.score))),
      total: Math.max(1, Math.min(200, Math.round(payload.total))),
      percentage: Math.max(0, Math.min(100, Number(payload.percentage.toFixed(1)))),
      timeTakenSec: Math.max(0, Math.min(20000, Math.round(payload.timeTakenSec))),
      dateKey: payload.dateKey,
      passed: Boolean(payload.passed),
      createdAt: serverTimestamp(),
    });
    return resultId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchRecentResults(maxCount = 80): Promise<TestResultRecord[]> {
  const path = 'results';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(maxCount));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<TestResultRecord, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchUserEntitlements(uid: string): Promise<EntitlementRecord[]> {
  const path = 'entitlements';
  try {
    const q = query(collection(db, path), where('userId', '==', uid), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<EntitlementRecord, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchAllEntitlements(): Promise<EntitlementRecord[]> {
  const path = 'entitlements';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(200));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<EntitlementRecord, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function grantDirectEntitlement(params: {
  userId: string;
  testId: string;
  testTitle: string;
  testType: 'chapter_test' | 'full_mock';
  pricePkr: number;
  adminUid: string;
}): Promise<void> {
  const entId = `${params.userId}__${params.testId}`;
  const path = `entitlements/${entId}`;
  try {
    await setDoc(doc(db, 'entitlements', entId), {
      userId: params.userId,
      testId: params.testId,
      testTitle: params.testTitle.slice(0, 160),
      testType: params.testType,
      pricePkr: Math.max(0, Math.round(params.pricePkr)),
      unlockMethod: 'owner_direct',
      codeUsed: '',
      grantedBy: params.adminUid,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function revokeEntitlement(entId: string): Promise<void> {
  const path = `entitlements/${entId}`;
  try {
    await deleteDoc(doc(db, 'entitlements', entId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function redeemAccessCode(params: {
  rawCode: string;
  uid: string;
  studentName: string;
}): Promise<{ testId: string; testTitle: string }> {
  const code = params.rawCode.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (code.length < 6 || code.length > 32) {
    throw new Error('Please enter a valid access code (6–32 letters/numbers).');
  }

  const codeRef = doc(db, 'accessCodes', code);
  const snap = await getDoc(codeRef);
  if (!snap.exists()) {
    throw new Error('Access code not found. Please check the code sent on WhatsApp.');
  }
  const codeData = snap.data() as Omit<AccessCodeRecord, 'id'>;
  if (codeData.isUsed) {
    throw new Error('This access code has already been redeemed.');
  }

  const entId = `${params.uid}__${codeData.testId}`;
  const entRef = doc(db, 'entitlements', entId);
  const batch = writeBatch(db);

  batch.set(entRef, {
    userId: params.uid,
    testId: codeData.testId,
    testTitle: codeData.testTitle,
    testType: codeData.testType,
    pricePkr: codeData.pricePkr,
    unlockMethod: 'access_code',
    codeUsed: code,
    grantedBy: code,
    createdAt: serverTimestamp(),
  });

  batch.update(codeRef, {
    isUsed: true,
    usedByUid: params.uid,
    usedByName: (params.studentName || 'Student').slice(0, 100),
    usedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
    return { testId: codeData.testId, testTitle: codeData.testTitle };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `accessCodes/${code}`);
  }
}

export function generateCodeString(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = 'MTA';
  for (let i = 0; i < 7; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

export async function createAccessCode(params: {
  testId: string;
  testTitle: string;
  testType: 'chapter_test' | 'full_mock';
  pricePkr: number;
  adminUid: string;
}): Promise<AccessCodeRecord> {
  const code = generateCodeString();
  const path = `accessCodes/${code}`;
  const payload = {
    code,
    testId: params.testId,
    testTitle: params.testTitle.slice(0, 160),
    testType: params.testType,
    pricePkr: Math.max(0, Math.round(params.pricePkr)),
    isUsed: false,
    usedByUid: '',
    usedByName: '',
    createdBy: params.adminUid,
  };
  try {
    await setDoc(doc(db, 'accessCodes', code), {
      ...payload,
      createdAt: serverTimestamp(),
    });
    return { id: code, ...payload };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchAllAccessCodes(): Promise<AccessCodeRecord[]> {
  const path = 'accessCodes';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(200));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<AccessCodeRecord, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function deleteAccessCode(code: string): Promise<void> {
  const path = `accessCodes/${code}`;
  try {
    await deleteDoc(doc(db, 'accessCodes', code));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function submitUnlockRequest(params: {
  userId: string;
  studentName: string;
  studentEmail: string;
  whatsappNumber: string;
  testId: string;
  testTitle: string;
  testType: 'chapter_test' | 'full_mock';
  pricePkr: number;
  paymentRef: string;
}): Promise<string> {
  const reqId = `req_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const path = `unlockRequests/${reqId}`;
  try {
    await setDoc(doc(db, 'unlockRequests', reqId), {
      userId: params.userId,
      studentName: params.studentName.trim().slice(0, 100),
      studentEmail: params.studentEmail.trim().slice(0, 200),
      whatsappNumber: params.whatsappNumber.trim().slice(0, 30),
      testId: params.testId,
      testTitle: params.testTitle.slice(0, 160),
      testType: params.testType,
      pricePkr: Math.max(0, Math.round(params.pricePkr)),
      paymentRef: params.paymentRef.trim().slice(0, 120),
      status: 'pending',
      ownerNote: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return reqId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchUserUnlockRequests(uid: string): Promise<UnlockRequestRecord[]> {
  const path = 'unlockRequests';
  try {
    const q = query(collection(db, path), where('userId', '==', uid), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<UnlockRequestRecord, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchAllUnlockRequests(): Promise<UnlockRequestRecord[]> {
  const path = 'unlockRequests';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(200));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<UnlockRequestRecord, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function resolveUnlockRequest(params: {
  request: UnlockRequestRecord;
  action: 'approved' | 'rejected';
  ownerNote: string;
  adminUid: string;
}): Promise<void> {
  const path = `unlockRequests/${params.request.id}`;
  try {
    if (params.action === 'approved') {
      await grantDirectEntitlement({
        userId: params.request.userId,
        testId: params.request.testId,
        testTitle: params.request.testTitle,
        testType: params.request.testType,
        pricePkr: params.request.pricePkr,
        adminUid: params.adminUid,
      });
    }
    await updateDoc(doc(db, 'unlockRequests', params.request.id), {
      status: params.action,
      ownerNote: params.ownerNote.trim().slice(0, 300),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function fetchAllUsersForAdmin(): Promise<UserProfile[]> {
  const path = 'users';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(200));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as UserProfile);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchAnnouncements(): Promise<AnnouncementRecord[]> {
  const path = 'announcements';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(20));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<AnnouncementRecord, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createAnnouncement(params: {
  title: string;
  message: string;
  category: 'Notice' | 'Exam Schedule' | 'Daily Quiz' | 'Offer';
  authorName: string;
  adminUid: string;
}): Promise<void> {
  const id = `ann_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  const path = `announcements/${id}`;
  try {
    await setDoc(doc(db, 'announcements', id), {
      title: params.title.trim().slice(0, 140),
      message: params.message.trim().slice(0, 1000),
      category: params.category,
      authorName: params.authorName.trim().slice(0, 100),
      createdBy: params.adminUid,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteAnnouncement(id: string): Promise<void> {
  const path = `announcements/${id}`;
  try {
    await deleteDoc(doc(db, 'announcements', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function deleteResult(id: string): Promise<void> {
  const path = `results/${id}`;
  try {
    await deleteDoc(doc(db, 'results', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchSiteSettings(): Promise<SiteSettings> {
  const path = 'siteSettings/main';
  try {
    const snap = await getDoc(doc(db, 'siteSettings', 'main'));
    if (!snap.exists()) {
      return DEFAULT_SITE_SETTINGS;
    }
    const data = snap.data() as Partial<SiteSettings>;
    return {
      academyName: data.academyName || DEFAULT_SITE_SETTINGS.academyName,
      ownerName: data.ownerName || DEFAULT_SITE_SETTINGS.ownerName,
      heroTagline: data.heroTagline ?? DEFAULT_SITE_SETTINGS.heroTagline,
      heroHeadline: data.heroHeadline || DEFAULT_SITE_SETTINGS.heroHeadline,
      heroDescription: data.heroDescription ?? DEFAULT_SITE_SETTINGS.heroDescription,
      emblemSubtitle: data.emblemSubtitle ?? DEFAULT_SITE_SETTINGS.emblemSubtitle,
      whatsappUrl: data.whatsappUrl || DEFAULT_SITE_SETTINGS.whatsappUrl,
      bannerText: data.bannerText ?? '',
      paymentInstructions: data.paymentInstructions ?? DEFAULT_SITE_SETTINGS.paymentInstructions,
      founderQuote: data.founderQuote ?? DEFAULT_SITE_SETTINGS.founderQuote,
      updatedBy: data.updatedBy,
      updatedAt: data.updatedAt,
    };
  } catch {
    return DEFAULT_SITE_SETTINGS;
  }
}

export async function saveSiteSettings(
  settings: Omit<SiteSettings, 'updatedBy' | 'updatedAt'>,
  adminUid: string,
): Promise<SiteSettings> {
  const path = 'siteSettings/main';
  const cleanUrl = settings.whatsappUrl.trim();
  const safeUrl =
    cleanUrl === '' || cleanUrl.startsWith('https://')
      ? cleanUrl
      : `https://${cleanUrl.replace(/^http:\/\//i, '')}`;

  const payload = {
    academyName: settings.academyName.trim().slice(0, 100) || DEFAULT_SITE_SETTINGS.academyName,
    ownerName: settings.ownerName.trim().slice(0, 100) || DEFAULT_SITE_SETTINGS.ownerName,
    heroTagline: settings.heroTagline.trim().slice(0, 180),
    heroHeadline: settings.heroHeadline.trim().slice(0, 180) || DEFAULT_SITE_SETTINGS.heroHeadline,
    heroDescription: settings.heroDescription.trim().slice(0, 600),
    emblemSubtitle: settings.emblemSubtitle.trim().slice(0, 300),
    whatsappUrl: safeUrl.slice(0, 300),
    bannerText: settings.bannerText.trim().slice(0, 240),
    paymentInstructions: settings.paymentInstructions.trim().slice(0, 600),
    founderQuote: settings.founderQuote.trim().slice(0, 600),
    updatedBy: adminUid,
  };
  try {
    await setDoc(doc(db, 'siteSettings', 'main'), {
      ...payload,
      updatedAt: serverTimestamp(),
    });
    return payload;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}
