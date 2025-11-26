import { describe, it, expect, vi } from "vitest";
import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import { TransactionsTable } from "./TransactionsTable";
import * as customerService from "../../../services/customerTransactionsService";

const mockTransactions = [
  {
    customerName: "Akshay",
    customerId: 123,
    transactions: [
      { id: "0001", date: "10-11-2025", amount: 120 },
      { id: "0002", date: "09-10-2025", amount: 180 },
      { id: "0022", date: "09-07-2025", amount: 100 },
      { id: "0012", date: "09-08-2025", amount: 110 }
    ]
  },
  {
    customerName: "Aarav",
    customerId: 456,
    transactions: [
      { id: "1001", date: "10-09-2025", amount: 200 }
    ]
  }
];

vi.mock("../../../services/customerTransactionsService", () => ({
  fetchCustomerTransactions: vi.fn(),
}));

describe('Customer rewards, page navigation and date range controls test', () => {
  it("renders table headers and customer rows after data loads", async () => {
    customerService.fetchCustomerTransactions.mockResolvedValueOnce(mockTransactions);

    render(<TransactionsTable />);

    // headers
    expect(await screen.findByText("Customer Name")).toBeInTheDocument();
    expect(screen.getByText("Total Rewards (last 12 months)")).toBeInTheDocument();

    // wait for data rows
    screen.findByText("Akshay");
    screen.findByText("Aarav");
  });

  it("renders table headers and customer rows after data loads", async () => {
    customerService.fetchCustomerTransactions.mockResolvedValueOnce(mockTransactions);

    render(<TransactionsTable />);

    // headers
    screen.findByText("Customer Name");
    screen.findByText("Total Rewards (last 12 months)");

    // wait for data rows
    screen.findByText("Akshay");
    screen.findByText("Aarav");
  });

  it("calculates reward points correctly for each customer", async () => {
    customerService.fetchCustomerTransactions.mockResolvedValueOnce(mockTransactions);

    render(<TransactionsTable />);

    // Wait for Akshay to appear
    screen.findByText("Akshay");

    // Expected reward points from amounts for Months Septmebr to November:
    // Akshay 1st transaction → 120 → 90 rewards
    // Akshay 2nd transaction → 180 → 210 rewards
    // Aarav → 200 → 250 rewards

    // searching for the total values printed in the table.

    await screen.findByText("90");
    await screen.findByText("210");

    // 250 total for Aarav
    await screen.findAllByText("250");

    // click older button to check rewards for previous months
    const buttons = screen.getAllByRole("button");
    let olderButton = buttons[0];
    fireEvent.click(olderButton);

    // Expected reward points from amounts for Months June - August
    // Akshay 1st transaction → 100 → 50 rewards
    // Akshay 2nd transaction → 110 → 70 rewards
    await screen.findByText("50");
    await screen.findByText("70");
  });


  it("month range controls update the month labels when navigating", async () => {
    customerService.fetchCustomerTransactions.mockResolvedValueOnce(mockTransactions);

    render(<TransactionsTable />);

    // wait for data
    await screen.findByText("Akshay");

    // initial labels (1,2,3 months ago)
    expect(screen.getByText(/1.*month.*ago/i)).toBeInTheDocument();
    expect(screen.getByText(/2.*months.*ago/i)).toBeInTheDocument();
    expect(screen.getByText(/3.*months.*ago/i)).toBeInTheDocument();

    // click "Older months" arrow
    const buttons = screen.getAllByRole("button");
    let olderButton = buttons[0];
    fireEvent.click(olderButton);

    // now labels should shift to 4,5,6 months ago
    await waitFor(() => {
      expect(screen.getByText(/4.*months.*ago/i)).toBeInTheDocument();
      expect(screen.getByText(/5.*months.*ago/i)).toBeInTheDocument();
      expect(screen.getByText(/6.*months.*ago/i)).toBeInTheDocument();
    });

    olderButton = buttons[0];
    fireEvent.click(olderButton);

    // now labels should shift to 7,8,9 months ago
    await waitFor(() => {
      expect(screen.getByText(/7.*months.*ago/i)).toBeInTheDocument();
      expect(screen.getByText(/8.*months.*ago/i)).toBeInTheDocument();
      expect(screen.getByText(/9.*months.*ago/i)).toBeInTheDocument();
    });
  });
});