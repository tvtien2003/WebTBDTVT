// src/contexts/AuthContext.tsx
import React, { createContext, useContext, useState, ReactNode, useEffect } from "react";
import { auth, db } from "../firebase";
import { signInWithEmailAndPassword, signOut, onAuthStateChanged, User as FirebaseUser } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";

// Kiểu user với uid, name, role
export type UserInfo = {
  uid: string;
  name: string;
  role: "admin" | "staff";
};

interface AuthContextType {
  firebaseUser: FirebaseUser | null;
  userInfo: UserInfo | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [userInfo, setUserInfo] = useState<UserInfo | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (u) => {
      setFirebaseUser(u);
      if (u) {
        try {
          const docSnap = await getDoc(doc(db, "users", u.uid));
          if (docSnap.exists()) {
            const data = docSnap.data();
            setUserInfo({
              uid: u.uid,
              name: data.name || u.email || "Người dùng",
              role: (data.role as "admin" | "staff") || "staff",
            });
          }
        } catch (err) {
          console.error("Lỗi lấy user info:", err);
        }
      } else {
        setUserInfo(null);
      }
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  const login = async (email: string, password: string) => {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    setFirebaseUser(userCredential.user);

    try {
      const docSnap = await getDoc(doc(db, "users", userCredential.user.uid));
      if (docSnap.exists()) {
        const data = docSnap.data();
        setUserInfo({
          uid: userCredential.user.uid,
          name: data.name || userCredential.user.email || "Người dùng",
          role: (data.role as "admin" | "staff") || "staff",
        });
      }
    } catch (err) {
      console.error("Lỗi lấy user info:", err);
    }
  };

  const logout = async () => {
    await signOut(auth);
    setFirebaseUser(null);
    setUserInfo(null);
  };

  return (
    <AuthContext.Provider value={{ firebaseUser, userInfo, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
};
