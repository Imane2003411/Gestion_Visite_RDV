// frontend/src/components/ui/card.js
import React from 'react';

export function Card({ children }) {
  return (
    <div style={{
      border: '1px solid #e0e0e0',
      borderRadius: '16px',
      boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
      padding: '20px',
      background: '#fff',
      marginBottom: '16px'
    }}>
      {children}
    </div>
  );
}

export function CardContent({ children }) {
  return <div>{children}</div>;
}
