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
  category,
}) {
  const docRef = await addDoc(subscriptionsCol, {
    user_id: auth.currentUser.uid,
    service_name,
    amount,
    billing_cycle,
    next_billing_date,
    category: category || "Other",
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

///////////////////////
// BUDGETS COLLECTION //
///////////////////////

const budgetsCol = collection(db, "budgets");

export async function setBudget({ category, monthly_limit, period = "monthly" }) {
  console.log("setBudget called with:", { category, monthly_limit, period });
  console.log("auth.currentUser:", auth.currentUser);

  if (!auth.currentUser) {
    throw new Error("User not authenticated");
  }

  // Check if budget already exists for this category
  const existingBudgets = await getBudgets();
  const existingBudget = existingBudgets.find(b => b.category === category);

  if (existingBudget) {
    // Update existing budget
    const docRef = doc(db, "budgets", existingBudget.id);
    await updateDoc(docRef, {
      monthly_limit: Number(monthly_limit),
      period,
      updated_at: serverTimestamp(),
    });
    console.log("Budget updated, doc ID:", existingBudget.id);
    return existingBudget.id;
  } else {
    // Create new budget
    const docRef = await addDoc(budgetsCol, {
      user_id: auth.currentUser.uid,
      category,
      monthly_limit: Number(monthly_limit),
      period,
      created_at: serverTimestamp(),
      updated_at: serverTimestamp(),
    });
    console.log("Budget created, doc ID:", docRef.id);
    return docRef.id;
  }
}

export async function getBudgets() {
  if (!auth.currentUser) {
    console.log("getBudgets: No authenticated user");
    return [];
  }
  const q = query(budgetsCol, where("user_id", "==", auth.currentUser.uid));
  const snapshot = await getDocs(q);
  return snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
}

export async function deleteBudget(id) {
  if (!auth.currentUser) {
    throw new Error("User not authenticated");
  }
  if (!id) {
    throw new Error("Budget ID is required for deletion");
  }
  const docRef = doc(db, "budgets", id);
  await deleteDoc(docRef);
}

/////////////////////////////
// NOTIFICATIONS COLLECTION //
/////////////////////////////

const notificationsCol = collection(db, "notifications");

export async function getNotificationSettings() {
  if (!auth.currentUser) {
    throw new Error("User not authenticated");
  }

  const q = query(notificationsCol, where("user_id", "==", auth.currentUser.uid));
  const snapshot = await getDocs(q);

  if (snapshot.docs.length > 0) {
    const doc = snapshot.docs[0];
    return { id: doc.id, ...doc.data() };
  }

  // Return default settings if none exist
  return {
    budgetAlerts: true,
    weeklySummary: true,
    monthlyReport: false,
    spendingReminders: false,
  };
}

export async function updateNotificationSettings(settings) {
  if (!auth.currentUser) {
    throw new Error("User not authenticated");
  }

  const q = query(notificationsCol, where("user_id", "==", auth.currentUser.uid));
  const snapshot = await getDocs(q);

  if (snapshot.docs.length > 0) {
    // Update existing settings
    const docRef = doc(db, "notifications", snapshot.docs[0].id);
    await updateDoc(docRef, {
      ...settings,
      updated_at: serverTimestamp(),
    });
  } else {
    // Create new settings document
    await addDoc(notificationsCol, {
      user_id: auth.currentUser.uid,
      ...settings,
      created_at: serverTimestamp(),
      updated_at: serverTimestamp(),
    });
  }
}

///////////////////////////////
// RECURRING TRANSACTIONS //
///////////////////////////////

const recurringCol = collection(db, "recurring");

export async function addRecurringTransaction({ title, amount, category, type, frequency, startDate }) {
  if (!auth.currentUser) {
    throw new Error("User not authenticated");
  }

  const docRef = await addDoc(recurringCol, {
    user_id: auth.currentUser.uid,
    title,
    amount,
    category,
    type, // 'income' or 'expense'
    frequency, // 'daily', 'weekly', 'monthly', 'yearly'
    start_date: startDate,
    is_active: true,
    created_at: serverTimestamp(),
    updated_at: serverTimestamp(),
  });
  return docRef.id;
}

export async function getRecurringTransactions() {
  const q = query(recurringCol, where("user_id", "==", auth.currentUser.uid));
  const snapshot = await getDocs(q);
  return snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
}

export async function updateRecurringTransaction(id, data) {
  const docRef = doc(db, "recurring", id);
  await updateDoc(docRef, { ...data, updated_at: serverTimestamp() });
}

export async function deleteRecurringTransaction(id) {
  const docRef = doc(db, "recurring", id);
  await deleteDoc(docRef);
}

export async function processRecurringTransactions() {
  // This function would be called by a scheduled job to create actual transactions
  // For now, it's a placeholder for future implementation
  const recurring = await getRecurringTransactions();
  const now = new Date();

  for (const item of recurring) {
    if (!item.is_active) continue;

    const startDate = item.start_date.toDate();
    const shouldProcess = shouldProcessRecurringItem(item, startDate, now);

    if (shouldProcess) {
      // Create actual transaction
      if (item.type === 'expense') {
        await addExpense({
          title: item.title,
          amount: item.amount,
          category: item.category,
          date: now.toISOString().split('T')[0],
        });
      } else {
        await addIncome({
          title: item.title,
          amount: item.amount,
          category: item.category,
          date: now.toISOString().split('T')[0],
        });
      }

      // Update last processed date
      await updateRecurringTransaction(item.id, {
        last_processed: now,
      });
    }
  }
}

function shouldProcessRecurringItem(item, startDate, now) {
  // Simple logic - in a real app, this would be more sophisticated
  const daysSinceStart = Math.floor((now - startDate) / (1000 * 60 * 60 * 24));

  switch (item.frequency) {
    case 'daily':
      return daysSinceStart > 0 && (!item.last_processed || daysSinceStart > Math.floor((now - item.last_processed.toDate()) / (1000 * 60 * 60 * 24)));
    case 'weekly':
      return daysSinceStart >= 7 && (!item.last_processed || daysSinceStart >= Math.floor((now - item.last_processed.toDate()) / (1000 * 60 * 60 * 24)) + 7);
    case 'monthly':
      const monthsSinceStart = Math.floor(daysSinceStart / 30);
      const lastProcessedMonths = item.last_processed ? Math.floor((now - item.last_processed.toDate()) / (1000 * 60 * 60 * 24 * 30)) : 0;
      return monthsSinceStart > lastProcessedMonths;
    case 'yearly':
      const yearsSinceStart = Math.floor(daysSinceStart / 365);
      const lastProcessedYears = item.last_processed ? Math.floor((now - item.last_processed.toDate()) / (1000 * 60 * 60 * 24 * 365)) : 0;
      return yearsSinceStart > lastProcessedYears;
    default:
      return false;
  }
}

///////////////////////////////
// SAVINGS GOALS //
///////////////////////////////

const savingsGoalsCol = collection(db, "savings_goals");

export async function addSavingsGoal({ title, targetAmount, currentAmount, deadline, description }) {
  if (!auth.currentUser) {
    throw new Error("User not authenticated");
  }

  const docRef = await addDoc(savingsGoalsCol, {
    user_id: auth.currentUser.uid,
    title,
    target_amount: Number(targetAmount),
    current_amount: Number(currentAmount || 0),
    deadline: deadline ? new Date(deadline) : null,
    description: description || "",
    is_completed: false,
    created_at: serverTimestamp(),
    updated_at: serverTimestamp(),
  });
  return docRef.id;
}

export async function getSavingsGoals() {
  const q = query(savingsGoalsCol, where("user_id", "==", auth.currentUser.uid));
  const snapshot = await getDocs(q);
  return snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
}

export async function updateSavingsGoal(id, data) {
  const docRef = doc(db, "savings_goals", id);
  await updateDoc(docRef, { ...data, updated_at: serverTimestamp() });
}

export async function deleteSavingsGoal(id) {
  const docRef = doc(db, "savings_goals", id);
  await deleteDoc(docRef);
}

export async function addToSavingsGoal(id, amount) {
  // Get current goal
  const goals = await getSavingsGoals();
  const goal = goals.find(g => g.id === id);

  if (!goal) {
    throw new Error("Savings goal not found");
  }

  const newAmount = goal.current_amount + Number(amount);
  const isCompleted = newAmount >= goal.target_amount;

  await updateSavingsGoal(id, {
    current_amount: newAmount,
    is_completed: isCompleted,
  });

  return { newAmount, isCompleted };
}