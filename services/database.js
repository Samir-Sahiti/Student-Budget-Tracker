import {
  collection,
  addDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  doc,
  query,
  where,
  serverTimestamp,
} from "firebase/firestore";
import { db, auth } from "../firebase";

//////////////////////////
// EXPENSES COLLECTION //
//////////////////////////

const expensesCol = collection(db, "expenses");

export async function addExpense({ title, amount, category, date }) {
  console.log("addExpense called with:", { title, amount, category, date });
  console.log("auth.currentUser:", auth.currentUser);

  if (!auth.currentUser) {
    throw new Error("User not authenticated");
  }

  const docRef = await addDoc(expensesCol, {
    user_id: auth.currentUser.uid,
    title,
    amount,
    category,
    date,
    created_at: serverTimestamp(),
    updated_at: serverTimestamp(),
  });
  console.log("addExpense successful, doc ID:", docRef.id);
  return docRef.id;
}

export async function getExpenses() {
  const q = query(expensesCol, where("user_id", "==", auth.currentUser.uid));
  const snapshot = await getDocs(q);
  return snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
}

export async function updateExpense(id, data) {
  const docRef = doc(db, "expenses", id);
  await updateDoc(docRef, { ...data, updated_at: serverTimestamp() });
}

export async function deleteExpense(id) {
  const docRef = doc(db, "expenses", id);
  await deleteDoc(docRef);
}

//////////////////////////////
// SUBSCRIPTIONS COLLECTION //
//////////////////////////////

const subscriptionsCol = collection(db, "subscriptions");

export async function addSubscription({
  service_name,
  amount,
  billing_cycle,
  next_billing_date,
}) {
  const docRef = await addDoc(subscriptionsCol, {
    user_id: auth.currentUser.uid,
    service_name,
    amount,
    billing_cycle,
    next_billing_date,
    created_at: serverTimestamp(),
    updated_at: serverTimestamp(),
  });
  return docRef.id;
}

export async function getSubscriptions() {
  const q = query(
    subscriptionsCol,
    where("user_id", "==", auth.currentUser.uid)
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
}

export async function updateSubscription(id, data) {
  const docRef = doc(db, "subscriptions", id);
  await updateDoc(docRef, { ...data, updated_at: serverTimestamp() });
}

export async function deleteSubscription(id) {
  const docRef = doc(db, "subscriptions", id);
  await deleteDoc(docRef);
}

///////////////////////
// INCOME COLLECTION //
///////////////////////

// ✅ FIXED: consistent lowercase collection name
const incomeCol = collection(db, "income");

export async function addIncome({ source, amount, date }) {
  console.log("addIncome called with:", { source, amount, date });
  console.log("auth.currentUser:", auth.currentUser);

  if (!auth.currentUser) {
    throw new Error("User not authenticated");
  }

  const docRef = await addDoc(incomeCol, {
    user_id: auth.currentUser.uid,
    source,
    amount,
    date,
    created_at: serverTimestamp(),
    updated_at: serverTimestamp(),
  });
  console.log("addIncome successful, doc ID:", docRef.id);
  return docRef.id;
}

export async function getIncome() {
  const q = query(incomeCol, where("user_id", "==", auth.currentUser.uid));
  const snapshot = await getDocs(q);
  return snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
}

export async function updateIncome(id, data) {
  const docRef = doc(db, "income", id);
  await updateDoc(docRef, { ...data, updated_at: serverTimestamp() });
}

export async function deleteIncome(id) {
  const docRef = doc(db, "income", id);
  await deleteDoc(docRef);
}