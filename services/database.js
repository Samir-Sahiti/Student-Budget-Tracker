import { 
  collection, addDoc, getDocs, updateDoc, deleteDoc, doc, query, where, serverTimestamp 
} from "firebase/firestore";
import { db } from "../firebase";
import { auth } from "../firebase";

//////////////////////////
// EXPENSES COLLECTION //
//////////////////////////

const expensesCol = collection(db, "expenses");

// Add new expense
export async function addExpense({ title, amount, category, date }) {
  try {
    const docRef = await addDoc(expensesCol, {
      user_id: auth.currentUser.uid,
      title,
      amount,
      category,
      date,
      created_at: serverTimestamp(),
      updated_at: serverTimestamp(),
    });
    return docRef.id;
  } catch (error) {
    console.error("Error adding expense:", error);
    throw error;
  }
}

// Get all expenses for current user
export async function getExpenses() {
  try {
    const q = query(expensesCol, where("user_id", "==", auth.currentUser.uid));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  } catch (error) {
    console.error("Error fetching expenses:", error);
    throw error;
  }
}

// Update expense by document ID
export async function updateExpense(id, data) {
  try {
    const docRef = doc(db, "expenses", id);
    await updateDoc(docRef, { ...data, updated_at: serverTimestamp() });
  } catch (error) {
    console.error("Error updating expense:", error);
    throw error;
  }
}

// Delete expense by document ID
export async function deleteExpense(id) {
  try {
    const docRef = doc(db, "expenses", id);
    await deleteDoc(docRef);
  } catch (error) {
    console.error("Error deleting expense:", error);
    throw error;
  }
}

//////////////////////////////
// SUBSCRIPTIONS COLLECTION //
//////////////////////////////

const subscriptionsCol = collection(db, "subscriptions");

export async function addSubscription({ service_name, amount, billing_cycle, next_billing_date }) {
  try {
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
  } catch (error) {
    console.error("Error adding subscription:", error);
    throw error;
  }
}

export async function getSubscriptions() {
  try {
    const q = query(subscriptionsCol, where("user_id", "==", auth.currentUser.uid));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  } catch (error) {
    console.error("Error fetching subscriptions:", error);
    throw error;
  }
}

export async function updateSubscription(id, data) {
  try {
    const docRef = doc(db, "subscriptions", id);
    await updateDoc(docRef, { ...data, updated_at: serverTimestamp() });
  } catch (error) {
    console.error("Error updating subscription:", error);
    throw error;
  }
}

export async function deleteSubscription(id) {
  try {
    const docRef = doc(db, "subscriptions", id);
    await deleteDoc(docRef);
  } catch (error) {
    console.error("Error deleting subscription:", error);
    throw error;
  }
}

///////////////////////
// INCOME COLLECTION //
///////////////////////

const incomeCol = collection(db, "Income");

export async function addIncome({ source, amount, date }) {
  try {
    const docRef = await addDoc(incomeCol, {
      user_id: auth.currentUser.uid,
      source,
      amount,
      date,
      created_at: serverTimestamp(),
      updated_at: serverTimestamp(),
    });
    return docRef.id;
  } catch (error) {
    console.error("Error adding income:", error);
    throw error;
  }
}

export async function getIncome() {
  try {
    const q = query(incomeCol, where("user_id", "==", auth.currentUser.uid));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  } catch (error) {
    console.error("Error fetching income:", error);
    throw error;
  }
}

export async function updateIncome(id, data) {
  try {
    const docRef = doc(db, "income", id);
    await updateDoc(docRef, { ...data, updated_at: serverTimestamp() });
  } catch (error) {
    console.error("Error updating income:", error);
    throw error;
  }
}

export async function deleteIncome(id) {
  try {
    const docRef = doc(db, "income", id);
    await deleteDoc(docRef);
  } catch (error) {
    console.error("Error deleting income:", error);
    throw error;
  }
}