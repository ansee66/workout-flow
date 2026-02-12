import { useQuery } from '@tanstack/react-query';
import { apiClient } from '../shared/api/client';
import { Button } from '../shared/components/ui/Button';

interface HealthResponse {
  success: boolean;
  message: string;
  data: {
    status: string;
    timestamp: string;
    database: string;
  };
}

const HomePage = () => {
  const { data, isLoading, error } = useQuery({
    queryKey: ['health'],
    queryFn: async () => {
      const response = await apiClient.get<HealthResponse>('/health');
      return response.data;
    },
  });

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-500 to-purple-600">
      <div className="bg-white rounded-lg shadow-2xl p-8 max-w-md w-full">
        <h1 className="text-4xl font-bold text-center mb-2 text-gray-800">
          Workout Flow
        </h1>
        <p className="text-center text-gray-600 mb-8">
          Your Personal Workout Timer
        </p>

        <div className="space-y-4">
          <div className="bg-gray-50 rounded-lg p-4">
            <h2 className="text-lg font-semibold text-gray-700 mb-2">
              API Status
            </h2>

            {isLoading && (
              <p className="text-gray-600">Checking connection...</p>
            )}

            {error && (
              <div className="text-red-600">
                <p className="font-semibold">Connection Error</p>
                <p className="text-sm">Unable to connect to backend</p>
              </div>
            )}

            {data && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Status:</span>
                  <span className="font-semibold text-green-600">
                    {data.data.status}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Database:</span>
                  <span className="font-semibold text-green-600">
                    {data.data.database}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Message:</span>
                  <span className="font-semibold text-gray-700">
                    {data.message}
                  </span>
                </div>
              </div>
            )}
          </div>

          <div className="flex gap-2">
            <Button variant="primary" className="flex-1">
              Get Started
            </Button>
            <Button variant="outline" className="flex-1">
              Learn More
            </Button>
          </div>
        </div>

        <p className="text-center text-gray-500 text-sm mt-6">
          Built with React, TypeScript, and Vite
        </p>
      </div>
    </div>
  );
};

export default HomePage;
