import React from 'react';
import styles from './FuelExpenses.module.css';

function FuelExpensesTable({ items }) {
  return (
    <div className={styles.tableResponsive}>
      <table className={styles.expensesTable}>
        <thead>
          <tr>
            <th>Vehicle</th>
            <th>Date</th>
            <th>Fuel (Litres)</th>
            <th>Fuel Cost</th>
            <th>Maintenance Cost</th>
            <th>Other Expense</th>
            <th>Total Cost</th>
          </tr>
        </thead>
        <tbody>
          {items.length > 0 ? (
            items.map((item, index) => {
              const totalCost = (item.fuelCost || 0) + (item.maintenanceCost || 0) + (item.otherExpense || 0);
              return (
                <tr key={index}>
                  <td className={styles.vehicleCell}>{item.vehicle}</td>
                  <td className={styles.dateCell}>{item.date}</td>
                  <td className={styles.numberCell}>{item.fuelLiters ? `${item.fuelLiters} L` : '—'}</td>
                  <td className={styles.costCell}>
                    {item.fuelCost ? `₹${item.fuelCost.toLocaleString('en-IN')}` : '₹0'}
                  </td>
                  <td className={styles.costCell}>
                    {item.maintenanceCost ? `₹${item.maintenanceCost.toLocaleString('en-IN')}` : '₹0'}
                  </td>
                  <td className={styles.costCell}>
                    {item.otherExpense ? `₹${item.otherExpense.toLocaleString('en-IN')}` : '₹0'}
                  </td>
                  <td className={`${styles.costCell} ${styles.boldText}`}>
                    ₹{totalCost.toLocaleString('en-IN')}
                  </td>
                </tr>
              );
            })
          ) : (
            <tr>
              <td colSpan="7" className={styles.noDataCell}>
                No expenses logged for the current period.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

export default FuelExpensesTable;
