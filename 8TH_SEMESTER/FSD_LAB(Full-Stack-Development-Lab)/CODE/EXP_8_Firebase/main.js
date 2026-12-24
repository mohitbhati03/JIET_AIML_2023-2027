import { auth, db } from './firebase.js';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword,
         signOut, onAuthStateChanged } from 'firebase/auth';
import { collection, addDoc, deleteDoc, doc, onSnapshot,
         query, orderBy, serverTimestamp } from 'firebase/firestore';

const $ = (id) => document.getElementById(id);
const showError = (err) => ($('error').textContent = err.message);
let stopListening = null;

const credentials = () => [auth, $('email').value.trim(), $('password').value];
$('signup').onclick = () => createUserWithEmailAndPassword(...credentials()).catch(showError);
$('login').onclick = () => signInWithEmailAndPassword(...credentials()).catch(showError);
$('logout').onclick = () => signOut(auth);

onAuthStateChanged(auth, (user) => {
  $('authBox').hidden = !!user;
  $('appBox').hidden = !user;
  $('error').textContent = '';
  stopListening?.();
  stopListening = null;
  $('notes').innerHTML = '';
  if (!user) return;

  $('who').textContent = user.email;
  const notesRef = collection(db, 'users', user.uid, 'notes');

  // Real-time listener: runs again whenever the data changes
  stopListening = onSnapshot(query(notesRef, orderBy('createdAt', 'desc')), (snap) => {
    $('notes').innerHTML = '';
    snap.forEach((d) => {
      const li = document.createElement('li');
      li.textContent = d.data().text;
      const del = document.createElement('button');
      del.textContent = 'Delete';
      del.onclick = () => deleteDoc(doc(db, 'users', user.uid, 'notes', d.id)).catch(showError);
      li.appendChild(del);
      $('notes').appendChild(li);
    });
  }, showError);

  $('noteForm').onsubmit = (e) => {
    e.preventDefault();
    const text = $('note').value.trim();
    if (!text) return;
    addDoc(notesRef, { text, createdAt: serverTimestamp() }).catch(showError);
    $('note').value = '';
  };
});
