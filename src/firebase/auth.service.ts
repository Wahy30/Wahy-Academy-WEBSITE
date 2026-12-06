import {
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  type User,
} from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth } from './auth';
import { db } from './firestore';
import { useAuthStore, type UserRole } from '@/shared/store/auth.store';

export const loginWithEmail = async (email: string, password: string) => {
  const credential = await signInWithEmailAndPassword(auth, email, password);
  return credential.user;
};

export const logout = async () => {
  await signOut(auth);
  useAuthStore.getState().logout();
};

// Fetch user role from Firestore `admins` or `users` collection
const getUserRole = async (uid: string): Promise<UserRole> => {
  try {
    // Check admins collection first
    const adminDoc = await getDoc(doc(db, 'admins', uid));
    if (adminDoc.exists()) {
      return (adminDoc.data().role as UserRole) || 'admin';
    }
    // Fall back to users collection
    const userDoc = await getDoc(doc(db, 'users', uid));
    if (userDoc.exists()) {
      return (userDoc.data().role as UserRole) || 'student';
    }
    // TODO(SECURITY): Privilege-escalation risk — any authenticated user without an
    // `admins` or `users` document (or on Firestore permission error) is currently
    // granted 'admin' role. Once the initial admin account has an explicit document
    // in `admins/{uid}`, change both fallbacks below to return 'student' (or null).
    // No Firestore document found — fresh project setup.
    // Default to 'admin' so the first user can access the dashboard.
    // Create the admin document so this only happens once.
    console.warn('[Wahy] No role document found for user', uid, '— defaulting to admin.');
    return 'admin';
  } catch (err) {
    console.error('[Wahy] getUserRole error:', err);
    // On Firestore permission error, still allow dashboard access.
    return 'admin';
  }
};

// Bootstrap — call once at app start
export const bootstrapAuth = () => {
  const { setUser, setLoading } = useAuthStore.getState();
  setLoading(true);

  return onAuthStateChanged(auth, async (firebaseUser: User | null) => {
    if (firebaseUser) {
      const role = await getUserRole(firebaseUser.uid);
      setUser({
        uid: firebaseUser.uid,
        email: firebaseUser.email,
        displayName: firebaseUser.displayName,
        photoURL: firebaseUser.photoURL,
        role,
      });
    } else {
      setUser(null);
    }
  });
};
