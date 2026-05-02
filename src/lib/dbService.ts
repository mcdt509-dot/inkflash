import { 
  collection, 
  doc, 
  getDoc, 
  getDocs, 
  setDoc, 
  updateDoc, 
  deleteDoc, 
  query, 
  where, 
  orderBy, 
  addDoc, 
  FieldValue,
  serverTimestamp,
  increment,
  limit
} from "firebase/firestore";
import { db, auth } from "./firebase";

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
  }
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Designs
export const getDesigns = async (tag?: string) => {
  const path = 'designs';
  try {
    let q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(50));
    if (tag) {
      q = query(q, where('tags', 'array-contains', tag));
    }
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
};

export const createDesign = async (designData: any) => {
  const path = 'designs';
  try {
    const docRef = await addDoc(collection(db, path), {
      ...designData,
      createdAt: serverTimestamp(),
      likesCount: 0,
      authorId: auth.currentUser?.uid,
      authorEmail: auth.currentUser?.email
    });
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
};

export const likeDesign = async (designId: string) => {
  const uid = auth.currentUser?.uid;
  if (!uid) return;

  const likeId = `${uid}_${designId}`;
  const likePath = `likes/${likeId}`;
  const designPath = `designs/${designId}`;

  try {
    await setDoc(doc(db, 'likes', likeId), {
      userId: uid,
      designId: designId,
      createdAt: serverTimestamp()
    });
    await updateDoc(doc(db, 'designs', designId), {
      likesCount: increment(1)
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, likePath);
  }
};

// Users
export const getArtistProfile = async (userId: string) => {
  const path = `users/${userId}`;
  try {
    const docSnap = await getDoc(doc(db, 'users', userId));
    return docSnap.exists() ? docSnap.data() : null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
};

export const updateArtistProfile = async (userId: string, data: any) => {
  const path = `users/${userId}`;
  try {
    await setDoc(doc(db, 'users', userId), data, { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
};
