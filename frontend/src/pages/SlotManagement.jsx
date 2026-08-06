import React, { useEffect, useState } from 'react';
import { format } from 'date-fns';

export default function SlotManagement() {
  const [slots, setSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [showParkModal, setShowParkModal] = useState(false);
  const [showCheckoutModal, setShowCheckoutModal] = useState(false);
  const [receipt, setReceipt] = useState(null);

  // Form state
  const [plate, setPlate] = useState('');
  const [brand, setBrand] = useState('');
  const [color, setColor] = useState('');
  const [wheels, setWheels] = useState(4);

  const fetchSlots = () => {
    fetch('http://localhost:3001/api/slots')
      .then(res => res.json())
      .then(data => setSlots(data));
  };

  useEffect(() => {
    fetchSlots();
  }, []);

  const handlePark = async (e) => {
    e.preventDefault();
    await fetch('http://localhost:3001/api/park', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        slot_id: selectedSlot.id,
        plate_number: plate,
        vehicle_wheels: wheels,
        vehicle_brand: brand,
        vehicle_color: color
      })
    });
    setShowParkModal(false);
    setPlate(''); setBrand(''); setColor(''); setWheels(4);
    fetchSlots();
  };

  const handleCheckout = async () => {
    const res = await fetch('http://localhost:3001/api/checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ log_id: selectedSlot.log_id })
    });
    const data = await res.json();
    setReceipt(data.receipt);
    setShowCheckoutModal(false);
    fetchSlots();
  };

  const closeReceipt = () => {
    setReceipt(null);
    setSelectedSlot(null);
  };

  return (
    <div>
      <h1 className="text-gradient">Slot Management</h1>
      <p className="text-sm mb-4">Assign and checkout vehicles from parking slots.</p>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: '20px' }}>
        {slots.map(slot => (
          <div 
            key={slot.id} 
            className="glass-card"
            style={{ 
              cursor: 'pointer',
              border: slot.status === 'AVAILABLE' ? '1px solid rgba(16, 185, 129, 0.3)' : '1px solid rgba(239, 68, 68, 0.3)'
            }}
            onClick={() => {
              setSelectedSlot(slot);
              if (slot.status === 'AVAILABLE') setShowParkModal(true);
              else setShowCheckoutModal(true);
            }}
          >
            <h3 style={{ margin: 0, textAlign: 'center' }}>{slot.slot_number}</h3>
            <p className="text-sm text-center mb-2">{slot.location}</p>
            <div className="text-center">
              <span className={`badge ${slot.status === 'AVAILABLE' ? 'badge-available' : 'badge-occupied'}`}>
                {slot.status}
              </span>
            </div>
            {slot.plate_number && (
              <div className="text-center mt-2 text-sm font-bold" style={{ color: '#fff' }}>
                {slot.plate_number}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Park Modal */}
      {showParkModal && (
        <div className="modal-overlay" onClick={() => setShowParkModal(false)}>
          <div className="glass-panel modal-content" onClick={e => e.stopPropagation()} style={{ padding: '30px' }}>
            <h2 className="mb-4 text-gradient">Park Vehicle - Slot {selectedSlot?.slot_number}</h2>
            <form onSubmit={handlePark}>
              <input type="text" placeholder="Plate Number" className="input-field" required value={plate} onChange={e => setPlate(e.target.value)} />
              <input type="text" placeholder="Brand (e.g. Toyota)" className="input-field" required value={brand} onChange={e => setBrand(e.target.value)} />
              <input type="text" placeholder="Color" className="input-field" required value={color} onChange={e => setColor(e.target.value)} />
              <select className="input-field" value={wheels} onChange={e => setWheels(Number(e.target.value))} style={{ background: '#1e293b' }}>
                <option value={2}>2 Wheels (Motorcycle)</option>
                <option value={4}>4 Wheels (Car)</option>
              </select>
              <div className="flex gap-2 justify-end mt-4">
                <button type="button" className="btn" onClick={() => setShowParkModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Assign Slot</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Checkout Modal */}
      {showCheckoutModal && selectedSlot && (
        <div className="modal-overlay" onClick={() => setShowCheckoutModal(false)}>
          <div className="glass-panel modal-content" onClick={e => e.stopPropagation()} style={{ padding: '30px' }}>
            <h2 className="mb-4 text-gradient">Checkout Vehicle</h2>
            <p className="mb-4">Are you sure you want to checkout vehicle <strong style={{ color: '#fff' }}>{selectedSlot.plate_number}</strong> from slot <strong style={{ color: '#fff' }}>{selectedSlot.slot_number}</strong>?</p>
            <div className="flex gap-2 justify-end mt-4">
              <button type="button" className="btn" onClick={() => setShowCheckoutModal(false)}>Cancel</button>
              <button type="button" className="btn btn-danger" onClick={handleCheckout}>Proceed to Checkout</button>
            </div>
          </div>
        </div>
      )}

      {/* Receipt Modal */}
      {receipt && (
        <div className="modal-overlay" onClick={closeReceipt}>
          <div className="glass-panel modal-content" onClick={e => e.stopPropagation()} style={{ padding: '40px', background: '#f8fafc', color: '#0f172a', borderRadius: '8px' }}>
            <div style={{ border: '2px dashed #cbd5e1', padding: '20px' }}>
              <h2 className="text-center" style={{ color: '#0f172a', marginBottom: '5px' }}>PARKING PRO</h2>
              <p className="text-center text-sm mb-4" style={{ color: '#64748b' }}>Official Receipt</p>
              
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                <span>Plate Number:</span>
                <strong style={{ color: '#0f172a' }}>{receipt.plate_number}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                <span>Time In:</span>
                <span style={{ color: '#0f172a' }}>{format(new Date(receipt.time_in), 'PP p')}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                <span>Time Out:</span>
                <span style={{ color: '#0f172a' }}>{format(new Date(receipt.time_out), 'PP p')}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                <span>Duration:</span>
                <span style={{ color: '#0f172a' }}>{receipt.duration_minutes} minutes</span>
              </div>
              {receipt.is_overnight && (
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px', color: '#ef4444' }}>
                  <span>Overnight Fee Applied (Past 12AM)</span>
                  <span>Yes</span>
                </div>
              )}
              
              <hr style={{ margin: '15px 0', border: 'none', borderTop: '1px dashed #cbd5e1' }} />
              
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.2rem', fontWeight: 'bold', color: '#0f172a' }}>
                <span>TOTAL AMOUNT:</span>
                <span>₱{receipt.amount.toFixed(2)}</span>
              </div>

              <div className="text-center mt-6">
                <button className="btn btn-primary" onClick={closeReceipt} style={{ boxShadow: 'none' }}>Print / Close</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
