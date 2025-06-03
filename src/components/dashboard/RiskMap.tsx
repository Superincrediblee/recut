import React, { memo, useState, useMemo } from 'react';
import {
  ComposableMap,
  Geographies,
  Geography,
  Marker,
  ZoomableGroup
} from 'react-simple-maps';
import { scaleLinear } from 'd3-scale';
import { ZoomIn, ZoomOut } from 'lucide-react';
import { LocationDetail } from './LocationDetail';

const geoUrl = "https://cdn.jsdelivr.net/npm/us-atlas@3/states-10m.json";

interface OfficeData {
  office: string;
  latitude: number;
  longitude: number;
  atRisk: number;
  totalEmployees: number;
}

interface RiskMapProps {
  data: OfficeData[];
}

export const RiskMap: React.FC<RiskMapProps> = memo(({ data }) => {
  const [selectedOffice, setSelectedOffice] = useState<OfficeData | null>(null);
  const [tooltipContent, setTooltipContent] = useState<string>('');
  const [tooltipPosition, setTooltipPosition] = useState<{ x: number; y: number } | null>(null);
  // Set initial zoom to 1 (fully zoomed out) and center to show the entire US
  const [position, setPosition] = useState({ coordinates: [-98.5795, 39.8283], zoom: 1 });

  // Process data to handle remote employees differently
  const processedData = useMemo(() => {
    return data.map(office => {
      // Position remote employees in the bottom left corner of the map
      if (office.office === 'Remote') {
        return {
          ...office,
          latitude: 25.0, // Bottom of the map
          longitude: -125.0 // Left of the map, off the west coast
        };
      }
      
      // Ensure Syracuse is in the correct location in NY
      if (office.office === 'Syracuse') {
        return {
          ...office,
          latitude: 43.0481,
          longitude: -76.1474
        };
      }
      
      return office;
    });
  }, [data]);

  // Calculate the maximum risk percentage for color scaling
  const maxRiskPercentage = useMemo(() => 
    Math.max(...processedData.map(office => (office.atRisk / office.totalEmployees) * 100), 20),
    [processedData]
  );

  // Create color scale
  const colorScale = useMemo(() => 
    scaleLinear<string>()
      .domain([0, 30, 50, 70])
      .range(['#4ade80', '#facc15', '#f97316', '#dc2626'])
      .clamp(true),
    []
  );

  // Calculate the maximum number of at-risk employees for size scaling
  const maxAtRisk = useMemo(() => 
    Math.max(...processedData.map(office => office.atRisk), 1),
    [processedData]
  );

  // Create size scale for circles based on at-risk employees
  const sizeScale = useMemo(() => 
    scaleLinear()
      .domain([0, maxAtRisk])
      .range([5, 25])
      .clamp(true),
    [maxAtRisk]
  );

  // Calculate circle size based on number of at-risk employees and zoom level
  const getCircleSize = (atRisk: number): number => {
    // Base size on at-risk employees
    const baseSize = sizeScale(atRisk);
    
    // Adjust for zoom level
    return baseSize / (position.zoom || 1);
  };

  const handleMoveEnd = (position: { coordinates: [number, number]; zoom: number }) => {
    setPosition(position);
  };

  const handleZoomIn = () => {
    if (position.zoom >= 8) return;
    setPosition(pos => ({ ...pos, zoom: Math.min((pos.zoom || 1) * 1.5, 8) }));
  };

  const handleZoomOut = () => {
    if (position.zoom <= 1) return;
    setPosition(pos => ({ ...pos, zoom: Math.max((pos.zoom || 1) / 1.5, 1) }));
  };

  return (
    <div className="h-[400px] relative bg-gray-50 rounded-lg">
      <div className="absolute top-2 left-2 z-10 flex flex-col gap-2">
        <button
          onClick={handleZoomIn}
          className="p-2 bg-white rounded-lg shadow-md hover:bg-gray-50 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
          disabled={position.zoom >= 8}
          title="Zoom in"
        >
          <ZoomIn className="h-5 w-5 text-gray-600" />
        </button>
        <button
          onClick={handleZoomOut}
          className="p-2 bg-white rounded-lg shadow-md hover:bg-gray-50 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
          disabled={position.zoom <= 1}
          title="Zoom out"
        >
          <ZoomOut className="h-5 w-5 text-gray-600" />
        </button>
      </div>

      <ComposableMap 
        projection="geoAlbersUsa"
        projectionConfig={{
          scale: 800
        }}
      >
        <ZoomableGroup
          zoom={position.zoom}
          center={position.coordinates as [number, number]}
          onMoveEnd={handleMoveEnd}
          maxZoom={8}
          minZoom={1}
        >
          <Geographies geography={geoUrl}>
            {({ geographies }) =>
              geographies.map((geo) => (
                <Geography
                  key={geo.rsmKey}
                  geography={geo}
                  fill="#E5E7EB"
                  stroke="#D1D5DB"
                  strokeWidth={0.5 / (position.zoom || 1)}
                  style={{
                    default: { outline: 'none' },
                    hover: { outline: 'none', fill: '#F3F4F6' },
                    pressed: { outline: 'none' },
                  }}
                />
              ))
            }
          </Geographies>
          {processedData.map((office) => {
            const riskPercentage = (office.atRisk / office.totalEmployees) * 100;
            const circleSize = getCircleSize(office.atRisk);
            
            return (
              <Marker
                key={office.office}
                coordinates={[office.longitude, office.latitude]}
              >
                <circle
                  r={circleSize}
                  fill={office.office === 'Remote' ? '#3b82f6' : colorScale(riskPercentage)}
                  stroke="#FFF"
                  strokeWidth={1 / (position.zoom || 1)}
                  opacity={0.8}
                  style={{ 
                    cursor: 'pointer',
                    transition: 'all 0.3s ease'
                  }}
                  onClick={() => setSelectedOffice(office)}
                  onMouseEnter={(e) => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    setTooltipContent(
                      `${office.office}\nAt Risk: ${office.atRisk}\nTotal: ${office.totalEmployees}\nRisk Rate: ${riskPercentage.toFixed(1)}%`
                    );
                    setTooltipPosition({ 
                      x: rect.left + rect.width / 2,
                      y: rect.top
                    });
                  }}
                  onMouseLeave={() => {
                    setTooltipContent('');
                    setTooltipPosition(null);
                  }}
                />
                <text
                  textAnchor="middle"
                  y={circleSize + (10 / (position.zoom || 1))}
                  style={{
                    fontFamily: 'system-ui',
                    fontSize: `${8 / (position.zoom || 1)}px`,
                    fill: '#4B5563',
                    pointerEvents: 'none'
                  }}
                >
                  {office.office}
                </text>
              </Marker>
            );
          })}
        </ZoomableGroup>
      </ComposableMap>

      {tooltipPosition && tooltipContent && (
        <div
          className="absolute bg-white px-3 py-2 rounded-lg shadow-lg text-sm pointer-events-none z-10 border border-gray-200"
          style={{
            left: tooltipPosition.x,
            top: tooltipPosition.y - 10,
            transform: 'translate(-50%, -100%)'
          }}
        >
          {tooltipContent.split('\n').map((line, i) => (
            <div key={i} className="whitespace-nowrap">
              {line}
            </div>
          ))}
        </div>
      )}

      {selectedOffice && (
        <LocationDetail
          office={selectedOffice}
          onClose={() => setSelectedOffice(null)}
        />
      )}

      <div className="absolute bottom-2 right-2 bg-white rounded-lg shadow-md p-2 text-xs">
        <div className="flex items-center space-x-2">
          <div className="w-3 h-3 rounded-full bg-red-500 opacity-80" />
          <span>High Risk (≥70%)</span>
        </div>
        <div className="flex items-center space-x-2 mt-1">
          <div className="w-3 h-3 rounded-full bg-orange-500 opacity-80" />
          <span>Medium Risk (50-69%)</span>
        </div>
        <div className="flex items-center space-x-2 mt-1">
          <div className="w-3 h-3 rounded-full bg-yellow-500 opacity-80" />
          <span>Lower Risk (30-49%)</span>
        </div>
        <div className="flex items-center space-x-2 mt-1">
          <div className="w-3 h-3 rounded-full bg-green-500 opacity-80" />
          <span>Low Risk (&lt;30%)</span>
        </div>
        <div className="flex items-center space-x-2 mt-1">
          <div className="w-3 h-3 rounded-full bg-blue-500 opacity-80" />
          <span>Remote Employees</span>
        </div>
        <div className="flex items-center space-x-2 mt-1">
          <div className="flex items-center">
            <div className="w-2 h-2 rounded-full bg-red-500 opacity-80" />
            <div className="w-3 h-3 rounded-full bg-red-500 opacity-80 ml-1" />
            <div className="w-4 h-4 rounded-full bg-red-500 opacity-80 ml-1" />
          </div>
          <span>Circle size = # of at-risk employees</span>
        </div>
      </div>
    </div>
  );
});

RiskMap.displayName = 'RiskMap';