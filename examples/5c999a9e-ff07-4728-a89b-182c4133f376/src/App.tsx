import React, { useState, useEffect } from 'react';
import { Car, Clock, DollarSign, ParkingSquare, History, Ban, Activity, Search, X } from 'lucide-react';

interface ParkingSpot {
  id: number;
  occupied: boolean;
  startTime?: Date;
  plate?: string;
  isVIP?: boolean;
}

interface ParkingRecord {
  spotId: number;
  plate: string;
  startTime: Date;
  endTime: Date;
  fee: number;
}

function App() {
  const [parkingSpots, setParkingSpots] = useState<ParkingSpot[]>(
    Array.from({ length: 10 }, (_, i) => ({ 
      id: i + 1, 
      occupied: false,
      isVIP: i < 2
    }))
  );
  const [currentTime, setCurrentTime] = useState(new Date());
  const [parkingHistory, setParkingHistory] = useState<ParkingRecord[]>([]);
  const [searchPlate, setSearchPlate] = useState('');
  const [selectedSpot, setSelectedSpot] = useState<ParkingSpot | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [plateInput, setPlateInput] = useState('');

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const calculateFee = (startTime: Date, isVIP: boolean = false): number => {
    const hours = (currentTime.getTime() - startTime.getTime()) / (1000 * 60 * 60);
    const discount = isVIP ? 0.8 : 1;
    return Math.ceil(hours) <= 1 
      ? 10 * discount 
      : (10 + Math.ceil(hours - 1) * 5) * discount;
  };

  const formatDuration = (startTime: Date): string => {
    const diff = currentTime.getTime() - startTime.getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    return `${hours}小时 ${minutes}分钟`;
  };

  const handleSpotClick = (spot: ParkingSpot) => {
    if (!spot.occupied) {
      setSelectedSpot(spot);
      setPlateInput('');
      setShowModal(true);
    } else {
      if (spot.startTime && spot.plate) {
        const record: ParkingRecord = {
          spotId: spot.id,
          plate: spot.plate,
          startTime: spot.startTime,
          endTime: new Date(),
          fee: calculateFee(spot.startTime, spot.isVIP)
        };
        setParkingHistory(prev => [record, ...prev]);
      }
      setParkingSpots(spots =>
        spots.map(s =>
          s.id === spot.id
            ? { ...s, occupied: false, startTime: undefined, plate: undefined }
            : s
        )
      );
    }
  };

  const handleParkingSubmit = () => {
    if (selectedSpot && plateInput) {
      setParkingSpots(spots =>
        spots.map(spot =>
          spot.id === selectedSpot.id
            ? {
                ...spot,
                occupied: true,
                startTime: new Date(),
                plate: plateInput
              }
            : spot
        )
      );
      setShowModal(false);
      setSelectedSpot(null);
      setPlateInput('');
    }
  };

  const occupiedCount = parkingSpots.filter(spot => spot.occupied).length;
  const filteredHistory = parkingHistory.filter(record => 
    record.plate.toLowerCase().includes(searchPlate.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50 p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header Section */}
        <div className="bg-white rounded-2xl shadow-xl p-8 border border-gray-100">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center space-x-4">
              <div className="bg-blue-500 p-3 rounded-lg">
                <ParkingSquare className="w-8 h-8 text-white" />
              </div>
              <h1 className="text-4xl font-bold text-gray-800">智能停车系统</h1>
            </div>
            <div className="flex items-center space-x-8">
              <div className="flex items-center px-6 py-3 bg-blue-50 rounded-lg">
                <Activity className="w-6 h-6 text-blue-500 mr-3" />
                <div>
                  <p className="text-sm text-gray-500">使用率</p>
                  <p className="text-lg font-semibold text-gray-800">
                    {Math.round((occupiedCount / parkingSpots.length) * 100)}%
                  </p>
                </div>
              </div>
              <div className="flex items-center px-6 py-3 bg-green-50 rounded-lg">
                <ParkingSquare className="w-6 h-6 text-green-500 mr-3" />
                <div>
                  <p className="text-sm text-gray-500">可用车位</p>
                  <p className="text-lg font-semibold text-gray-800">
                    {parkingSpots.length - occupiedCount}/{parkingSpots.length}
                  </p>
                </div>
              </div>
              <div className="flex items-center px-6 py-3 bg-purple-50 rounded-lg">
                <Clock className="w-6 h-6 text-purple-500 mr-3" />
                <div>
                  <p className="text-sm text-gray-500">当前时间</p>
                  <p className="text-lg font-semibold text-gray-800">
                    {currentTime.toLocaleTimeString()}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Parking Spots Grid */}
          <div className="grid grid-cols-5 gap-6 mb-8">
            {parkingSpots.map(spot => (
              <div
                key={spot.id}
                className={`relative p-6 rounded-xl border-2 ${
                  spot.occupied
                    ? 'bg-red-50 border-red-200'
                    : 'bg-green-50 border-green-200'
                } ${spot.isVIP ? 'ring-2 ring-yellow-300' : ''} 
                cursor-pointer transition-all duration-300 hover:shadow-lg hover:scale-105`}
                onClick={() => handleSpotClick(spot)}
              >
                <div className="flex flex-col items-center">
                  <div className="relative mb-3">
                    <Car
                      className={`w-10 h-10 ${
                        spot.occupied ? 'text-red-500' : 'text-green-500'
                      }`}
                    />
                    {spot.isVIP && (
                      <span className="absolute -top-2 -right-2 bg-yellow-400 text-yellow-800 text-xs font-bold px-2 py-1 rounded-full">
                        VIP
                      </span>
                    )}
                  </div>
                  <span className="font-semibold text-lg mb-2">车位 {spot.id}</span>
                  {spot.occupied && spot.startTime && (
                    <div className="w-full space-y-2">
                      <div className="bg-white p-2 rounded-lg shadow-sm">
                        <p className="text-sm font-medium text-gray-700">
                          {spot.plate}
                        </p>
                      </div>
                      <div className="bg-white p-2 rounded-lg shadow-sm">
                        <p className="text-sm text-gray-600">
                          {formatDuration(spot.startTime)}
                        </p>
                      </div>
                      <div className="bg-white p-2 rounded-lg shadow-sm flex items-center justify-center">
                        <DollarSign className="w-4 h-4 text-green-500 mr-1" />
                        <span className="text-sm font-medium text-gray-700">
                          ¥{calculateFee(spot.startTime, spot.isVIP).toFixed(2)}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* History Section */}
        <div className="bg-white rounded-2xl shadow-xl p-8 border border-gray-100">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-3">
              <History className="w-6 h-6 text-blue-500" />
              <h2 className="text-2xl font-bold text-gray-800">停车记录</h2>
            </div>
            <div className="relative">
              <Search className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
              <input
                type="text"
                placeholder="搜索车牌号..."
                value={searchPlate}
                onChange={(e) => setSearchPlate(e.target.value)}
                className="pl-10 pr-4 py-2 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none w-64 transition-all duration-200"
              />
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200">
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">车位</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">车牌号</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">入场时间</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">出场时间</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">费用</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredHistory.map((record, index) => (
                  <tr key={index} className="hover:bg-gray-50 transition-colors duration-200">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {record.spotId}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {record.plate}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {record.startTime.toLocaleString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {record.endTime.toLocaleString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-green-600">
                      ¥{record.fee.toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Pricing Section */}
        <div className="grid grid-cols-2 gap-8">
          <div className="bg-white rounded-2xl shadow-xl p-8 border border-gray-100">
            <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
              <Car className="w-6 h-6 text-blue-500 mr-2" />
              普通车位
            </h3>
            <ul className="space-y-3">
              <li className="flex items-center text-gray-700">
                <span className="w-2 h-2 bg-blue-500 rounded-full mr-2"></span>
                首小时：¥10
              </li>
              <li className="flex items-center text-gray-700">
                <span className="w-2 h-2 bg-blue-500 rounded-full mr-2"></span>
                之后每小时：¥5
              </li>
              <li className="flex items-center text-gray-700">
                <span className="w-2 h-2 bg-blue-500 rounded-full mr-2"></span>
                不足1小时按1小时计算
              </li>
            </ul>
          </div>
          <div className="bg-white rounded-2xl shadow-xl p-8 border border-gray-100">
            <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
              <Car className="w-6 h-6 text-yellow-500 mr-2" />
              VIP车位
            </h3>
            <ul className="space-y-3">
              <li className="flex items-center text-gray-700">
                <span className="w-2 h-2 bg-yellow-500 rounded-full mr-2"></span>
                首小时：¥8（8折优惠）
              </li>
              <li className="flex items-center text-gray-700">
                <span className="w-2 h-2 bg-yellow-500 rounded-full mr-2"></span>
                之后每小时：¥4（8折优惠）
              </li>
              <li className="flex items-center text-gray-700">
                <span className="w-2 h-2 bg-yellow-500 rounded-full mr-2"></span>
                不足1小时按1小时计算
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center backdrop-blur-sm">
          <div className="bg-white rounded-2xl p-8 w-96 shadow-2xl transform transition-all">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-2xl font-bold text-gray-800">车辆入场</h3>
              <button
                onClick={() => {
                  setShowModal(false);
                  setSelectedSpot(null);
                }}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  车位号
                </label>
                <div className="px-4 py-2 bg-gray-50 rounded-lg">
                  {selectedSpot?.id} {selectedSpot?.isVIP ? '(VIP)' : ''}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  车牌号
                </label>
                <input
                  type="text"
                  value={plateInput}
                  onChange={(e) => setPlateInput(e.target.value)}
                  placeholder="请输入车牌号"
                  className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
                />
              </div>
              <div className="flex justify-end space-x-4 mt-6">
                <button
                  className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
                  onClick={() => {
                    setShowModal(false);
                    setSelectedSpot(null);
                  }}
                >
                  取消
                </button>
                <button
                  className="px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  onClick={handleParkingSubmit}
                  disabled={!plateInput}
                >
                  确认入场
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;