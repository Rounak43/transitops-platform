/**
 * services/dashboardService.js
 *
 * Responsibility: Query database and compile aggregate stats for the Dashboard.
 *
 * Uses SQL subqueries to fetch all summaries in a single query.
 */

'use strict';

const { db } = require('../database/db');

/**
 * Compiles all dashboard metrics from the SQLite database.
 *
 * @returns {Promise<Object>} The compiled dashboard statistics.
 */
const getDashboardStats = () => {
  return new Promise((resolve, reject) => {
    const sql = `
      SELECT
        -- Vehicles
        (SELECT COUNT(*) FROM Vehicles) AS totalVehicles,
        (SELECT COUNT(*) FROM Vehicles WHERE status = 'Available') AS availableVehicles,
        (SELECT COUNT(*) FROM Vehicles WHERE status = 'On Trip') AS vehiclesOnTrip,
        (SELECT COUNT(*) FROM Vehicles WHERE status = 'In Shop') AS vehiclesInShop,
        (SELECT COUNT(*) FROM Vehicles WHERE status = 'Retired') AS retiredVehicles,

        -- Drivers
        (SELECT COUNT(*) FROM Drivers) AS totalDrivers,
        (SELECT COUNT(*) FROM Drivers WHERE status = 'Available') AS availableDrivers,
        (SELECT COUNT(*) FROM Drivers WHERE status = 'On Trip') AS driversOnTrip,
        (SELECT COUNT(*) FROM Drivers WHERE status = 'Off Duty') AS offDutyDrivers,
        (SELECT COUNT(*) FROM Drivers WHERE status = 'Suspended') AS suspendedDrivers,

        -- Trips
        (SELECT COUNT(*) FROM Trips) AS totalTrips,
        (SELECT COUNT(*) FROM Trips WHERE trip_status = 'Draft') AS draftTrips,
        (SELECT COUNT(*) FROM Trips WHERE trip_status = 'Dispatched') AS dispatchedTrips,
        (SELECT COUNT(*) FROM Trips WHERE trip_status = 'Completed') AS completedTrips,
        (SELECT COUNT(*) FROM Trips WHERE trip_status = 'Cancelled') AS cancelledTrips,

        -- Maintenance
        (SELECT COUNT(*) FROM MaintenanceLogs WHERE maintenance_status = 'Active') AS activeMaintenance,
        (SELECT COUNT(*) FROM MaintenanceLogs WHERE maintenance_status = 'Completed') AS completedMaintenance,
        (SELECT COALESCE(SUM(cost), 0) FROM MaintenanceLogs) AS totalMaintenanceCost,

        -- Fuel
        (SELECT COALESCE(SUM(fuel_cost), 0) FROM FuelLogs) AS totalFuelCost,
        (SELECT COALESCE(SUM(fuel_liters), 0) FROM FuelLogs) AS totalFuelLiters,

        -- Expenses
        (SELECT COALESCE(SUM(amount), 0) FROM Expenses) AS totalExpenseCost,

        -- Safety
        (SELECT COALESCE(AVG(safety_score), 0) FROM Drivers) AS averageSafetyScore;
    `;

    db.get(sql, [], (err, row) => {
      if (err) return reject(err);

      // Extract raw counts and aggregates (falling back to 0 if null/missing)
      const totalVehicles = row.totalVehicles || 0;
      const vehiclesOnTrip = row.vehiclesOnTrip || 0;
      const totalFuelCost = row.totalFuelCost || 0;
      const totalExpenseCost = row.totalExpenseCost || 0;
      const maintenanceCost = row.totalMaintenanceCost || 0;

      // Fleet utilization calculation: (vehiclesOnTrip / totalVehicles) * 100
      const fleetUtilizationPercentage = totalVehicles > 0
        ? Math.round((vehiclesOnTrip / totalVehicles) * 100 * 10) / 10
        : 0;

      // Operational cost: fuel cost + general expenses
      const operationalCost = totalFuelCost + totalExpenseCost;

      const stats = {
        fleetSummary: {
          totalVehicles,
          availableVehicles: row.availableVehicles || 0,
          vehiclesOnTrip,
          vehiclesInShop: row.vehiclesInShop || 0,
          retiredVehicles: row.retiredVehicles || 0
        },
        driverSummary: {
          totalDrivers: row.totalDrivers || 0,
          availableDrivers: row.availableDrivers || 0,
          driversOnTrip: row.driversOnTrip || 0,
          offDutyDrivers: row.offDutyDrivers || 0,
          suspendedDrivers: row.suspendedDrivers || 0
        },
        tripSummary: {
          totalTrips: row.totalTrips || 0,
          draftTrips: row.draftTrips || 0,
          dispatchedTrips: row.dispatchedTrips || 0,
          completedTrips: row.completedTrips || 0,
          cancelledTrips: row.cancelledTrips || 0
        },
        maintenanceSummary: {
          activeMaintenance: row.activeMaintenance || 0,
          completedMaintenance: row.completedMaintenance || 0
        },
        fuelSummary: {
          totalFuelCost,
          totalFuelLiters: row.totalFuelLiters || 0
        },
        expenseSummary: {
          totalExpenseCost
        },
        financialSummary: {
          maintenanceCost,
          operationalCost
        },
        analytics: {
          fleetUtilizationPercentage,
          averageSafetyScore: Math.round(row.averageSafetyScore * 10) / 10
        }
      };

      resolve(stats);
    });
  });
};

module.exports = {
  getDashboardStats
};
