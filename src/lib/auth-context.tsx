"use client";
import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import {
  onAuthStateChanged, signInWithEmailAndPassword,
  createUserWithEmailAndPassword, signOut, User,
  GoogleAuthProvider, signInWithPopup,
} from "firebase/auth";
import { doc, setDoc, getDoc, serverTimestamp } from "firebase/firestore";
import { auth, db } from "./firebase";

export interface VehicleData {
  brand: string; model: string; type: string;
}
export interface UserProfile {
  uid: string; fullName: string; email: string;
  vehicle?: VehicleData; createdAt?: unknown;
}

interface AuthContextType {
  user: User | null;
  userProfile: UserProfile | null;
  loading: boolean;
  firestoreReady: boolean;
  login: (email: string, password: string) => Promise<void>;
  loginWithGoogle: () => Promise<string>;  // returns the signed-in email
  signup: (email: string, password: string, fullName: string, vehicle: VehicleData) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser]                 = useState<User | null>(null);
  const [userProfile, setUserProfile]   = useState<UserProfile | null>(null);
  const [loading, setLoading]           = useState(true);
  const [firestoreReady, setFirestoreReady] = useState(false);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        try {
          const snap = await getDoc(doc(db, "users", firebaseUser.uid));
          if (snap.exists()) {
            setUserProfile(snap.data() as UserProfile);
            setFirestoreReady(true);
          } else {
            // User exists in Auth but not Firestore yet — use Auth data
            setUserProfile({
              uid: firebaseUser.uid,
              fullName: firebaseUser.displayName ?? "AISANCE User",
              email: firebaseUser.email ?? "",
            });
          }
        } catch (err: unknown) {
          // Firestore rules not updated yet — degrade gracefully
          console.warn("⚠ AISANCE: Firestore rules block profile read. Update Firestore rules to enable full features.", err);
          setFirestoreReady(false);
          setUserProfile({
            uid: firebaseUser.uid,
            fullName: firebaseUser.displayName ?? "AISANCE User",
            email: firebaseUser.email ?? "",
          });
        }
      } else {
        setUserProfile(null);
        setFirestoreReady(false);
      }
      setLoading(false);
    });
    return unsub;
  }, []);

  const login = async (email: string, password: string) => {
    await signInWithEmailAndPassword(auth, email, password);
  };

  const loginWithGoogle = async (): Promise<string> => {
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: "select_account" });
    const cred = await signInWithPopup(auth, provider);
    return cred.user.email ?? "";
  };

  const signup = async (
    email: string, password: string,
    fullName: string, vehicle: VehicleData,
  ) => {
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    const uid = cred.user.uid;
    const now = serverTimestamp();

    const profile: UserProfile = {
      uid,
      fullName,
      email,
      vehicle: {
        brand: vehicle.brand,
        model: vehicle.model,
        type: vehicle.type,
      },
      createdAt: now,
    };

    // Attempt Firestore writes — continue even if rules block them
    try {
      // 1. User profile document
      await setDoc(doc(db, "users", uid), {
        uid,
        fullName,
        email,
        vehicle: {
          brand: vehicle.brand,
          model: vehicle.model,
          type: vehicle.type,
        },
        createdAt: now,
      });

      // 2. Vehicle document (separate collection for querying)
      await setDoc(doc(db, "vehicles", `${uid}_v1`), {
        userId: uid,
        brand: vehicle.brand,
        model: vehicle.model,
        type: vehicle.type,
        ownerName: fullName,
        ownerEmail: email,
        createdAt: now,
      });

      // 3. Waitlist entry — every new signup goes here for admin review
      await setDoc(doc(db, "waitlist", uid), {
        uid,
        fullName,
        email,
        vehicle: {
          brand: vehicle.brand,
          model: vehicle.model,
          type: vehicle.type,
        },
        status: "pending",   // "pending" | "approved" | "rejected"
        appliedAt: now,
      });

      setFirestoreReady(true);
    } catch (err: unknown) {
      console.warn("⚠ AISANCE: Firestore write blocked. Update Firestore rules for full data persistence.", err);
      setFirestoreReady(false);
    }

    setUserProfile(profile);
  };


  const logout = async () => {
    await signOut(auth);
    setUserProfile(null);
    setFirestoreReady(false);
  };

  return (
    <AuthContext.Provider value={{ user, userProfile, loading, firestoreReady, login, loginWithGoogle, signup, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
