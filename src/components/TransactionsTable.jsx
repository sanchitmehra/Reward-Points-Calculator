import { useEffect, useState } from 'react';

export const TransactionsTable = () => {
    const [customerIdToTransactionDetailsMap, setCustomerIdToTransactionDetailsMap] = useState({});

    useEffect(() => {
        const loadCustomerTransactions = async () => {
            try {
                const res = await fetch("/customerTransactionsMock.json");
                const data = await res.json();
                createCustomerIdToTransactionDetailsMap(data);
            } catch (error) {
                console.error("Failed to load data:", error);
            }
        };

        loadCustomerTransactions();
    }, []);

    const calculateRewardsForTransaction = (amount) => {
        let rewards = 0;
        if (typeof amount !== "number") {
            return 0;
        }
        if (amount <= 50) {
            return 0;
        }
        if (amount >= 51 && amount < 101) {
            rewards = amount - 50;
        }
        if (amount > 100) {
            rewards = 50 + (2 * (amount - 100));
        }
        return rewards;
    };

    const createCustomerIdToTransactionDetailsMap = (customerTransactionsData) => {

        //  this function creates a map with key as customerId and values as objects of all the transactions details as shown below.
        //   {
        //     'customerId': {
        //         'transactionId1': {
        //             'amount': 120,
        //             'rewardPoints': 90
        //             'date': '02-09-2025' 
        //         },
        //          'transactionId2': {
        //           ....
        //     },
        //   } 

        const map = {};
        customerTransactionsData.forEach((transaction) => {
            if (!map[transaction.customerId]) {
                map[transaction.customerId] = {
                    customerName: transaction.customerName,
                    transactions: {}
                };
            }
            transaction.transactions.forEach((trsncn) => {
                const transactionId = trsncn.id;
                const amount = trsncn.amount;
                const date = trsncn.date;
                const rewardPoints = calculateRewardsForTransaction(amount);

                map[transaction.customerId].transactions[transactionId] = {
                    amount,
                    date,
                    rewardPoints
                };
            });
        });
        setCustomerIdToTransactionDetailsMap(map);
    };

    const calculateRewardsForAllCustomersLastThreeMonths = () => {
        const result = {};

        if (!customerIdToTransactionDetailsMap || Object.keys(customerIdToTransactionDetailsMap).length === 0) {
            return result;
        }
        const now = new Date();

        for (const customerId in customerIdToTransactionDetailsMap) {
            const customerResult = {
                lastMonth: 0,
                secondLastMonth: 0,
                thirdLastMonth: 0,
                lastThreeMonthsTotal: 0,
            };

            const transactions = customerIdToTransactionDetailsMap[customerId].transactions;
            const customerName = customerIdToTransactionDetailsMap[customerId].customerName;

            for (const transactionId in transactions) {
                const { rewardPoints, date } = transactions[transactionId];

                const [day, month, year] = date.split("-");
                const transactionDate = new Date(`${year}-${month}-${day}`);

                const monthsDiff =
                    (now.getFullYear() - transactionDate.getFullYear()) * 12 +
                    (now.getMonth() - transactionDate.getMonth());

                // add reward points per month per customer
                if (monthsDiff === 0) {
                    customerResult.lastMonth += rewardPoints;
                } else if (monthsDiff === 1) {
                    customerResult.secondLastMonth += rewardPoints;
                } else if (monthsDiff === 2) {
                    customerResult.thirdLastMonth += rewardPoints;
                }
            }

            // calcultaing total rewards for last 3 months per customer
            customerResult.lastThreeMonthsTotal =
                customerResult.lastMonth +
                customerResult.secondLastMonth +
                customerResult.thirdLastMonth;

            result[customerId] = {
                customerName,
                ...customerResult
            };
        }
        return result;
    };

    const rewardsByCustomer = calculateRewardsForAllCustomersLastThreeMonths();

    return (
        <>
            <table cellPadding="5" cellSpacing="0" border={1}>
                <thead>
                    <tr>
                        <th>Customer Name</th>
                        <th>Current Month Rewards</th>
                        <th>Previous Month Rewards</th>
                        <th>2 months ago Rewards</th>
                        <th>Total Rewards</th>
                    </tr>
                </thead>

                <tbody>
                    {Object.keys(rewardsByCustomer).map((customerId) => {
                        const customer = rewardsByCustomer[customerId];
                        return (
                            <tr key={customerId}>
                                <td>{customer.customerName}</td>
                                <td>{customer.lastMonth}</td>
                                <td>{customer.secondLastMonth}</td>
                                <td>{customer.thirdLastMonth}</td>
                                <td>{customer.lastThreeMonthsTotal}</td>
                            </tr>
                        )
                    })
                    }
                </tbody>
            </table>
        </>
    );
};