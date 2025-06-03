import React, { useState } from 'react';
import { Bar } from 'react-chartjs-2';
import { ManagerDetail } from './ManagerDetail';

interface ManagerRisk {
  manager: string;
  atRisk: number;
  total: number;
  email: string;
  role: string;
  department: string;
  division: string;
  office: string;
  team: string;
}

interface ManagerRiskTileProps {
  data: ManagerRisk[];
}

export const ManagerRiskTile: React.FC<ManagerRiskTileProps> = ({ data }) => {
  const [selectedManager, setSelectedManager] = useState<ManagerRisk | null>(null);
  const sortedData = [...data].sort((a, b) => b.atRisk - a.atRisk).slice(0, 5);

  const chartData = {
    labels: sortedData.map(d => d.manager),
    datasets: [
      {
        label: 'At Risk Employees',
        data: sortedData.map(d => d.atRisk),
        backgroundColor: sortedData.map(d => {
          const percentage = (d.atRisk / d.total) * 100;
          if (percentage >= 70) return 'rgba(220, 38, 38, 0.8)'; // red-600
          if (percentage >= 50) return 'rgba(249, 115, 22, 0.8)'; // orange-500
          if (percentage >= 30) return 'rgba(234, 179, 8, 0.8)'; // yellow-500
          return 'rgba(34, 197, 94, 0.8)'; // green-500
        }),
        borderWidth: 1,
      }
    ]
  };

  const options = {
    responsive: true,
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        callbacks: {
          label: (context: any) => {
            const manager = sortedData[context.dataIndex];
            return [
              `At Risk: ${manager.atRisk}`,
              `Total: ${manager.total}`,
              `Risk Rate: ${((manager.atRisk / manager.total) * 100).toFixed(1)}%`
            ];
          }
        }
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        title: {
          display: true,
          text: 'Employees at Risk'
        }
      }
    },
    onClick: (_event: any, elements: any[]) => {
      if (elements.length > 0) {
        const index = elements[0].index;
        setSelectedManager(sortedData[index]);
      }
    }
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow">
      <h2 className="text-lg font-medium text-gray-900 mb-4">
        Managers with Highest Risk Exposure
      </h2>
      <div className="h-[300px]">
        <Bar data={chartData} options={options} />
      </div>
      <div className="mt-4">
        <ul className="space-y-2">
          {sortedData.map((manager) => (
            <li
              key={manager.manager}
              className="flex items-center justify-between p-2 hover:bg-gray-50 rounded cursor-pointer"
              onClick={() => setSelectedManager(manager)}
            >
              <span className="text-sm font-medium text-gray-900">{manager.manager}</span>
              <div className="text-sm text-gray-500">
                {manager.atRisk} at risk / {manager.total} total
              </div>
            </li>
          ))}
        </ul>
      </div>

      {selectedManager && (
        <ManagerDetail
          manager={selectedManager}
          employees={{
            atRisk: [],
            notAtRisk: []
          }}
          onClose={() => setSelectedManager(null)}
        />
      )}
    </div>
  );
};