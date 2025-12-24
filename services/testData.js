import { addExpense, addSubscription, addIncome } from "./database";

// Add 5 test expenses
export async function addTestExpenses() {
  const testExpenses = [
    { title: "Coffee", amount: 3.5, category: "Food", date: new Date() },
    { title: "Bus Ticket", amount: 2.0, category: "Transport", date: new Date() },
    { title: "Lunch", amount: 7.5, category: "Food", date: new Date() },
    { title: "Notebook", amount: 4.0, category: "Supplies", date: new Date() },
    { title: "Netflix", amount: 9.99, category: "Subscriptions", date: new Date() },
  ];

  for (const exp of testExpenses) {
    await addExpense(exp);
  }
  console.log("✅ 5 test expenses added");
}

// Add 5 test subscriptions
export async function addTestSubscriptions() {
  const testSubs = [
    { service_name: "Spotify", amount: 9.99, billing_cycle: "Monthly", next_billing_date: new Date() },
    { service_name: "Netflix", amount: 12.99, billing_cycle: "Monthly", next_billing_date: new Date() },
    { service_name: "YouTube Premium", amount: 11.99, billing_cycle: "Monthly", next_billing_date: new Date() },
    { service_name: "Adobe CC", amount: 19.99, billing_cycle: "Monthly", next_billing_date: new Date() },
    { service_name: "Dropbox", amount: 9.99, billing_cycle: "Monthly", next_billing_date: new Date() },
  ];

  for (const sub of testSubs) {
    await addSubscription(sub);
  }
  console.log("✅ 5 test subscriptions added");
}

// Add 5 test income items
export async function addTestIncome() {
  const testIncome = [
    { source: "Part-time job", amount: 200, date: new Date() },
    { source: "Freelance", amount: 150, date: new Date() },
    { source: "Gift", amount: 50, date: new Date() },
    { source: "Scholarship", amount: 300, date: new Date() },
    { source: "Selling old books", amount: 40, date: new Date() },
  ];

  for (const inc of testIncome) {
    await addIncome(inc);
  }
  console.log("✅ 5 test income items added");
}

// Helper to add all test data
export async function addAllTestData() {
  await addTestExpenses();
  await addTestSubscriptions();
  await addTestIncome();
  console.log("🎉 All test data added!");
}
