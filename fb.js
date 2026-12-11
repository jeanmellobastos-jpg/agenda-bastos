// Conexão com o Firebase (banco de dados e login com Google).
// Usa o mesmo projeto da Célula Recomeço, em coleções separadas (agenda_itens e agenda_config).
// Estas chaves são públicas por natureza: quem protege os dados são as regras de segurança do Firestore,
// que só deixam entrar os e-mails da equipe.
import { initializeApp } from 'https://www.gstatic.com/firebasejs/11.0.2/firebase-app.js';
import { getAuth, onAuthStateChanged, GoogleAuthProvider, signInWithPopup, signInWithRedirect, signOut }
  from 'https://www.gstatic.com/firebasejs/11.0.2/firebase-auth.js';
import { initializeFirestore, persistentLocalCache, persistentMultipleTabManager,
  doc, setDoc, deleteDoc, collection, onSnapshot }
  from 'https://www.gstatic.com/firebasejs/11.0.2/firebase-firestore.js';

const app = initializeApp({
  apiKey: 'AIzaSyCF3U3Oux8WjEmPSfO6an8aUbGweVLaQl8',
  authDomain: 'jeanmellobastos-jpg.github.io',
  projectId: 'celula-recomeco-f1372',
  storageBucket: 'celula-recomeco-f1372.firebasestorage.app',
  messagingSenderId: '610476630743',
  appId: '1:610476630743:web:700d4b76ce7083232f4692',
});
const auth = getAuth(app);
let cache;
try { cache = persistentLocalCache({ tabManager: persistentMultipleTabManager() }); } catch (e) { cache = undefined; }
const db = initializeFirestore(app, { ignoreUndefinedProperties: true, ...(cache ? { localCache: cache } : {}) });

export const quandoLogar = fn => onAuthStateChanged(auth, fn);
export async function entrar() {
  const p = new GoogleAuthProvider(); p.setCustomParameters({ prompt: 'select_account' });
  try { return await signInWithPopup(auth, p); }
  catch (e) {
    if (['auth/popup-blocked', 'auth/operation-not-supported-in-this-environment', 'auth/cancelled-popup-request'].includes(e.code))
      return signInWithRedirect(auth, p);
    throw e;
  }
}
export const sair = () => signOut(auth);

// itens: compromissos, tarefas, metas, lembretes, orçamentos, lançamentos e equipamentos
export const ouvirItens = (ok, erro) => onSnapshot(collection(db, 'agenda_itens'), { includeMetadataChanges: true }, s => ok(s.docs.map(d => ({ ...d.data(), id: d.id })), s.metadata.fromCache), erro);
export const salvarItem = it => setDoc(doc(db, 'agenda_itens', it.id), it);
export const apagarItem = id => deleteDoc(doc(db, 'agenda_itens', id));

// modelos de orçamento por empresa (ficam no banco, não no código público)
export const ouvirModelos = (ok, erro) => onSnapshot(doc(db, 'agenda_config', 'modelos'), s => ok(s.exists() ? s.data() : {}), erro);
export const salvarModelos = m => setDoc(doc(db, 'agenda_config', 'modelos'), m);
