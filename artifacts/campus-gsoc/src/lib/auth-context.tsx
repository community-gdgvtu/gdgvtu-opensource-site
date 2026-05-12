import React, { createContext, useContext, useEffect, useState } from "react";
import { User as FirebaseUser, onAuthStateChanged } from "firebase/auth";
import { auth, signInWithGoogle, signOutUser } from "./firebase";
import { setAuthTokenGetter } from "@workspace/api-client-react";
import { useCreateUser, useGetMe, User as DbUser } from "@workspace/api-client-react";

interface AuthContextType {
  currentUser: FirebaseUser | null;
  dbUser: DbUser | null;
  isLoading: boolean;
  signIn: () => Promise<void>;
  signOut: () => Promise<void>;
  role: string | null;
}

const AuthContext = createContext<AuthContextType>({
  currentUser: null,
  dbUser: null,
  isLoading: true,
  signIn: async () => {},
  signOut: async () => {},
  role: null,
});

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<FirebaseUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const createUser = useCreateUser();
  const { data: dbUser, refetch: refetchUser } = useGetMe({
    query: {
      enabled: !!currentUser,
      retry: false,
    }
  });

  useEffect(() => {
    // Setup API client auth token getter
    setAuthTokenGetter(async () => {
      if (auth.currentUser) {
        return auth.currentUser.getIdToken();
      }
      return null;
    });

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      if (user) {
        // Sync user to DB
        try {
          await createUser.mutateAsync({
            data: {
              email: user.email || "",
              name: user.displayName || "",
              firebaseUid: user.uid,
              avatar: user.photoURL || undefined,
            }
          });
          await refetchUser();
        } catch (error) {
          console.error("Failed to sync user", error);
        }
      }
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, [createUser, refetchUser]);

  const signIn = async () => {
    await signInWithGoogle();
  };

  const signOut = async () => {
    await signOutUser();
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        dbUser: dbUser ?? null,
        isLoading,
        signIn,
        signOut,
        role: dbUser?.role ?? null,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuthContext = () => useContext(AuthContext);
