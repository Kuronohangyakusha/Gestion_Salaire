import React, { useState, useEffect } from 'react';
import api from '../../api/api';
import { useSocket } from '../../contextes/SocketContext';
import Pagination from '../Pagination';

const AttendanceList = ({ entrepriseId, refreshTrigger = 0 }) => {
  const [attendances, setAttendances] = useState([]);
  const [allAttendances, setAllAttendances] = useState([]); // For statistics
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState('all'); // all, today, week, month
  const [selectedEmployee, setSelectedEmployee] = useState('all');
  const [isUpdating, setIsUpdating] = useState(false);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalItems: 0,
    itemsPerPage: 5
  });
  const { socket } = useSocket();

  useEffect(() => {
    fetchAttendances();
  }, [entrepriseId, filter, selectedEmployee, refreshTrigger, pagination.currentPage]);

  // Listen for real-time attendance updates
  useEffect(() => {
    if (socket) {
      const handleAttendanceUpdate = (data) => {
        console.log('Attendance update received:', data);
        setIsUpdating(true);
        // Refresh the attendance list when an update occurs
        fetchAttendances().finally(() => {
          setIsUpdating(false);
        });
      };

      socket.on('attendance-updated', handleAttendanceUpdate);

      return () => {
        socket.off('attendance-updated', handleAttendanceUpdate);
      };
    }
  }, [socket]);

  const fetchAttendances = async () => {
    try {
      setLoading(true);

      // Fetch all attendances for statistics (without pagination)
      const allResponse = await api.get(`/api/pointages/entreprise/${entrepriseId}`);
      let allAttendancesData = allResponse.data.pointages || allResponse.data;

      // Apply filters to all data for statistics
      let filteredAllData = allAttendancesData;
      const now = new Date();
      switch (filter) {
        case 'today':
          filteredAllData = filteredAllData.filter(attendance => {
            const attendanceDate = new Date(attendance.date);
            return attendanceDate.toDateString() === now.toDateString();
          });
          break;
        case 'week':
          const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
          filteredAllData = filteredAllData.filter(attendance => {
            const attendanceDate = new Date(attendance.date);
            return attendanceDate >= weekAgo;
          });
          break;
        case 'month':
          const monthAgo = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate());
          filteredAllData = filteredAllData.filter(attendance => {
            const attendanceDate = new Date(attendance.date);
            return attendanceDate >= monthAgo;
          });
          break;
        default:
          break;
      }

      // Apply employee filter to all data
      if (selectedEmployee !== 'all') {
        filteredAllData = filteredAllData.filter(attendance =>
          attendance.employeId === parseInt(selectedEmployee)
        );
      }

      console.log('All attendances data:', allAttendancesData);
      console.log('Filtered all data:', filteredAllData);
      setAllAttendances(filteredAllData);

      // Fetch paginated data for display
      const params = new URLSearchParams({
        page: pagination.currentPage.toString(),
        limit: pagination.itemsPerPage.toString()
      });

      const paginatedResponse = await api.get(`/api/pointages/entreprise/${entrepriseId}?${params.toString()}`);
      let paginatedData = paginatedResponse.data.pointages || paginatedResponse.data;

      // Apply same filters to paginated data for display
      let filteredPaginatedData = paginatedData;
      switch (filter) {
        case 'today':
          filteredPaginatedData = filteredPaginatedData.filter(attendance => {
            const attendanceDate = new Date(attendance.date);
            return attendanceDate.toDateString() === now.toDateString();
          });
          break;
        case 'week':
          filteredPaginatedData = filteredPaginatedData.filter(attendance => {
            const attendanceDate = new Date(attendance.date);
            return attendanceDate >= weekAgo;
          });
          break;
        case 'month':
          filteredPaginatedData = filteredPaginatedData.filter(attendance => {
            const attendanceDate = new Date(attendance.date);
            return attendanceDate >= monthAgo;
          });
          break;
        default:
          break;
      }

      // Apply employee filter to paginated data
      if (selectedEmployee !== 'all') {
        filteredPaginatedData = filteredPaginatedData.filter(attendance =>
          attendance.employeId === parseInt(selectedEmployee)
        );
      }

      setAttendances(filteredPaginatedData);
      // Use server-provided total, but adjust for client-side filtering
      const serverTotal = paginatedResponse.data.total;
      // For pagination display, use the filtered count if filters are applied
      const hasFilters = filter !== 'all' || selectedEmployee !== 'all';
      const effectiveTotal = hasFilters ? filteredAllData.length : (serverTotal || 0);

      setPagination(prev => ({
        ...prev,
        totalPages: Math.ceil(effectiveTotal / prev.itemsPerPage),
        totalItems: effectiveTotal
      }));
    } catch (error) {
      console.error('Error fetching attendances:', error);
      setError('Erreur lors du chargement des pointages');
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (newFilter) => {
    setFilter(newFilter);
    setPagination(prev => ({ ...prev, currentPage: 1 }));
  };

  const handleEmployeeFilterChange = (employeeId) => {
    setSelectedEmployee(employeeId);
    setPagination(prev => ({ ...prev, currentPage: 1 }));
  };

  const handlePageChange = (page) => {
    setPagination(prev => ({ ...prev, currentPage: page }));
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
  const uniqueEmployees = [...new Set(allAttendances.map(att => att.employeId))].map(employeId => {
    const attendance = allAttendances.find(att => att.employeId === employeId);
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
        <div className="flex items-center space-x-2">
          <h3 className="text-lg font-semibold text-gray-900">Historique des pointages</h3>
          {isUpdating && (
            <div className="flex items-center space-x-1 text-blue-600">
              <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              <span className="text-sm">Mise à jour...</span>
            </div>
          )}
        </div>
        <div className="flex space-x-3">
          <select
            value={selectedEmployee}
            onChange={(e) => handleEmployeeFilterChange(e.target.value)}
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
            onChange={(e) => handleFilterChange(e.target.value)}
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
        <>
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

          {pagination.totalPages > 1 && (
            <Pagination
              currentPage={pagination.currentPage}
              totalPages={pagination.totalPages}
              onPageChange={handlePageChange}
              totalItems={pagination.totalItems}
              itemsPerPage={pagination.itemsPerPage}
            />
          )}
        </>
      )}

      {allAttendances.length > 0 && (
        <div className="mt-4 pt-4 border-t border-gray-200">
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <p className="text-2xl font-bold text-green-600">
                {allAttendances.filter(att => att.statut === 'PRESENT').length}
              </p>
              <p className="text-sm text-gray-600">Présents</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-yellow-600">
                {allAttendances.filter(att => att.statut === 'RETARD').length}
              </p>
              <p className="text-sm text-gray-600">Retards</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-red-600">
                {allAttendances.filter(att => att.statut === 'ABSENT').length}
              </p>
              <p className="text-sm text-gray-600">Absents</p>
            </div>
          </div>
          {/* Debug info */}
          <div className="mt-2 text-xs text-gray-500">
            Total dans allAttendances: {allAttendances.length}
          </div>
        </div>
      )}
    </div>
  );
};

export default AttendanceList;