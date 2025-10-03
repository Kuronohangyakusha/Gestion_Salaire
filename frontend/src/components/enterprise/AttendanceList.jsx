import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { API_URL } from '../../data/ApiData';

const AttendanceList = ({ entrepriseId }) => {
  const [attendances, setAttendances] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState('all'); // all, today, week, month
  const [selectedEmployee, setSelectedEmployee] = useState('all');

  useEffect(() => {
    fetchAttendances();
  }, [entrepriseId, filter, selectedEmployee]);

  const fetchAttendances = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_URL}/api/pointages/entreprise/${entrepriseId}`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      let filteredAttendances = response.data;

      // Apply date filter
      const now = new Date();
      switch (filter) {
        case 'today':
          filteredAttendances = filteredAttendances.filter(attendance => {
            const attendanceDate = new Date(attendance.date);
            return attendanceDate.toDateString() === now.toDateString();
          });
          break;
        case 'week':
          const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
          filteredAttendances = filteredAttendances.filter(attendance => {
            const attendanceDate = new Date(attendance.date);
            return attendanceDate >= weekAgo;
          });
          break;
        case 'month':
          const monthAgo = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate());
          filteredAttendances = filteredAttendances.filter(attendance => {
            const attendanceDate = new Date(attendance.date);
            return attendanceDate >= monthAgo;
          });
          break;
        default:
          break;
      }

      // Apply employee filter
      if (selectedEmployee !== 'all') {
        filteredAttendances = filteredAttendances.filter(attendance =>
          attendance.employeId === parseInt(selectedEmployee)
        );
      }

      setAttendances(filteredAttendances);
    } catch (error) {
      console.error('Error fetching attendances:', error);
      setError('Erreur lors du chargement des pointages');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  const formatTime = (dateString) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleTimeString('fr-FR', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusLabel = (status) => {
    const labels = {
      PRESENT: { text: 'Présent', color: 'bg-green-100 text-green-800' },
      ABSENT: { text: 'Absent', color: 'bg-red-100 text-red-800' },
      RETARD: { text: 'Retard', color: 'bg-yellow-100 text-yellow-800' }
    };
    return labels[status] || { text: status, color: 'bg-gray-100 text-gray-800' };
  };

  // Get unique employees for filter
  const uniqueEmployees = [...new Set(attendances.map(att => att.employeId))].map(employeId => {
    const attendance = attendances.find(att => att.employeId === employeId);
    return {
      id: employeId,
      name: attendance?.employe?.nomComplet || 'Employé inconnu'
    };
  });

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Historique des pointages</h3>
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="animate-pulse">
              <div className="h-4 bg-gray-200 rounded w-full mb-2"></div>
              <div className="h-3 bg-gray-200 rounded w-3/4"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Historique des pointages</h3>
        <p className="text-red-600">{error}</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-semibold text-gray-900">Historique des pointages</h3>
        <div className="flex space-x-3">
          <select
            value={selectedEmployee}
            onChange={(e) => setSelectedEmployee(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md text-sm"
          >
            <option value="all">Tous les employés</option>
            {uniqueEmployees.map(employee => (
              <option key={employee.id} value={employee.id}>
                {employee.name}
              </option>
            ))}
          </select>
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md text-sm"
          >
            <option value="all">Toutes les dates</option>
            <option value="today">Aujourd'hui</option>
            <option value="week">Cette semaine</option>
            <option value="month">Ce mois</option>
          </select>
        </div>
      </div>

      {attendances.length === 0 ? (
        <p className="text-gray-500 text-center py-4">Aucun pointage trouvé</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Employé
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Arrivée
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Départ
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Statut
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {attendances.map((attendance) => (
                <tr key={attendance.id}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {attendance.employe?.nomComplet || 'Employé inconnu'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {formatDate(attendance.date)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {formatTime(attendance.heureArrivee)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {formatTime(attendance.heureDepart)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-block px-2 py-1 text-xs rounded-full ${getStatusLabel(attendance.statut).color}`}>
                      {getStatusLabel(attendance.statut).text}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {attendances.length > 0 && (
        <div className="mt-4 pt-4 border-t border-gray-200">
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <p className="text-2xl font-bold text-green-600">
                {attendances.filter(att => att.statut === 'PRESENT').length}
              </p>
              <p className="text-sm text-gray-600">Présents</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-yellow-600">
                {attendances.filter(att => att.statut === 'RETARD').length}
              </p>
              <p className="text-sm text-gray-600">Retards</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-red-600">
                {attendances.filter(att => att.statut === 'ABSENT').length}
              </p>
              <p className="text-sm text-gray-600">Absents</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AttendanceList;