import { useState } from 'react';
import './App.css';
import { TransactionsTable } from './components/TransactionsTable';

function App() {
  return (
    <>
      <div className="card">
        <TransactionsTable></TransactionsTable>
       </div>
    </>
  )
}

export default App
