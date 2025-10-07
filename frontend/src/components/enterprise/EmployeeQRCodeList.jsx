import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import axios from 'axios';
import { QRCodeCanvas } from 'qrcode.react';
import { API_URL } from '../../data/ApiData';

const EmployeeQRCodeList = ({ entrepriseId }) => {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [qrCodes, setQrCodes] = useState({});

  useEffect(() => {
    if (entrepriseId) {
      fetchEmployees();
    }
  }, [entrepriseId]);

  const fetchEmployees = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_URL}/api/employes?entrepriseId=${entrepriseId}`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      setEmployees(response.data.employes || response.data);

      // Générer les QR codes pour tous les employés
      const qrPromises = response.data.map(async (employee) => {
        try {
          const qrResponse = await axios.get(`${API_URL}/api/pointages/qr-code/${employee.id}`, {
            headers: {
              Authorization: `Bearer ${token}`
            }
          });
          return { employeId: employee.id, qrCode: qrResponse.data.qrCode };
        } catch (error) {
          console.error(`Error generating QR for employee ${employee.id}:`, error);
          return { employeId: employee.id, qrCode: null };
        }
      });

      const qrResults = await Promise.all(qrPromises);
      const qrMap = {};
      qrResults.forEach(result => {
        qrMap[result.employeId] = result.qrCode;
      });
      setQrCodes(qrMap);

    } catch (error) {
      console.error('Error fetching employees:', error);
      setError('Erreur lors du chargement des employés');
    } finally {
      setLoading(false);
    }
  };

  const regenerateQRCode = async (employeeId) => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_URL}/api/pointages/qr-code/${employeeId}`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      // Mettre à jour le QR code dans l'état
      setQrCodes(prev => ({
        ...prev,
        [employeeId]: response.data.qrCode
      }));
    } catch (error) {
      console.error(`Error regenerating QR for employee ${employeeId}:`, error);
      toast.error('Erreur lors de la génération du QR code');
    }
  };

  const downloadAllQRCodes = () => {
    employees.forEach((employee, index) => {
      const qrCode = qrCodes[employee.id];
      if (qrCode) {
        // Utiliser le même canvas que celui affiché
        setTimeout(() => {
          const container = document.getElementById(`qr-${employee.id}`);
          if (container) {
            const canvas = container.querySelector('canvas');
            if (canvas) {
              const link = document.createElement('a');
              link.download = `qr-${employee.nomComplet.replace(/\s+/g, '-')}.png`;
              link.href = canvas.toDataURL('image/png');
              link.click();
            }
          }
        }, index * 200); // Délai pour éviter les conflits
      }
    });
  };

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">QR Codes des employés</h3>
        <div className="animate-pulse space-y-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="flex items-center space-x-4">
              <div className="w-16 h-16 bg-gray-200 rounded"></div>
              <div className="flex-1">
                <div className="h-4 bg-gray-200 rounded w-1/4 mb-2"></div>
                <div className="h-3 bg-gray-200 rounded w-1/2"></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">QR Codes des employés</h3>
        <p className="text-red-600">{error}</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-medium text-gray-900">QR Codes des employés</h3>
        <button
          onClick={downloadAllQRCodes}
          className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 text-sm"
        >
          Télécharger tous les QR codes
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {employees.map((employee) => (
          <div key={employee.id} className="border border-gray-200 rounded-lg p-4 text-center">
            <div id={`qr-${employee.id}`} className="w-32 h-32 mx-auto mb-3 bg-white border border-gray-300 rounded flex items-center justify-center">
              {qrCodes[employee.id] ? (
                <QRCodeCanvas
                  value={qrCodes[employee.id]}
                  size={120}
                  level="M"
                />
              ) : (
                <div className="text-center">
                  <div className="text-gray-400 text-sm mb-2">QR indisponible</div>
                  <button
                    onClick={() => regenerateQRCode(employee.id)}
                    className="px-2 py-1 bg-blue-600 text-white rounded text-xs hover:bg-blue-700"
                  >
                    Générer QR
                  </button>
                </div>
              )}
            </div>

            <h4 className="font-medium text-gray-900 mb-1">{employee.nomComplet}</h4>
            <p className="text-sm text-gray-600 mb-2">{employee.poste}</p>
            <p className="text-xs text-gray-500">
              {employee.typeContrat} - {employee.actif ? 'Actif' : 'Inactif'}
            </p>

            {qrCodes[employee.id] ? (
              <button
                onClick={() => {
                  const container = document.getElementById(`qr-${employee.id}`);
                  if (container) {
                    const canvas = container.querySelector('canvas');
                    if (canvas) {
                      const link = document.createElement('a');
                      link.download = `qr-${employee.nomComplet.replace(/\s+/g, '-')}.png`;
                      link.href = canvas.toDataURL('image/png');
                      link.click();
                    }
                  }
                }}
                className="mt-3 px-3 py-1 bg-blue-600 text-white rounded text-xs hover:bg-blue-700"
              >
                Télécharger
              </button>
            ) : null}
          </div>
        ))}
      </div>

      {employees.length === 0 && (
        <p className="text-gray-500 text-center py-8">Aucun employé trouvé</p>
      )}
    </div>
  );
};

export default EmployeeQRCodeList;