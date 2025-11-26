export const fetchCustomerTransactions = async () => {
  try {
    const response = await fetch("/customerTransactionsMock.json");
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    const data = await response.json();
    return data;
    
  } catch (error) {
    console.error("Failed to load customer transactions:", error);
    throw error;
  }
};
