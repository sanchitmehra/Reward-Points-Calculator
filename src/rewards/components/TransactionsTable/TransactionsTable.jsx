import { useEffect, useState, useCallback, useMemo } from 'react';
import { fetchCustomerTransactions } from "../../../services/customerTransactionsService";
import { MonthRangeControls } from '../MonthRangeControls';
import { Pagination } from '../Pagination';
import "./TransactionsTable.css";

export const TransactionsTable = () => {
    const [customerIdToTransactionDetailsMap, setCustomerIdToTransactionDetailsMap] = useState({});
    const [currentPage, setCurrentPage] = useState(1);
    const pageSize = 6;
    const [startOffset, setStartOffset] = useState(1);

    useEffect(() => {
        const loadCustomerTransactions = async () => {
            try {
                const data = await fetchCustomerTransactions();
                createCustomerIdToTransactionDetailsMap(data);
            } catch (error) {
                console.error("Error fetching customer transactions:", error);
            }
        };
        loadCustomerTransactions();
    }, []);

    const calculateRewardsForTransaction = useCallback((amount) => {
        if (typeof amount !== "number" || amount <= 50) return 0;
        if (amount <= 100) return amount - 50;
        return 50 + 2 * (amount - 100);
    }, []);

    const createCustomerIdToTransactionDetailsMap = useCallback((customerTransactionsData) => {
        // this function creates a map with key as customerId and values as objects of all the transactions details like amount, rewardPoints, date.
        const map = {};
        customerTransactionsData.forEach((transaction) => {
            if (!map[transaction.customerId]) {
                map[transaction.customerId] = {
                    customerName: transaction.customerName,
                    transactions: {}
                };
            }
            transaction.transactions.forEach((customerTransaction) => {
                const transactionId = customerTransaction.id;
                const amount = Math.round(customerTransaction.amount);
                const date = customerTransaction.date;
                const rewardPoints = calculateRewardsForTransaction(amount);

                map[transaction.customerId].transactions[transactionId] = {
                    amount,
                    date,
                    rewardPoints
                };
            });
        });
        setCustomerIdToTransactionDetailsMap(map);
    }, [calculateRewardsForTransaction]);

    const calculateRewardsFor3MonthWindowAndTotal = (startOffset) => {
        const result = {};
        if (!customerIdToTransactionDetailsMap || Object.keys(customerIdToTransactionDetailsMap).length === 0) {
            return result;
        }
        const now = new Date();

        for (const customerId in customerIdToTransactionDetailsMap) {
            const summary = {
                customerName: customerIdToTransactionDetailsMap[customerId].customerName,
                month1: 0,
                month2: 0,
                month3: 0,
                total: 0
            };

            const transactions = customerIdToTransactionDetailsMap[customerId].transactions;

            for (const transactionId in transactions) {
                const { rewardPoints, date } = transactions[transactionId];
                summary.total += rewardPoints;

                // Parse date
                const [day, month, year] = date.split("-");
                const transactionDate = new Date(`${year}-${month}-${day}`);

                // How many months ago this transaction happened
                const diff =
                    (now.getFullYear() - transactionDate.getFullYear()) * 12 +
                    (now.getMonth() - transactionDate.getMonth());

                // reward point calculation for dynamic 3 month window
                if (diff === startOffset - 1) summary.month1 += rewardPoints;
                if (diff === startOffset) summary.month2 += rewardPoints;
                if (diff === startOffset + 1) summary.month3 += rewardPoints;
            }
            result[customerId] = summary;
        }
        return result;
    };

    const rewardsByCustomer = useMemo(
        () => calculateRewardsFor3MonthWindowAndTotal(startOffset),
        [customerIdToTransactionDetailsMap, startOffset]
    );

    const customerIds = Object.keys(rewardsByCustomer);

    const totalPages = Math.ceil(customerIds.length / pageSize);
    const startIndex = (currentPage - 1) * pageSize;
    const currentCustomerIds = customerIds.slice(startIndex, startIndex + pageSize);

    return (
        <div className="rewards-container">
            <p className="rewards-title">Total Customer Reward points and over 3 month period.</p>
            <div className="month-controls">
            <MonthRangeControls
                startOffset={startOffset}
                onChange={setStartOffset}
            />
            </div>
            <div className="table-wrapper">
                <table className="rewards-table">
                    <thead>
                        <tr>
                            <th>Customer Name</th>
                            <th>{startOffset} {startOffset > 1 ? 'Months ' : 'Month '} ago</th>
                            <th>{startOffset + 1} Months ago</th>
                            <th>{startOffset + 2}  Months ago</th>
                            <th>Total Rewards (last 12 months)</th>
                        </tr>
                    </thead>

                    <tbody>
                        {currentCustomerIds.map((customerId) => {
                            const customer = rewardsByCustomer[customerId];

                            return (
                                <tr key={customerId}>
                                    <td>{customer.customerName}</td>
                                    <td>{customer.month1}</td>
                                    <td>{customer.month2}</td>
                                    <td>{customer.month3}</td>
                                    <td className="total-cell">{customer.total}</td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
            <div className="pagination-container">
                <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage}></Pagination>
            </div>
        </div>
    );
};