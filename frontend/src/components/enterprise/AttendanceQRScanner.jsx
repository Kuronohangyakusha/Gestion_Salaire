import React, { useState, useRef, useEffect } from 'react';
import QrScanner from 'qr-scanner';
import axios from 'axios';
import { API_URL } from '../../data/ApiData';

const AttendanceQRScanner = ({ entrepriseId, onAttendanceRecorded }) => {
  const [scanning, setScanning] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showManualEntry, setShowManualEntry] = useState(false);
  const [employees, setEmployees] = useState([]);
  const [selectedEmployee, setSelectedEmployee] = useState('');
  const videoRef = useRef(null);
  const qrScannerRef = useRef(null);

  useEffect(() => {
    if (entrepriseId) {
      fetchEmployees();
    }

    return () => {
      // Cleanup scanner on unmount
      if (qrScannerRef.current) {
        qrScannerRef.current.destroy();
      }
    };
  }, [entrepriseId]);

  const startScanning = async () => {
    try {
      setError(null);
      setResult(null);

      if (!videoRef.current) return;

      // Check camera permissions
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setError('La caméra n\'est pas supportée par ce navigateur');
        return;
      }

      const qrScanner = new QrScanner(
        videoRef.current,
        async (result) => {
          console.log('QR Code detected:', result);
          await handleQRCodeResult(result.data);
        },
        {
          onDecodeError: (err) => {
            // Ignore decode errors, they're normal
          },
          highlightScanRegion: true,
          highlightCodeOutline: true,
          preferredCamera: 'environment', // Use back camera on mobile
          maxScansPerSecond: 5, // Limit scans for performance
        }
      );

      // Set canvas willReadFrequently for better performance
      if (qrScanner._canvas) {
        qrScanner._canvas.willReadFrequently = true;
      }

      qrScannerRef.current = qrScanner;
      await qrScanner.start();
      setScanning(true);
    } catch (err) {
      console.error('Error starting scanner:', err);

      if (err.name === 'NotAllowedError') {
        setError('Accès à la caméra refusé. Veuillez autoriser l\'accès à la caméra.');
      } else if (err.name === 'NotFoundError') {
        setError('Aucune caméra trouvée sur cet appareil.');
      } else if (err.name === 'NotReadableError') {
        setError('La caméra est déjà utilisée par une autre application.');
      } else {
        setError('Erreur lors du démarrage du scanner: ' + (err.message || 'Erreur inconnue'));
      }
    }
  };

  const stopScanning = () => {
    if (qrScannerRef.current) {
      qrScannerRef.current.stop();
      setScanning(false);
    }
  };

  const fetchEmployees = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_URL}/api/employes?entrepriseId=${entrepriseId}`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      setEmployees(response.data.filter(emp => emp.actif));
    } catch (error) {
      console.error('Error fetching employees:', error);
    }
  };

  const handleManualAttendance = async () => {
    if (!selectedEmployee) return;

    try {
      setLoading(true);
      const token = localStorage.getItem('token');

      const response = await axios.post(`${API_URL}/api/pointages`, {
        employeId: parseInt(selectedEmployee),
        entrepriseId: parseInt(entrepriseId)
      }, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      setResult({
        success: true,
        message: '✅ Pointage manuel enregistré avec succès !',
        attendance: response.data
      });

      setSelectedEmployee('');
      setShowManualEntry(false);

      if (onAttendanceRecorded) {
        onAttendanceRecorded(response.data);
      }

      setTimeout(() => {
        setResult(null);
      }, 3000);

    } catch (error) {
      console.error('Error recording manual attendance:', error);
      setResult({
        success: false,
        message: '❌ Erreur lors de l\'enregistrement du pointage manuel'
      });

      setTimeout(() => {
        setResult(null);
      }, 2000);
    } finally {
      setLoading(false);
    }
  };

  const handleQRCodeResult = async (qrData) => {
    try {
      setLoading(true);

      // Validate QR code with backend
      const token = localStorage.getItem('token');
      const response = await axios.post(`${API_URL}/api/pointages/validate-qr`, {
        qrData
      }, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      if (response.data.valid) {
        const employeId = response.data.employeId;

        // Record attendance
        const attendanceResponse = await axios.post(`${API_URL}/api/pointages`, {
          employeId,
          entrepriseId: parseInt(entrepriseId)
        }, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });

        // Arrêter automatiquement le scanner après succès
        stopScanning();

        setResult({
          success: true,
          message: '✅ Pointage enregistré avec succès !',
          attendance: attendanceResponse.data
        });

        if (onAttendanceRecorded) {
          onAttendanceRecorded(attendanceResponse.data);
        }

        // Auto-redémarrage après 3 secondes pour permettre un nouveau scan
        setTimeout(() => {
          setResult(null);
        }, 3000);

      } else {
        // Pour les QR invalides, continuer le scan sans arrêter
        setResult({
          success: false,
          message: '❌ Code QR invalide ou expiré'
        });

        // Effacer le message d'erreur après 2 secondes
        setTimeout(() => {
          setResult(null);
        }, 2000);
      }
    } catch (err) {
      console.error('Error processing QR code:', err);

      // En cas d'erreur, continuer le scan
      setResult({
        success: false,
        message: '❌ Erreur lors du traitement du code QR'
      });

      // Effacer le message d'erreur après 2 secondes
      setTimeout(() => {
        setResult(null);
      }, 2000);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md mx-auto">
      {/* Header avec design Apple-like */}
      <div className="text-center mb-8">
        <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl mx-auto mb-4 flex items-center justify-center shadow-lg">
          <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M12 12l3-3m-3 3l-3-3m-3 6h2.01M12 12l-3 3m3-3l3 3" />
          </svg>
        </div>
        <h3 className="text-xl font-semibold text-gray-900 mb-2">
          {showManualEntry ? 'Pointage manuel' : 'Scanner de présence'}
        </h3>
        <p className="text-sm text-gray-600">
          {showManualEntry ? 'Sélectionnez un employé pour enregistrer son pointage' : 'Présentez votre QR code devant la caméra'}
        </p>
      </div>

      {/* Zone de scan avec design Apple */}
      <div className="relative mb-6">
        <div className="relative bg-black rounded-3xl overflow-hidden shadow-2xl">
          <video
            ref={videoRef}
            className="w-full h-80 object-cover"
            style={{ display: scanning ? 'block' : 'none' }}
          />

          {!scanning && !result && (
            <div className="w-full h-80 flex items-center justify-center bg-gradient-to-br from-gray-900 to-black">
              <div className="text-center text-white">
                <div className="w-20 h-20 bg-white bg-opacity-10 rounded-full mx-auto mb-4 flex items-center justify-center backdrop-blur-sm">
                  <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                  </svg>
                </div>
                <p className="text-lg font-medium mb-1">Caméra inactive</p>
                <p className="text-sm opacity-75">Appuyez pour commencer</p>
              </div>
            </div>
          )}

          {/* Indicateur de scan animé */}
          {scanning && (
            <>
              <div className="absolute inset-0 border-2 border-white rounded-3xl animate-pulse"></div>
              <div className="absolute top-4 left-4 bg-red-500 bg-opacity-90 backdrop-blur-sm text-white px-3 py-1 rounded-full text-xs font-medium flex items-center">
                <div className="w-2 h-2 bg-white rounded-full mr-2 animate-pulse"></div>
                Enregistrement
              </div>
              {/* Coins décoratifs comme Apple */}
              <div className="absolute top-0 left-0 w-8 h-8 border-l-4 border-t-4 border-white rounded-tl-3xl"></div>
              <div className="absolute top-0 right-0 w-8 h-8 border-r-4 border-t-4 border-white rounded-tr-3xl"></div>
              <div className="absolute bottom-0 left-0 w-8 h-8 border-l-4 border-b-4 border-white rounded-bl-3xl"></div>
              <div className="absolute bottom-0 right-0 w-8 h-8 border-r-4 border-b-4 border-white rounded-br-3xl"></div>
            </>
          )}

          {/* Overlay de chargement */}
          {loading && (
            <div className="absolute inset-0 bg-black bg-opacity-75 backdrop-blur-sm flex items-center justify-center">
              <div className="bg-white bg-opacity-90 backdrop-blur-sm p-6 rounded-2xl shadow-xl">
                <div className="animate-spin rounded-full h-8 w-8 border-4 border-blue-600 border-t-transparent mx-auto mb-3"></div>
                <p className="text-sm font-medium text-gray-900">Validation en cours...</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Messages d'erreur avec design Apple */}
      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl">
          <div className="flex items-center">
            <div className="w-5 h-5 bg-red-500 rounded-full flex items-center justify-center mr-3">
              <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </div>
            <p className="text-sm font-medium text-red-800">{error}</p>
          </div>
        </div>
      )}

      {/* Résultats avec design Apple */}
      {result && (
        <div className={`mb-6 p-4 rounded-xl border-2 ${
          result.success
            ? 'bg-green-50 border-green-200'
            : 'bg-red-50 border-red-200'
        }`}>
          <div className="flex items-start">
            <div className={`w-5 h-5 rounded-full flex items-center justify-center mr-3 mt-0.5 ${
              result.success ? 'bg-green-500' : 'bg-red-500'
            }`}>
              {result.success ? (
                <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              ) : (
                <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              )}
            </div>
            <div className="flex-1">
              <p className={`text-sm font-medium ${
                result.success ? 'text-green-800' : 'text-red-800'
              }`}>
                {result.message}
              </p>
              {result.attendance && (
                <div className="mt-2 text-xs text-gray-600">
                  <p><strong>{result.attendance.employe?.nomComplet}</strong></p>
                  <p>{new Date(result.attendance.heureArrivee || result.attendance.createdAt).toLocaleTimeString('fr-FR')}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Boutons avec design Apple */}
      <div className="flex flex-col space-y-3">
        {!showManualEntry ? (
          <>
            {!scanning ? (
              <button
                onClick={startScanning}
                disabled={loading}
                className="w-full py-4 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white font-semibold rounded-2xl shadow-lg transform transition-all duration-200 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
              >
                <div className="flex items-center justify-center">
                  <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                  </svg>
                  {loading ? 'Initialisation...' : 'Démarrer le scan'}
                </div>
              </button>
            ) : (
              <button
                onClick={stopScanning}
                className="w-full py-4 bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white font-semibold rounded-2xl shadow-lg transform transition-all duration-200 hover:scale-105"
              >
                <div className="flex items-center justify-center">
                  <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z M9 10a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1H9a1 1 0 01-1-1v-4z" />
                  </svg>
                  Arrêter le scan
                </div>
              </button>
            )}

            <button
              onClick={() => setShowManualEntry(true)}
              className="w-full py-3 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white font-medium rounded-xl shadow-lg transform transition-all duration-200 hover:scale-105"
            >
              <div className="flex items-center justify-center">
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
                Pointage manuel
              </div>
            </button>
          </>
        ) : (
          <>
            {/* Formulaire de pointage manuel */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-900 text-center">Pointage manuel</h3>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Sélectionner un employé
                </label>
                <select
                  value={selectedEmployee}
                  onChange={(e) => setSelectedEmployee(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  disabled={loading}
                >
                  <option value="">Choisir un employé...</option>
                  {employees.map(employee => (
                    <option key={employee.id} value={employee.id}>
                      {employee.nomComplet} - {employee.poste}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex space-x-3">
                <button
                  onClick={handleManualAttendance}
                  disabled={!selectedEmployee || loading}
                  className="flex-1 py-3 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white font-medium rounded-xl shadow-lg transform transition-all duration-200 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                >
                  {loading ? 'Enregistrement...' : 'Enregistrer pointage'}
                </button>

                <button
                  onClick={() => {
                    setShowManualEntry(false);
                    setSelectedEmployee('');
                  }}
                  className="px-4 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium rounded-xl transition-colors duration-200"
                >
                  Annuler
                </button>
              </div>
            </div>
          </>
        )}

        {result && !showManualEntry && (
          <button
            onClick={() => {
              setResult(null);
              setError(null);
            }}
            className="w-full py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium rounded-xl transition-colors duration-200"
          >
            Nouveau scan
          </button>
        )}
      </div>

      {/* Instructions adaptatives */}
      <div className="mt-6 text-center">
        <p className="text-xs text-gray-500">
          {showManualEntry
            ? 'Sélectionnez un employé et enregistrez son pointage'
            : 'Positionnez le QR code dans le cadre pour scanner'
          }
        </p>
      </div>
    </div>
  );
};

export default AttendanceQRScanner;