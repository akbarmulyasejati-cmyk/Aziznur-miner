import React, { useState, useMemo } from 'react';
import { 
  BarChart, Bar, PieChart, Pie, Cell, ResponsiveContainer, 
  XAxis, YAxis, Tooltip, Legend, CartesianGrid 
} from 'recharts';
import { 
  Download, RotateCcw, TrendingUp, Wallet, 
  AlertTriangle, CheckCircle2, Info, Users, 
  Fuel, HardHat, Building2, Calculator, 
  ChevronDown, ChevronUp
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

// Utility for cleaner tailwind classes
function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const DEFAULT_VALUES = {
  hariKerja: 20,
  totalJamOperasional: 200, // 20 hari * 10 jam
  totalRitase: 300, // 20 hari * 15 rit
  hargaPerRit: 750000,
  sewaExcavator: 200000,
  gajiManagement: 3000000,
  gajiOperator: 40000,
  gajiChecker: 100000,
  hargaSolar: 13000,
  konsumsiSolar: 18,
  uangMakan: 300000,
  bpjs: 50000,
  jumlahKaryawan: 3,
  biayaDarurat: 25000000,
  hutangIbu: 10200000,
  hutangAlm: 2935000,
  hutangInvestor: 9500000,
  porsiPemilik: 80,
  porsiInvestor: 20
};

const COLORS = {
  gold: '#f59e0b',
  red: '#ef4444',
  green: '#22c55e',
  blue: '#3b82f6',
  purple: '#8b5cf6',
  pink: '#ec4899',
  slate: '#64748b'
};

export default function App() {
  const [inputs, setInputs] = useState(DEFAULT_VALUES);
  const [isTableExpanded, setIsTableExpanded] = useState(true);

  const handleInputChange = (key: keyof typeof DEFAULT_VALUES, value: string) => {
    setInputs(prev => ({ ...prev, [key]: parseFloat(value) || 0 }));
  };

  const resetToDefault = () => {
    if (confirm("Reset semua data ke default?")) {
      setInputs(DEFAULT_VALUES);
    }
  };

  const exportPDF = () => {
    window.print();
  };

  const calc = useMemo(() => {
    const totalJam = inputs.totalJamOperasional;
    const totalRitase = inputs.totalRitase;
    const revenue = totalRitase * inputs.hargaPerRit;

    const biayaSewa = totalJam * inputs.sewaExcavator;
    const biayaSolar = totalJam * inputs.konsumsiSolar * inputs.hargaSolar;
    const biayaOperator = totalRitase * inputs.gajiOperator;
    const biayaChecker = inputs.hariKerja * inputs.gajiChecker;
    const biayaMakan = inputs.hariKerja * inputs.uangMakan;
    const biayaBPJS = inputs.jumlahKaryawan * inputs.bpjs;

    const totalBiayaOp = biayaSewa + biayaSolar + biayaOperator + biayaChecker + inputs.gajiManagement + biayaMakan + biayaBPJS;
    const totalHutang = inputs.hutangIbu + inputs.hutangAlm + inputs.hutangInvestor;
    const totalBiayaNonOp = inputs.biayaDarurat + totalHutang;
    const totalBiaya = totalBiayaOp + totalBiayaNonOp;

    const labaBersih = revenue - totalBiaya;
    const margin = revenue > 0 ? (labaBersih / revenue) * 100 : 0;

    // Break Even
    const biayaTetap = inputs.gajiManagement + biayaChecker + biayaMakan + biayaBPJS + totalBiayaNonOp;
    const biayaVarPerRit = totalRitase > 0 ? (biayaSewa + biayaSolar + biayaOperator) / totalRitase : 0;
    const contribution = inputs.hargaPerRit - biayaVarPerRit;
    const bePoint = contribution > 0 ? biayaTetap / contribution : 0;
    const beRevenue = bePoint * inputs.hargaPerRit;
    const marginOfSafety = totalRitase > 0 ? ((totalRitase - bePoint) / totalRitase) * 100 : 0;

    let beStatus = "SANGAT AMAN";
    let beColor = "text-green-500";
    if (bePoint > totalRitase) {
      beStatus = "BERBAHAYA";
      beColor = "text-red-500";
    } else if (marginOfSafety < 20) {
      beStatus = "WASPADA";
      beColor = "text-amber-500";
    }

    return {
      totalJam, totalRitase, revenue, biayaSewa, biayaSolar, biayaOperator, biayaChecker, biayaMakan, biayaBPJS,
      totalBiayaOp, totalHutang, totalBiayaNonOp, totalBiaya, labaBersih, margin,
      biayaTetap, biayaVarPerRit, contribution, bePoint, beRevenue, marginOfSafety, beStatus, beColor
    };
  }, [inputs]);

  const pieData = [
    { name: 'Solar', value: calc.biayaSolar, color: COLORS.gold },
    { name: 'Sewa Exc', value: calc.biayaSewa, color: COLORS.blue },
    { name: 'Gaji Op', value: calc.biayaOperator, color: COLORS.green },
    { name: 'Checker', value: calc.biayaChecker, color: COLORS.purple },
    { name: 'Mgmt', value: inputs.gajiManagement, color: COLORS.pink },
    { name: 'Makan', value: calc.biayaMakan, color: COLORS.red },
    { name: 'BPJS', value: calc.biayaBPJS, color: COLORS.slate },
  ];

  const barData = [
    { name: 'Revenue', value: calc.revenue, color: COLORS.gold },
    { name: 'Biaya Op', value: calc.totalBiayaOp, color: COLORS.red },
    { name: 'Biaya Non-Op', value: calc.totalBiayaNonOp, color: COLORS.blue },
    { name: 'Laba', value: calc.labaBersih, color: COLORS.green },
  ];

  const profitData = [
    { name: 'Pemilik', value: inputs.porsiPemilik, color: COLORS.gold },
    { name: 'Investor', value: inputs.porsiInvestor, color: COLORS.blue },
  ];

  const solarSensitivity = [10000, 13000, 15000, 18000, 20000].map(price => {
    const totalJam = inputs.hariKerja * inputs.jamKerja;
    const solarCost = totalJam * inputs.konsumsiSolar * price;
    const otherOpCosts = calc.totalBiayaOp - calc.biayaSolar;
    const currentTotalBiaya = otherOpCosts + solarCost + calc.totalBiayaNonOp;
    const currentLaba = calc.revenue - currentTotalBiaya;
    const currentMargin = calc.revenue > 0 ? (currentLaba / calc.revenue) * 100 : 0;
    return { price, solarCost, currentLaba, currentMargin };
  });

  const formatIDR = (val: number) => new Intl.NumberFormat('id-ID', { 
    style: 'currency', 
    currency: 'IDR', 
    maximumFractionDigits: 0 
  }).format(val);

  return (
    <div className="min-h-screen flex flex-col selection:bg-gold/30">
      {/* Header */}
      <header className="sticky top-0 z-50 glass-card rounded-none border-x-0 border-t-0 px-6 py-4 flex items-center justify-between no-print">
        <div className="flex items-center gap-4">
          <motion.div 
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="w-10 h-10 bg-gold rounded-lg flex items-center justify-center shadow-lg shadow-gold/20"
          >
            <span className="text-[#0f172a] font-bold text-xl">A</span>
          </motion.div>
          <div>
            <h1 className="font-bold text-lg tracking-tight">AZIZ NUR BUAD MINER</h1>
            <p className="text-xs text-slate-400 font-medium uppercase tracking-widest">Revenue Audit System</p>
          </div>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={resetToDefault} 
            className="px-4 py-2 rounded-lg bg-slate-800 border border-[#334155] text-xs font-semibold hover:bg-slate-700 transition-all flex items-center gap-2"
          >
            <RotateCcw size={14} />
            <span className="hidden sm:inline">Reset Default</span>
          </button>
          <button 
            onClick={exportPDF} 
            className="px-4 py-2 rounded-lg bg-gold text-[#0f172a] text-xs font-bold hover:bg-amber-400 transition-all flex items-center gap-2 shadow-lg shadow-gold/10"
          >
            <Download size={14} />
            <span>Export PDF</span>
          </button>
        </div>
      </header>

      <main className="flex-1 p-6 max-w-[1600px] mx-auto w-full space-y-6">
        {/* Top Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <MetricCard 
            label="Estimasi Revenue / Bulan" 
            value={formatIDR(calc.revenue)} 
            subtext={`Berdasarkan ${calc.totalRitase} Ritase`}
            color="border-gold"
            textColor="text-gold"
            icon={<TrendingUp className="text-gold" size={20} />}
          />
          <MetricCard 
            label="Total Biaya Operasional" 
            value={formatIDR(calc.totalBiaya)} 
            subtext={`Rasio Biaya: ${((calc.totalBiaya / calc.revenue) * 100 || 0).toFixed(1)}%`}
            color="border-red-500"
            textColor="text-red-500"
            icon={<Wallet className="text-red-500" size={20} />}
          />
          <MetricCard 
            label="Laba Bersih (Net Profit)" 
            value={formatIDR(calc.labaBersih)} 
            subtext={`Margin Keuntungan: ${calc.margin.toFixed(1)}%`}
            color="border-green-500"
            textColor="text-green-500"
            icon={<CheckCircle2 className="text-green-500" size={20} />}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-10 gap-6">
          {/* Left Column: Inputs */}
          <div className="lg:col-span-4 space-y-6 no-print">
            <div className="glass-card p-6 space-y-8">
              <InputSection 
                title="PARAMETER OPERASIONAL" 
                color="text-gold" 
                icon={<Building2 size={16} />}
              >
                <div className="grid grid-cols-2 gap-4">
                  <InputField label="Hari Kerja / Bulan" value={inputs.hariKerja} onChange={v => handleInputChange('hariKerja', v)} />
                  <div className="space-y-1">
                    <label className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">Hari Libur (Display)</label>
                    <div className="bg-slate-900/50 border border-[#334155] border-dashed rounded-lg px-3 py-2 text-sm text-slate-500 text-right font-mono">10</div>
                  </div>
                  <InputField label="Total Jam Operasional" value={inputs.totalJamOperasional} onChange={v => handleInputChange('totalJamOperasional', v)} />
                  <InputField label="Total Ritase" value={inputs.totalRitase} onChange={v => handleInputChange('totalRitase', v)} />
                  <div className="col-span-2">
                    <InputField label="Harga per Rit (Rp)" value={inputs.hargaPerRit} onChange={v => handleInputChange('hargaPerRit', v)} />
                  </div>
                </div>
              </InputSection>

              <InputSection 
                title="BIAYA OPERASIONAL" 
                color="text-blue-400" 
                icon={<HardHat size={16} />}
              >
                <div className="grid grid-cols-2 gap-4">
                  <InputField label="Sewa Excavator / Jam" value={inputs.sewaExcavator} onChange={v => handleInputChange('sewaExcavator', v)} />
                  <InputField label="Gaji Mgmt / Bulan" value={inputs.gajiManagement} onChange={v => handleInputChange('gajiManagement', v)} />
                  <InputField label="Gaji Operator / Rit" value={inputs.gajiOperator} onChange={v => handleInputChange('gajiOperator', v)} />
                  <InputField label="Gaji Checker / Hari" value={inputs.gajiChecker} onChange={v => handleInputChange('gajiChecker', v)} />
                  <InputField label="Harga Solar / Liter" value={inputs.hargaSolar} onChange={v => handleInputChange('hargaSolar', v)} />
                  <InputField label="Konsumsi Solar / Jam" value={inputs.konsumsiSolar} onChange={v => handleInputChange('konsumsiSolar', v)} />
                  <InputField label="Uang Makan / Hari" value={inputs.uangMakan} onChange={v => handleInputChange('uangMakan', v)} />
                  <InputField label="BPJS / Orang" value={inputs.bpjs} onChange={v => handleInputChange('bpjs', v)} />
                  <InputField label="Jumlah Karyawan" value={inputs.jumlahKaryawan} onChange={v => handleInputChange('jumlahKaryawan', v)} />
                  <div className="space-y-1">
                    <label className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">Sparepart & Oli</label>
                    <div className="bg-green-900/20 border border-green-500/30 rounded-lg px-3 py-2 text-sm text-green-400 text-center font-bold">GRATIS (Subsidi)</div>
                  </div>
                </div>
              </InputSection>

              <InputSection 
                title="BIAYA NON-OPERASIONAL" 
                color="text-red-400" 
                icon={<AlertTriangle size={16} />}
              >
                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2">
                    <InputField label="Biaya Darurat / Bulan" value={inputs.biayaDarurat} onChange={v => handleInputChange('biayaDarurat', v)} />
                  </div>
                  <InputField label="Bank Ibu / Bulan" value={inputs.hutangIbu} onChange={v => handleInputChange('hutangIbu', v)} />
                  <InputField label="Bank Alm / Bulan" value={inputs.hutangAlm} onChange={v => handleInputChange('hutangAlm', v)} />
                  <div className="col-span-2">
                    <InputField label="Hutang Investor / Bulan" value={inputs.hutangInvestor} onChange={v => handleInputChange('hutangInvestor', v)} />
                  </div>
                </div>
              </InputSection>

              <InputSection 
                title="PEMBAGIAN PROFIT" 
                color="text-emerald-400" 
                icon={<Users size={16} />}
              >
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <InputField label="Pemilik (%)" value={inputs.porsiPemilik} onChange={v => handleInputChange('porsiPemilik', v)} />
                    <InputField label="Investor (%)" value={inputs.porsiInvestor} onChange={v => handleInputChange('porsiInvestor', v)} />
                  </div>
                  {inputs.porsiPemilik + inputs.porsiInvestor !== 100 && (
                    <motion.div 
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      className="bg-red-500/10 border border-red-500/30 rounded-lg p-3 flex items-center gap-3"
                    >
                      <AlertTriangle className="text-red-500 shrink-0" size={16} />
                      <p className="text-[10px] text-red-500 font-bold uppercase">Total pembagian harus 100%</p>
                    </motion.div>
                  )}
                </div>
              </InputSection>
            </div>
          </div>

          {/* Right Column: Results & Analysis */}
          <div className="lg:col-span-6 space-y-6">
            {/* Charts Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="glass-card p-6">
                <h4 className="text-xs font-bold text-slate-400 uppercase mb-6 flex items-center gap-2">
                  <Calculator size={14} />
                  Komposisi Biaya Op
                </h4>
                <div className="h-[240px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={pieData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {pieData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px' }}
                        itemStyle={{ fontSize: '12px' }}
                        formatter={(value: number) => formatIDR(value)}
                      />
                      <Legend verticalAlign="bottom" height={36} iconType="circle" wrapperStyle={{ fontSize: '10px' }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
              <div className="glass-card p-6">
                <h4 className="text-xs font-bold text-slate-400 uppercase mb-6 flex items-center gap-2">
                  <TrendingUp size={14} />
                  Alur Keuangan (Cashflow)
                </h4>
                <div className="h-[240px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={barData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                      <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} />
                      <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} tickFormatter={v => `${v/1000000}jt`} />
                      <Tooltip 
                        cursor={{ fill: '#ffffff05' }}
                        contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px' }}
                        formatter={(value: number) => formatIDR(value)}
                      />
                      <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                        {barData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* Break Even Analysis */}
            <div className="glass-card p-6 overflow-hidden relative print-break-inside-avoid">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h3 className="font-bold text-lg">Break-Even Analysis</h3>
                  <p className="text-xs text-slate-400">Titik Impas & Keamanan Operasional</p>
                </div>
                <div className={cn(
                  "px-4 py-1.5 rounded-full text-xs font-bold border",
                  calc.beColor === "text-green-500" ? "bg-green-500/10 border-green-500/30 text-green-500" :
                  calc.beColor === "text-amber-500" ? "bg-amber-500/10 border-amber-500/30 text-amber-500" :
                  "bg-red-500/10 border-red-500/30 text-red-500"
                )}>
                  STATUS: {calc.beStatus}
                </div>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <MetricBox label="BE Point" value={`${calc.bePoint.toFixed(0)} Rit`} />
                <MetricBox label="BE Revenue" value={formatIDR(calc.beRevenue)} />
                <MetricBox 
                  label="Margin of Safety" 
                  value={`${calc.marginOfSafety.toFixed(1)}%`} 
                  highlight={calc.marginOfSafety > 0 ? 'text-green-400' : 'text-red-400'}
                />
                <MetricBox label="Safety Margin" value={`${(calc.totalRitase - calc.bePoint).toFixed(0)} Rit`} />
              </div>
            </div>

            {/* Calculation Details Table */}
            <div className="glass-card overflow-hidden print-break-inside-avoid">
              <button 
                onClick={() => setIsTableExpanded(!isTableExpanded)}
                className="w-full p-4 border-b border-[#334155] flex justify-between items-center bg-slate-800/50 hover:bg-slate-800 transition-colors no-print"
              >
                <h3 className="font-bold text-sm uppercase tracking-wider flex items-center gap-2">
                  <Calculator size={16} className="text-gold" />
                  Detail Perhitungan Keuangan
                </h3>
                {isTableExpanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
              </button>
              <div className="p-4 border-b border-[#334155] hidden print:block">
                <h3 className="font-bold text-sm uppercase tracking-wider">Detail Perhitungan Keuangan</h3>
              </div>
              <AnimatePresence initial={false}>
                {isTableExpanded && (
                  <motion.div 
                    initial={{ height: 0 }}
                    animate={{ height: 'auto' }}
                    exit={{ height: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="max-h-[500px] overflow-y-auto">
                      <table className="w-full text-left text-sm">
                        <thead className="sticky top-0 bg-slate-900 text-slate-400 text-[10px] uppercase tracking-widest z-10">
                          <tr>
                            <th className="px-6 py-3 font-semibold">Komponen Biaya</th>
                            <th className="px-6 py-3 font-semibold text-right">Perhitungan</th>
                            <th className="px-6 py-3 font-semibold text-right">Jumlah (Rp)</th>
                          </tr>
                        </thead>
                        <tbody className="font-mono text-xs">
                          <TableRow label="Sewa Excavator" calc={`${calc.totalJam} jam x ${formatIDR(inputs.sewaExcavator)}`} value={formatIDR(calc.biayaSewa)} />
                          <TableRow label="Konsumsi Solar" calc={`${calc.totalJam} jam x ${inputs.konsumsiSolar}L x ${formatIDR(inputs.hargaSolar)}`} value={formatIDR(calc.biayaSolar)} />
                          <TableRow label="Gaji Operator" calc={`${calc.totalRitase} rit x ${formatIDR(inputs.gajiOperator)}`} value={formatIDR(calc.biayaOperator)} />
                          <TableRow label="Gaji Checker" calc={`${inputs.hariKerja} hari x ${formatIDR(inputs.gajiChecker)}`} value={formatIDR(calc.biayaChecker)} />
                          <TableRow label="Gaji Management" calc="Fixed Cost" value={formatIDR(inputs.gajiManagement)} />
                          <TableRow label="Uang Makan" calc={`${inputs.hariKerja} hari x ${formatIDR(inputs.uangMakan)}`} value={formatIDR(calc.biayaMakan)} />
                          <TableRow label="BPJS Karyawan" calc={`${inputs.jumlahKaryawan} orang x ${formatIDR(inputs.bpjs)}`} value={formatIDR(calc.biayaBPJS)} />
                          <tr className="bg-blue-500/10 font-bold">
                            <td className="px-6 py-3 text-blue-400">TOTAL BIAYA OPERASIONAL</td>
                            <td className="px-6 py-3 text-right"></td>
                            <td className="px-6 py-3 text-right text-blue-400">{formatIDR(calc.totalBiayaOp)}</td>
                          </tr>
                          <TableRow label="Biaya Darurat" calc="Buffer / Contingency" value={formatIDR(inputs.biayaDarurat)} />
                          <TableRow label="Total Hutang & Cicilan" calc="Bank + Investor" value={formatIDR(calc.totalHutang)} />
                          <tr className="bg-red-500/10 font-bold">
                            <td className="px-6 py-3 text-red-400">TOTAL BIAYA NON-OP</td>
                            <td className="px-6 py-3 text-right"></td>
                            <td className="px-6 py-3 text-right text-red-400">{formatIDR(calc.totalBiayaNonOp)}</td>
                          </tr>
                          <tr className="bg-green-500/20 font-bold text-lg border-t-2 border-green-500/30">
                            <td className="px-6 py-4 text-green-400">LABA BERSIH AKHIR</td>
                            <td className="px-6 py-4 text-right text-green-400/50 text-xs">Margin {calc.margin.toFixed(1)}%</td>
                            <td className="px-6 py-4 text-right text-green-400">{formatIDR(calc.labaBersih)}</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Solar Sensitivity & Profit Sharing */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="glass-card p-6 print-break-inside-avoid">
                <h3 className="font-bold text-sm uppercase tracking-wider mb-6 flex items-center gap-2">
                  <Fuel size={16} className="text-gold" />
                  Sensitivitas Solar
                </h3>
                <div className="space-y-3">
                  {solarSensitivity.map((item, idx) => (
                    <div 
                      key={idx} 
                      className={cn(
                        "flex justify-between items-center p-3 rounded-lg border transition-all",
                        item.price === inputs.hargaSolar 
                          ? "bg-gold/10 border-gold/30 ring-1 ring-gold/20" 
                          : "bg-slate-900/30 border-[#334155]"
                      )}
                    >
                      <div>
                        <div className="text-[10px] text-slate-400 font-bold uppercase">Solar @ {formatIDR(item.price)}</div>
                        <div className="text-xs font-mono font-bold">{formatIDR(item.currentLaba)}</div>
                      </div>
                      <div className={cn(
                        "text-xs font-bold font-mono",
                        item.currentMargin > 20 ? "text-green-400" : "text-amber-400"
                      )}>
                        {item.currentMargin.toFixed(1)}%
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="glass-card p-6 print-break-inside-avoid">
                <h3 className="font-bold text-sm uppercase tracking-wider mb-6 flex items-center gap-2">
                  <Users size={16} className="text-blue-400" />
                  Pembagian Profit
                </h3>
                <div className="h-[140px] mb-6">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={profitData}
                        cx="50%"
                        cy="50%"
                        innerRadius={40}
                        outerRadius={60}
                        dataKey="value"
                      >
                        {profitData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px' }}
                        formatter={(value: number) => `${value}%`}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 bg-gold/5 rounded-lg border border-gold/20">
                    <div className="text-[10px] text-gold/70 font-bold uppercase">Pemilik ({inputs.porsiPemilik}%)</div>
                    <div className="text-sm font-bold text-gold font-mono">{formatIDR(calc.labaBersih * (inputs.porsiPemilik / 100))}</div>
                  </div>
                  <div className="p-3 bg-blue-500/5 rounded-lg border border-blue-500/20">
                    <div className="text-[10px] text-blue-400/70 font-bold uppercase">Investor ({inputs.porsiInvestor}%)</div>
                    <div className="text-sm font-bold text-blue-400 font-mono">{formatIDR(calc.labaBersih * (inputs.porsiInvestor / 100))}</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="mt-12 border-t border-[#334155] p-8 text-center space-y-2 no-print">
        <p className="text-sm font-bold text-slate-300">© 2024 Aziz Nur Buad Miner. All Rights Reserved.</p>
        <p className="text-[10px] text-slate-500 uppercase tracking-[0.3em]">Confidential - Internal Use Only</p>
      </footer>
    </div>
  );
}

function MetricCard({ label, value, subtext, color, textColor, icon }: { 
  label: string, value: string, subtext: string, color: string, textColor: string, icon: React.ReactNode 
}) {
  return (
    <motion.div 
      whileHover={{ y: -4 }}
      className={cn("glass-card p-6 flex flex-col justify-between min-h-[140px] border-l-4", color)}
    >
      <div className="flex justify-between items-start">
        <span className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">{label}</span>
        {icon}
      </div>
      <div className={cn("text-2xl font-bold font-mono mt-2", textColor)}>{value}</div>
      <div className="text-[10px] text-slate-500 mt-2 font-medium">{subtext}</div>
    </motion.div>
  );
}

function InputSection({ title, color, icon, children }: { 
  title: string, color: string, icon: React.ReactNode, children: React.ReactNode 
}) {
  return (
    <div className="space-y-4">
      <h3 className={cn("font-bold text-xs flex items-center gap-2 tracking-widest", color)}>
        <div className={cn("w-1.5 h-4 rounded-full", color.replace('text-', 'bg-'))}></div>
        {icon}
        {title}
      </h3>
      {children}
    </div>
  );
}

function InputField({ label, value, onChange }: { 
  label: string, value: number, onChange: (val: string) => void 
}) {
  return (
    <div className="space-y-1">
      <label className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">{label}</label>
      <input 
        type="number" 
        value={value} 
        onChange={(e) => onChange(e.target.value)} 
        className="bg-slate-900/50 border border-[#334155] rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-gold transition-colors w-full text-right font-mono text-slate-100"
        min="0"
      />
    </div>
  );
}

function MetricBox({ label, value, highlight }: { 
  label: string, value: string, highlight?: string 
}) {
  return (
    <div className="p-3 bg-slate-900/50 rounded-lg border border-[#334155]">
      <span className="text-slate-400 text-[10px] font-bold uppercase tracking-wider block mb-1">{label}</span>
      <div className={cn("text-sm font-bold font-mono", highlight || "text-slate-100")}>{value}</div>
    </div>
  );
}

function TableRow({ label, calc, value }: { label: string, calc: string, value: string }) {
  return (
    <tr className="border-b border-[#334155]/50 hover:bg-slate-800/30 transition-colors">
      <td className="px-6 py-3 text-slate-300">{label}</td>
      <td className="px-6 py-3 text-right text-slate-500">{calc}</td>
      <td className="px-6 py-3 text-right text-slate-100">{value}</td>
    </tr>
  );
}
