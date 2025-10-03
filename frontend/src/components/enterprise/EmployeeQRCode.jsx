import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { QRCodeCanvas } from 'qrcode.react';
import { API_URL } from '../../data/ApiData';

const EmployeeQRCode = ({ employeId, employeName }) => {
  const [qrCodeData, setQrCodeData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (employeId) {
      generateQRCode();
    }
  }, [employeId]);

  const generateQRCode = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_URL}/api/pointages/qr-code/${employeId}`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      setQrCodeData(response.data.qrCode);
    } catch (error) {
      console.error('Error generating QR code:', error);
      setError('Erreur lors de la génération du QR code');
    } finally {
      setLoading(false);
    }
  };

  const downloadQRCode = () => {
    if (!qrCodeData) return;

    // Utiliser le canvas du composant QRCode pour générer l'image
    const canvas = document.querySelector('canvas');
    if (canvas) {
      const link = document.createElement('a');
      link.download = `qr-code-${employeName?.replace(/\s+/g, '-') || 'employe'}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">QR Code de pointage</h3>
        <div className="animate-pulse">
          <div className="w-48 h-48 bg-gray-200 rounded mx-auto mb-4"></div>
          <div className="h-4 bg-gray-200 rounded w-1/2 mx-auto"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">QR Code de pointage</h3>
        <p className="text-red-600">{error}</p>
        <button
          onClick={generateQRCode}
          className="mt-4 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
        >
          Réessayer
        </button>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h3 className="text-lg font-medium text-gray-900 mb-4">QR Code de pointage</h3>

      <div className="text-center">
        <div className="w-48 h-48 bg-white border-2 border-gray-300 rounded-lg mx-auto mb-4 flex items-center justify-center p-2">
          {qrCodeData && (
            <QRCodeCanvas
              value={qrCodeData}
              size={180}
              level="M"
              includeMargin={true}
            />
          )}
        </div>

        <div className="mb-4">
          <p className="text-sm text-gray-600 mb-2">
            <strong>Employé:</strong> {employeName}
          </p>
          <p className="text-xs text-gray-500">
            Utilisez ce QR code pour pointer votre présence
          </p>
        </div>

        <div className="flex space-x-3 justify-center">
          <button
            onClick={downloadQRCode}
            className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 text-sm"
          >
            Télécharger QR Code
          </button>
          <button
            onClick={generateQRCode}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm"
          >
            Régénérer
          </button>
        </div>
      </div>

      {qrCodeData && (
        <div className="mt-4 p-3 bg-gray-50 rounded">
          <p className="text-xs text-gray-600">
            <strong>Données QR:</strong> {qrCodeData.substring(0, 50)}...
          </p>
        </div>
      )}
    </div>
  );
};

export default EmployeeQRCode;