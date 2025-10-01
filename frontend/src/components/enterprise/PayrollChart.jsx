import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { API_URL } from '../../data/ApiData';
import { useEmploye } from '../../contextes/EmployeContext';

const PayrollChart = ({ entrepriseId }) => {
  const { employes } = useEmploye();
  const [chartData, setChartData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchChartData = async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await axios.get(`${API_URL}/api/entreprises/${entrepriseId}/dashboard/payroll-chart`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });
        setChartData(response.data);
      } catch (error) {
        console.error('Error fetching chart data:', error);
        // Fallback to mock data if API fails
        setChartData([
          { month: 'Juillet', amount: 2200000 },
          { month: 'Août', amount: 2350000 },
          { month: 'Septembre', amount: 2400000 },
          { month: 'Octobre', amount: 2500000 },
          { month: 'Novembre', amount: 2450000 },
          { month: 'Décembre', amount: 2500000 },
        ]);
      } finally {
        setLoading(false);
      }
    };

    if (entrepriseId) {
      fetchChartData();
    }
  }, [entrepriseId, employes.length]);

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'XOF',
      notation: 'compact',
      maximumFractionDigits: 1,
    }).format(value);
  };

  const formatTooltip = (value, name) => {
    return [formatCurrency(value), 'Masse salariale'];
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">
        Évolution de la masse salariale (6 derniers mois)
      </h3>

      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={chartData}
            margin={{
              top: 5,
              right: 30,
              left: 20,
              bottom: 5,
            }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis
              dataKey="month"
              stroke="#6b7280"
              fontSize={12}
            />
            <YAxis
              stroke="#6b7280"
              fontSize={12}
              tickFormatter={formatCurrency}
            />
            <Tooltip
              formatter={formatTooltip}
              labelStyle={{ color: '#374151' }}
              contentStyle={{
                backgroundColor: '#ffffff',
                border: '1px solid #e5e7eb',
                borderRadius: '6px',
                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
              }}
            />
            <Line
              type="monotone"
              dataKey="amount"
              stroke="#4f46e5"
              strokeWidth={3}
              dot={{ fill: '#4f46e5', strokeWidth: 2, r: 6 }}
              activeDot={{ r: 8, stroke: '#4f46e5', strokeWidth: 2, fill: '#ffffff' }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default PayrollChart;