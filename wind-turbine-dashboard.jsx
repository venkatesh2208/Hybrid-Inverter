// import React, { useState, useEffect } from 'react';
// import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, AreaChart, Area } from 'recharts';
// import { Wind, Zap, Droplets, Thermometer, CloudRain, Leaf, TrendingUp, Activity } from 'lucide-react';

// // Simulated real-time data generator (replace with actual API calls)
// const generateRealtimeData = (prevData) => {
//   const now = new Date();
//   const time = `${now.getHours()}:${now.getMinutes().toString().padStart(2, '0')}`;
  
//   return {
//     time,
//     inputPower: Math.random() * 2000 + 500,
//     outputPower: Math.random() * 1800 + 400,
//     windSpeed: Math.random() * 15 + 5,
//     temperature: Math.random() * 10 + 20,
//     humidity: Math.random() * 30 + 40,
//     carbonSaved: (prevData?.carbonSaved || 0) + (Math.random() * 0.5)
//   };
// };

// const WindTurbineMonitor = () => {
//   const [currentData, setCurrentData] = useState({
//     inputPower: 1250,
//     outputPower: 1180,
//     windSpeed: 12.4,
//     temperature: 26.5,
//     humidity: 65,
//     carbonSaved: 145.8,
//     co2Reduced: 892.5
//   });

//   const [historicalData, setHistoricalData] = useState([
//     { time: '00:00', inputPower: 800, outputPower: 750, windSpeed: 8 },
//     { time: '04:00', inputPower: 1200, outputPower: 1150, windSpeed: 11 },
//     { time: '08:00', inputPower: 1800, outputPower: 1700, windSpeed: 14 },
//     { time: '12:00', inputPower: 2200, outputPower: 2100, windSpeed: 16 },
//     { time: '16:00', inputPower: 1600, outputPower: 1500, windSpeed: 13 },
//     { time: '20:00', inputPower: 1000, outputPower: 950, windSpeed: 9 }
//   ]);

//   const [isConnected, setIsConnected] = useState(true);

//   // Simulate real-time updates
//   useEffect(() => {
//     const interval = setInterval(() => {
//       setCurrentData(prev => ({
//         inputPower: prev.inputPower + (Math.random() - 0.5) * 100,
//         outputPower: prev.outputPower + (Math.random() - 0.5) * 90,
//         windSpeed: Math.max(0, prev.windSpeed + (Math.random() - 0.5) * 2),
//         temperature: prev.temperature + (Math.random() - 0.5) * 0.5,
//         humidity: Math.max(0, Math.min(100, prev.humidity + (Math.random() - 0.5) * 2)),
//         carbonSaved: prev.carbonSaved + 0.01,
//         co2Reduced: prev.co2Reduced + 0.05
//       }));

//       setHistoricalData(prev => {
//         const newData = generateRealtimeData(prev[prev.length - 1]);
//         return [...prev.slice(-23), newData];
//       });
//     }, 3000);

//     return () => clearInterval(interval);
//   }, []);

//   const efficiency = ((currentData.outputPower / currentData.inputPower) * 100).toFixed(1);

//   const MetricCard = ({ icon: Icon, label, value, unit, color, trend }) => (
//     <div className="metric-card">
//       <div className="metric-header">
//         <div className="metric-icon" style={{ backgroundColor: `${color}15`, color }}>
//           <Icon size={20} strokeWidth={2.5} />
//         </div>
//         {trend && (
//           <div className="metric-trend">
//             <TrendingUp size={14} />
//             <span>{trend}</span>
//           </div>
//         )}
//       </div>
//       <div className="metric-label">{label}</div>
//       <div className="metric-value">
//         {value}
//         <span className="metric-unit">{unit}</span>
//       </div>
//     </div>
//   );

//   return (
//     <div className="container">
//       <style>{`
//         @import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;500;700;900&family=Rajdhani:wght@300;400;500;600;700&display=swap');
        
//         * {
//           margin: 0;
//           padding: 0;
//           box-sizing: border-box;
//         }

//         body {
//           background: linear-gradient(135deg, #0a0e27 0%, #1a1f3a 50%, #0f1728 100%);
//           font-family: 'Rajdhani', sans-serif;
//           color: #e0e6ed;
//           min-height: 100vh;
//           overflow-x: hidden;
//           position: relative;
//         }

//         body::before {
//           content: '';
//           position: fixed;
//           top: 0;
//           left: 0;
//           right: 0;
//           bottom: 0;
//           background: 
//             radial-gradient(circle at 20% 30%, rgba(0, 255, 157, 0.08) 0%, transparent 50%),
//             radial-gradient(circle at 80% 70%, rgba(0, 163, 255, 0.08) 0%, transparent 50%);
//           pointer-events: none;
//           z-index: 0;
//         }

//         .container {
//           position: relative;
//           z-index: 1;
//           max-width: 1600px;
//           margin: 0 auto;
//           padding: 2rem;
//         }

//         .header {
//           display: flex;
//           justify-content: space-between;
//           align-items: center;
//           margin-bottom: 3rem;
//           padding-bottom: 2rem;
//           border-bottom: 1px solid rgba(0, 255, 157, 0.2);
//         }

//         .title-section {
//           display: flex;
//           align-items: center;
//           gap: 1.5rem;
//         }

//         .turbine-icon {
//           width: 60px;
//           height: 60px;
//           background: linear-gradient(135deg, #00ff9d 0%, #00a3ff 100%);
//           border-radius: 12px;
//           display: flex;
//           align-items: center;
//           justify-content: center;
//           animation: pulse 3s ease-in-out infinite;
//           box-shadow: 0 0 30px rgba(0, 255, 157, 0.4);
//         }

//         @keyframes pulse {
//           0%, 100% { transform: scale(1); box-shadow: 0 0 30px rgba(0, 255, 157, 0.4); }
//           50% { transform: scale(1.05); box-shadow: 0 0 40px rgba(0, 255, 157, 0.6); }
//         }

//         .title {
//           font-family: 'Orbitron', sans-serif;
//           font-size: 2.5rem;
//           font-weight: 900;
//           background: linear-gradient(135deg, #00ff9d 0%, #00a3ff 100%);
//           -webkit-background-clip: text;
//           -webkit-text-fill-color: transparent;
//           background-clip: text;
//           letter-spacing: 1px;
//           text-transform: uppercase;
//         }

//         .subtitle {
//           color: #8b95a8;
//           font-size: 0.95rem;
//           font-weight: 500;
//           text-transform: uppercase;
//           letter-spacing: 2px;
//         }

//         .status-badge {
//           display: flex;
//           align-items: center;
//           gap: 0.5rem;
//           padding: 0.75rem 1.5rem;
//           background: rgba(0, 255, 157, 0.1);
//           border: 1px solid #00ff9d;
//           border-radius: 30px;
//           font-family: 'Orbitron', sans-serif;
//           font-weight: 600;
//           font-size: 0.9rem;
//           letter-spacing: 1px;
//           text-transform: uppercase;
//         }

//         .status-dot {
//           width: 8px;
//           height: 8px;
//           background: #00ff9d;
//           border-radius: 50%;
//           animation: blink 2s ease-in-out infinite;
//         }

//         @keyframes blink {
//           0%, 100% { opacity: 1; }
//           50% { opacity: 0.3; }
//         }

//         .metrics-grid {
//           display: grid;
//           grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
//           gap: 1.5rem;
//           margin-bottom: 2rem;
//         }

//         .metric-card {
//           background: rgba(15, 23, 42, 0.6);
//           backdrop-filter: blur(10px);
//           border: 1px solid rgba(139, 149, 168, 0.2);
//           border-radius: 16px;
//           padding: 1.5rem;
//           transition: all 0.3s ease;
//           position: relative;
//           overflow: hidden;
//         }

//         .metric-card::before {
//           content: '';
//           position: absolute;
//           top: 0;
//           left: 0;
//           right: 0;
//           height: 3px;
//           background: linear-gradient(90deg, transparent, #00ff9d, transparent);
//           opacity: 0;
//           transition: opacity 0.3s ease;
//         }

//         .metric-card:hover {
//           transform: translateY(-4px);
//           border-color: rgba(0, 255, 157, 0.4);
//           box-shadow: 0 8px 30px rgba(0, 255, 157, 0.15);
//         }

//         .metric-card:hover::before {
//           opacity: 1;
//         }

//         .metric-header {
//           display: flex;
//           justify-content: space-between;
//           align-items: center;
//           margin-bottom: 1rem;
//         }

//         .metric-icon {
//           width: 40px;
//           height: 40px;
//           border-radius: 10px;
//           display: flex;
//           align-items: center;
//           justify-content: center;
//         }

//         .metric-trend {
//           display: flex;
//           align-items: center;
//           gap: 0.3rem;
//           color: #00ff9d;
//           font-size: 0.85rem;
//           font-weight: 600;
//         }

//         .metric-label {
//           color: #8b95a8;
//           font-size: 0.85rem;
//           text-transform: uppercase;
//           letter-spacing: 1px;
//           margin-bottom: 0.5rem;
//           font-weight: 500;
//         }

//         .metric-value {
//           font-family: 'Orbitron', sans-serif;
//           font-size: 2rem;
//           font-weight: 700;
//           color: #e0e6ed;
//           display: flex;
//           align-items: baseline;
//           gap: 0.3rem;
//         }

//         .metric-unit {
//           font-size: 1rem;
//           color: #8b95a8;
//           font-weight: 500;
//         }

//         .charts-container {
//           display: grid;
//           grid-template-columns: 1fr 1fr;
//           gap: 1.5rem;
//           margin-bottom: 2rem;
//         }

//         .chart-card {
//           background: rgba(15, 23, 42, 0.6);
//           backdrop-filter: blur(10px);
//           border: 1px solid rgba(139, 149, 168, 0.2);
//           border-radius: 16px;
//           padding: 1.5rem;
//           transition: all 0.3s ease;
//         }

//         .chart-card:hover {
//           border-color: rgba(0, 255, 157, 0.3);
//           box-shadow: 0 8px 30px rgba(0, 163, 255, 0.1);
//         }

//         .chart-title {
//           font-family: 'Orbitron', sans-serif;
//           font-size: 1.1rem;
//           font-weight: 600;
//           margin-bottom: 1.5rem;
//           color: #e0e6ed;
//           text-transform: uppercase;
//           letter-spacing: 1px;
//         }

//         .efficiency-card {
//           grid-column: 1 / -1;
//           background: linear-gradient(135deg, rgba(0, 255, 157, 0.1) 0%, rgba(0, 163, 255, 0.1) 100%);
//           border: 1px solid rgba(0, 255, 157, 0.3);
//           display: flex;
//           align-items: center;
//           justify-content: center;
//           flex-direction: column;
//           gap: 1rem;
//           padding: 2rem;
//         }

//         .efficiency-label {
//           font-size: 1rem;
//           color: #8b95a8;
//           text-transform: uppercase;
//           letter-spacing: 2px;
//         }

//         .efficiency-value {
//           font-family: 'Orbitron', sans-serif;
//           font-size: 4rem;
//           font-weight: 900;
//           background: linear-gradient(135deg, #00ff9d 0%, #00a3ff 100%);
//           -webkit-background-clip: text;
//           -webkit-text-fill-color: transparent;
//           background-clip: text;
//         }

//         .environmental-section {
//           background: rgba(15, 23, 42, 0.6);
//           backdrop-filter: blur(10px);
//           border: 1px solid rgba(139, 149, 168, 0.2);
//           border-radius: 16px;
//           padding: 2rem;
//           margin-top: 2rem;
//         }

//         .section-title {
//           font-family: 'Orbitron', sans-serif;
//           font-size: 1.5rem;
//           font-weight: 700;
//           margin-bottom: 2rem;
//           color: #00ff9d;
//           text-transform: uppercase;
//           letter-spacing: 1px;
//           display: flex;
//           align-items: center;
//           gap: 1rem;
//         }

//         .environmental-stats {
//           display: grid;
//           grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
//           gap: 2rem;
//         }

//         .env-stat {
//           text-align: center;
//         }

//         .env-icon {
//           width: 60px;
//           height: 60px;
//           margin: 0 auto 1rem;
//           background: rgba(0, 255, 157, 0.1);
//           border-radius: 50%;
//           display: flex;
//           align-items: center;
//           justify-content: center;
//           color: #00ff9d;
//         }

//         .env-value {
//           font-family: 'Orbitron', sans-serif;
//           font-size: 2.5rem;
//           font-weight: 700;
//           color: #e0e6ed;
//           margin-bottom: 0.5rem;
//         }

//         .env-label {
//           color: #8b95a8;
//           font-size: 0.95rem;
//           text-transform: uppercase;
//           letter-spacing: 1px;
//         }

//         @media (max-width: 1024px) {
//           .charts-container {
//             grid-template-columns: 1fr;
//           }
//         }

//         @media (max-width: 768px) {
//           .title {
//             font-size: 1.8rem;
//           }
          
//           .header {
//             flex-direction: column;
//             gap: 1rem;
//             align-items: flex-start;
//           }

//           .efficiency-value {
//             font-size: 3rem;
//           }
//         }
//       `}</style>

//       <div className="header">
//         <div className="title-section">
//           <div className="turbine-icon">
//             <Wind size={32} color="#0a0e27" strokeWidth={2.5} />
//           </div>
//           <div>
//             <div className="title">Wind Turbine Monitor</div>
//             <div className="subtitle">Real-time Energy Analytics</div>
//           </div>
//         </div>
//         <div className="status-badge">
//           <div className="status-dot"></div>
//           System Active
//         </div>
//       </div>

//       <div className="metrics-grid">
//         <MetricCard 
//           icon={Zap} 
//           label="Input Power" 
//           value={currentData.inputPower.toFixed(0)} 
//           unit="W"
//           color="#00a3ff"
//           trend="+5.2%"
//         />
//         <MetricCard 
//           icon={Activity} 
//           label="Output Power" 
//           value={currentData.outputPower.toFixed(0)} 
//           unit="W"
//           color="#00ff9d"
//           trend="+4.8%"
//         />
//         <MetricCard 
//           icon={Wind} 
//           label="Wind Speed" 
//           value={currentData.windSpeed.toFixed(1)} 
//           unit="m/s"
//           color="#00d4ff"
//         />
//         <MetricCard 
//           icon={Thermometer} 
//           label="Temperature" 
//           value={currentData.temperature.toFixed(1)} 
//           unit="°C"
//           color="#ff6b6b"
//         />
//         <MetricCard 
//           icon={Droplets} 
//           label="Humidity" 
//           value={currentData.humidity.toFixed(0)} 
//           unit="%"
//           color="#4ecdc4"
//         />
//         <MetricCard 
//           icon={Leaf} 
//           label="Carbon Saved Today" 
//           value={currentData.carbonSaved.toFixed(1)} 
//           unit="kg"
//           color="#00ff9d"
//           trend="+12.3%"
//         />
//       </div>

//       <div className="charts-container">
//         <div className="chart-card">
//           <div className="chart-title">Power Generation (24h)</div>
//           <ResponsiveContainer width="100%" height={300}>
//             <AreaChart data={historicalData}>
//               <defs>
//                 <linearGradient id="inputGradient" x1="0" y1="0" x2="0" y2="1">
//                   <stop offset="5%" stopColor="#00a3ff" stopOpacity={0.3}/>
//                   <stop offset="95%" stopColor="#00a3ff" stopOpacity={0}/>
//                 </linearGradient>
//                 <linearGradient id="outputGradient" x1="0" y1="0" x2="0" y2="1">
//                   <stop offset="5%" stopColor="#00ff9d" stopOpacity={0.3}/>
//                   <stop offset="95%" stopColor="#00ff9d" stopOpacity={0}/>
//                 </linearGradient>
//               </defs>
//               <CartesianGrid strokeDasharray="3 3" stroke="rgba(139, 149, 168, 0.1)" />
//               <XAxis dataKey="time" stroke="#8b95a8" style={{ fontSize: '0.85rem' }} />
//               <YAxis stroke="#8b95a8" style={{ fontSize: '0.85rem' }} />
//               <Tooltip 
//                 contentStyle={{ 
//                   backgroundColor: 'rgba(15, 23, 42, 0.95)', 
//                   border: '1px solid rgba(0, 255, 157, 0.3)',
//                   borderRadius: '8px',
//                   color: '#e0e6ed'
//                 }} 
//               />
//               <Legend wrapperStyle={{ color: '#e0e6ed' }} />
//               <Area type="monotone" dataKey="inputPower" stroke="#00a3ff" strokeWidth={2} fill="url(#inputGradient)" name="Input (W)" />
//               <Area type="monotone" dataKey="outputPower" stroke="#00ff9d" strokeWidth={2} fill="url(#outputGradient)" name="Output (W)" />
//             </AreaChart>
//           </ResponsiveContainer>
//         </div>

//         <div className="chart-card">
//           <div className="chart-title">Wind Speed Trends</div>
//           <ResponsiveContainer width="100%" height={300}>
//             <LineChart data={historicalData}>
//               <CartesianGrid strokeDasharray="3 3" stroke="rgba(139, 149, 168, 0.1)" />
//               <XAxis dataKey="time" stroke="#8b95a8" style={{ fontSize: '0.85rem' }} />
//               <YAxis stroke="#8b95a8" style={{ fontSize: '0.85rem' }} />
//               <Tooltip 
//                 contentStyle={{ 
//                   backgroundColor: 'rgba(15, 23, 42, 0.95)', 
//                   border: '1px solid rgba(0, 255, 157, 0.3)',
//                   borderRadius: '8px',
//                   color: '#e0e6ed'
//                 }} 
//               />
//               <Legend wrapperStyle={{ color: '#e0e6ed' }} />
//               <Line type="monotone" dataKey="windSpeed" stroke="#00d4ff" strokeWidth={3} dot={{ fill: '#00d4ff', r: 4 }} name="Wind Speed (m/s)" />
//             </LineChart>
//           </ResponsiveContainer>
//         </div>

//         <div className="chart-card efficiency-card">
//           <div className="efficiency-label">System Efficiency</div>
//           <div className="efficiency-value">{efficiency}%</div>
//         </div>
//       </div>

//       <div className="environmental-section">
//         <div className="section-title">
//           <Leaf size={28} />
//           Environmental Impact
//         </div>
//         <div className="environmental-stats">
//           <div className="env-stat">
//             <div className="env-icon">
//               <Leaf size={28} />
//             </div>
//             <div className="env-value">{currentData.carbonSaved.toFixed(1)}</div>
//             <div className="env-label">Carbon Saved (kg) Today</div>
//           </div>
//           <div className="env-stat">
//             <div className="env-icon">
//               <CloudRain size={28} />
//             </div>
//             <div className="env-value">{currentData.co2Reduced.toFixed(1)}</div>
//             <div className="env-label">CO₂ Reduced (kg) Total</div>
//           </div>
//           <div className="env-stat">
//             <div className="env-icon">
//               <Activity size={28} />
//             </div>
//             <div className="env-value">{(currentData.outputPower / 1000 * 24 * 30).toFixed(0)}</div>
//             <div className="env-label">Est. Monthly Output (kWh)</div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default WindTurbineMonitor;