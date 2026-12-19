import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import {
  getFirestore,
  collection,
  getDocs,
  addDoc,
  doc,
  setDoc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
  orderBy,
  query,
  type UpdateData,
  type DocumentData,
} from 'firebase/firestore';

const firebaseConfig = {
  apiKey: 'AIzaSyDGEdXtSGLwCfbfZN2AqBUCp_hF6n_CxgM',
  authDomain: 'eec-web-9dc10.firebaseapp.com',
  projectId: 'eec-web-9dc10',
  storageBucket: 'eec-web-9dc10.firebasestorage.app',
  messagingSenderId: '842420744931',
  appId: '1:842420744931:web:ccebeac027d9789d458bd6',
  measurementId: 'G-BFL7TGX1DD',
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });
export const db = getFirestore(app);

export async function fetchCollectionSafe<T>(
  collectionName: string,
  orderField?: string
): Promise<(T & { id: string })[]> {
  try {
    const colRef = collection(db, collectionName);
    const q = orderField ? query(colRef, orderBy(orderField, 'desc')) : colRef;
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as T) }));
  } catch {
    return [];
  }
}

export async function addDocumentSafe(
  collectionName: string,
  data: Record<string, unknown>
): Promise<string | null> {
  try {
    const docRef = await addDoc(collection(db, collectionName), {
      ...data,
      createdAt: serverTimestamp(),
    });
    return docRef.id;
  } catch {
    return null;
  }
}

export async function upsertMemberByEmailSafe(
  email: string,
  data: Record<string, unknown>
): Promise<void> {
  try {
    const safeId = email.toLowerCase().replace(/[^a-z0-9]/g, '_');
    await setDoc(
      doc(db, 'members', safeId),
      { ...data, updatedAt: serverTimestamp() },
      { merge: true }
    );
  } catch {
    // Graceful fallback if offline or rules restrict writes
  }
}

export async function updateDocumentSafe(
  collectionName: string,
  id: string,
  data: UpdateData<DocumentData>
): Promise<void> {
  try {
    await updateDoc(doc(db, collectionName, id), data);
  } catch {
    // Local state stays updated even if Firestore rules restrict writes
  }
}

export async function deleteDocumentSafe(
  collectionName: string,
  id: string
): Promise<void> {
  try {
    await deleteDoc(doc(db, collectionName, id));
  } catch {
    // Ignore if offline or restricted
  }
}
