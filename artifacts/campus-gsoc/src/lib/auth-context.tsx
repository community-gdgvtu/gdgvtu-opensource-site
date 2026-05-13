import React, { createContext, useContext, useEffect, useRef, useState } from "react";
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
  needsOnboarding: boolean;
  refetchUser: () => void;
}

const AuthContext = createContext<AuthContextType>({
  currentUser: null,
  dbUser: null,
  isLoading: true,
  signIn: async () => {},
  signOut: async () => {},
  role: null,
  needsOnboarding: false,
  refetchUser: () => {},
});

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<FirebaseUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const createUser = useCreateUser();
  const { data: dbUser, refetch: refetchUser } = useGetMe({
    query: {
      enabled: !!currentUser,
      retry: false,
      // staleTime handled globally in QueryClient
    } as any,
  });

  // Stable refs so the effect never needs them as deps (prevents infinite loop)
  const createUserRef = useRef(createUser);
  const refetchUserRef = useRef(refetchUser);
  createUserRef.current = createUser;
  refetchUserRef.current = refetchUser;

  useEffect(() => {
    setAuthTokenGetter(async () => {
      if (auth.currentUser) {
        return auth.currentUser.getIdToken();
      }
      return null;
    });

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);

      if (user) {
        try {
          await createUserRef.current.mutateAsync({
            data: {
              email: user.email ?? "",
              name: user.displayName ?? "",
              firebaseUid: user.uid,
              avatar: user.photoURL ?? undefined,
            },
          });
          await refetchUserRef.current();
        } catch {
          // User already exists or sync failed — non-fatal, refetch anyway
          await refetchUserRef.current().catch(() => {});
        }
      }

      setIsLoading(false);
    });

    return () => unsubscribe();
  }, []); // Empty deps — only subscribe once on mount

  const signIn = async () => {
    await signInWithGoogle();
  };

  const signOut = async () => {
    await signOutUser();
    setCurrentUser(null);
  };

  // A user needs onboarding if they're signed in, DB user loaded, but haven't set their university yet
  const needsOnboarding = !!(currentUser && !isLoading && dbUser && !dbUser.university);

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        dbUser: dbUser ?? null,
        isLoading,
        signIn,
        signOut,
        role: dbUser?.role ?? null,
        needsOnboarding,
        refetchUser: refetchUserRef.current,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuthContext = () => useContext(AuthContext);
