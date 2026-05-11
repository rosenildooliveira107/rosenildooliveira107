import { auth, db } from '../firebase';
import { 
  collection, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc, 
  getDocs, 
  query, 
  where,
  serverTimestamp,
  Timestamp 
} from 'firebase/firestore';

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
  }
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export interface Sermon {
  id?: string;
  title: string;
  scripture: string;
  objective: string;
  introduction: string;
  historyContext: string;
  originalWords: { word: string; language: string; meaning: string }[];
  divisions: { title: string; content: string }[];
  illustrations: string;
  applications: string;
  conclusion: string;
  appeal: string;
  biblicalBook: string;
  character: string;
  series: string;
  church: string;
  date: any;
  theme: string;
  ownerId: string;
  updatedAt: any;
  createdAt: any;
}

export const sermonService = {
  async createSermon(sermon: Omit<Sermon, 'id' | 'createdAt' | 'updatedAt'>) {
    const path = 'sermons';
    try {
      return await addDoc(collection(db, path), {
        ...sermon,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  },

  async updateSermon(id: string, updates: Partial<Sermon>) {
    const path = `sermons/${id}`;
    try {
      const docRef = doc(db, 'sermons', id);
      await updateDoc(docRef, {
        ...updates,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  },

  async getUserSermons(userId: string) {
    const path = 'sermons';
    try {
      const q = query(collection(db, path), where('ownerId', '==', userId));
      const querySnapshot = await getDocs(q);
      return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Sermon));
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  },

  async deleteSermon(id: string) {
    const path = `sermons/${id}`;
    try {
      await deleteDoc(doc(db, 'sermons', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  }
};
