import React, { useEffect, useState } from 'react';
import { format } from 'date-fns';

export default function Logs() {
  const [logs, setLogs] = useState([]);

  useEffect(() => {
    fetch('http://localhost:3001/api/logs')
      .then(res => res.json())
      .then(data => setLogs(data));
  }, []);

  return (
    <div>
      <h1 className="text-gradient">Parking Logs</h1>
      <p className="text-sm mb-4">View the history of all parked vehicles.</p>
      
      <div className="glass-panel" style={{ padding: '20px', overflowX: 'auto' }}>
        <table className="data-table">
          <thead>
            <tr>
              <th>Slot</th>
              <th>Plate Number</th>
              <th>Vehicle Type</th>
              <th>Time In</th>
              <th>Time Out</th>
              <th>Duration</th>
              <th>Payment</th>
            </tr>
          </thead>
          <tbody>
            {logs.map(log => (
              <tr key={log.id}>
                <td>{log.slot_number}</td>
                <td>{log.plate_number}</td>
                <td>{log.vehicle_color} {log.vehicle_brand} ({log.vehicle_wheels}W)</td>
                <td>{format(new Date(log.time_in), 'PP p')}</td>
                <td>{log.time_out ? format(new Date(log.time_out), 'PP p') : <span className="badge badge-occupied">Parked</span>}</td>
                <td>{log.duration_minutes ? `${log.duration_minutes} mins` : '-'}</td>
                <td>{log.payment_amount ? `₱${log.payment_amount.toFixed(2)}` : '-'}</td>
              </tr>
            ))}
            {logs.length === 0 && (
              <tr>
                <td colSpan="7" className="text-center" style={{ padding: '20px' }}>No logs found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
