import React, { useState } from 'react';

interface TopicDiagramProps {
  diagramType: string;
}

export const TopicDiagram: React.FC<TopicDiagramProps> = ({ diagramType }) => {
  switch (diagramType) {
    case 'price-ceiling':
      return <PriceCeilingSim />;
    case 'demand-supply':
      return <DemandSupplySim />;
    case 'unemployment-calc':
      return <UnemploymentSim />;
    case 'baht-weakening':
      return <ExchangeRateSim mode="weakening" />;
    case 'currency-appreciation':
      return <ExchangeRateSim mode="appreciation" />;
    case 'inflation-deflation':
      return <InflationDeflationSim />;
    case 'market-failure':
      return <MarketFailureDiagram />;
    case 'proverbs-cards':
      return <ProverbsVisual />;
    case 'barami-wheel':
      return <BaramiVisual />;
    case 'yoniso-scale':
      return <YonisoVisual />;
    case 'idappaccayata-cycle':
      return <IdappaccayataVisual />;
    case 'islam-pillars':
      return <IslamPillarsVisual />;
    case 'religion-rules':
      return <ReligionRulesVisual />;
    case 'scriptures-table':
      return <ScripturesVisual />;
    case 'rituals-map':
      return <RitualsVisual />;
    case 'faith-compare':
      return <FaithCompareVisual />;
    case 'ultimate-goals':
      return <UltimateGoalsVisual />;
    case 'fta-regions':
      return <FtaRegionsVisual />;
    case 'economic-cycle':
      return <EconomicCycleVisual />;
    case 'coop-principles':
      return <CoopVisual />;
    default:
      return <DemandSupplySim />;
  }
};

/* ---------------- 1. Price Ceiling Interactive Simulation ---------------- */
const PriceCeilingSim: React.FC = () => {
  const [ceilingPrice, setCeilingPrice] = useState<number>(35);
  const eqPrice = 50;
  // Linear curves: Qd = 120 - P, Qs = 20 + P -> Eq at P=50, Q=70
  const effectivePrice = Math.min(ceilingPrice, eqPrice);
  const qd = 120 - effectivePrice;
  const qs = 20 + effectivePrice;
  const shortage = Math.max(0, qd - qs);

  // SVG coordinates: P in [10..90] -> Y in [180..20], Q in [10..110] -> X in [40..280]
  const toX = (q: number) => 40 + ((q - 10) / 100) * 240;
  const toY = (p: number) => 180 - ((p - 10) / 80) * 160;
  const ceilingY = toY(ceilingPrice);

  return (
    <div className="rounded-2xl bg-[#F5F5F7] p-4 border border-black/[0.06]">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div>
          <p className="text-sm font-semibold text-[#1D1D1F]">
            แบบจำลองการกำหนดราคาขั้นสูง (Price Ceiling)
          </p>
          <p className="text-xs text-[#6E6E73]">
            ลองเลื่อนเพดานราคาลงต่ำกว่าราคาดุลยภาพ (50 บาท) เพื่อดูภาวะขาดตลาด
          </p>
        </div>
        <span className="text-xs font-mono font-semibold tabular-nums px-2.5 py-1 rounded-lg bg-white border border-black/[0.08]">
          เพดานราคา: {ceilingPrice} บาท
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-5 gap-4 items-center">
        <svg viewBox="0 0 310 210" className="w-full h-auto md:col-span-3 bg-white rounded-xl border border-black/[0.05] p-2">
          {/* Grid lines */}
          <line x1="40" y1="20" x2="40" y2="180" stroke="#CBD5E1" strokeWidth="1.5" />
          <line x1="40" y1="180" x2="285" y2="180" stroke="#CBD5E1" strokeWidth="1.5" />
          <text x="16" y="25" fontSize="10" fill="#64748B">ราคา</text>
          <text x="260" y="198" fontSize="10" fill="#64748B">ปริมาณ</text>

          {/* Demand Line (P=80,Q=40 -> P=20,Q=100) */}
          <line x1={toX(40)} y1={toY(80)} x2={toX(100)} y2={toY(20)} stroke="#0071E3" strokeWidth="2.5" />
          <text x={toX(98)} y={toY(22)} fontSize="11" fontWeight="600" fill="#0071E3">D (ซื้อ)</text>

          {/* Supply Line (P=20,Q=40 -> P=80,Q=100) */}
          <line x1={toX(40)} y1={toY(20)} x2={toX(100)} y2={toY(80)} stroke="#059669" strokeWidth="2.5" />
          <text x={toX(96)} y={toY(82)} fontSize="11" fontWeight="600" fill="#059669">S (ขาย)</text>

          {/* Equilibrium point */}
          <line x1="40" y1={toY(50)} x2={toX(70)} y2={toY(50)} stroke="#94A3B8" strokeDasharray="3 3" />
          <circle cx={toX(70)} cy={toY(50)} r="4" fill="#1D1D1F" />
          <text x={toX(70) + 6} y={toY(50) + 3} fontSize="9.5" fill="#1D1D1F">ดุลยภาพ (50 บ.)</text>

          {/* Shortage highlight */}
          {shortage > 0 && (
            <rect
              x={toX(qs)}
              y={ceilingY - 5}
              width={toX(qd) - toX(qs)}
              height="10"
              fill="#FF3B30"
              fillOpacity="0.22"
              rx="2"
            />
          )}

          {/* Price Ceiling Line */}
          <line x1="40" y1={ceilingY} x2="280" y2={ceilingY} stroke="#DC2626" strokeWidth="2" strokeDasharray="5 3" />
          <text x="45" y={ceilingY - 5} fontSize="9.5" fontWeight="600" fill="#DC2626">
            เพดานราคา ({ceilingPrice} บ.)
          </text>

          {shortage > 0 && (
            <>
              <circle cx={toX(qs)} cy={ceilingY} r="4" fill="#059669" />
              <circle cx={toX(qd)} cy={ceilingY} r="4" fill="#0071E3" />
            </>
          )}
        </svg>

        <div className="md:col-span-2 space-y-3">
          <div>
            <label className="block text-xs font-medium text-[#6E6E73] mb-1">
              ปรับเพดานราคา: <span className="text-[#1D1D1F] font-semibold tabular-nums">{ceilingPrice} บาท/หน่วย</span>
            </label>
            <input
              type="range"
              min={20}
              max={65}
              step={5}
              value={ceilingPrice}
              onChange={(e) => setCeilingPrice(Number(e.target.value))}
              className="w-full accent-[#0071E3] cursor-pointer"
            />
            <div className="flex justify-between text-[11px] text-[#6E6E73] tabular-nums">
              <span>20 บ.</span>
              <span>ดุลยภาพ 50 บ.</span>
              <span>65 บ.</span>
            </div>
          </div>

          <div className="rounded-xl bg-white p-3 border border-black/[0.06] space-y-1.5 text-xs">
            <div className="flex justify-between">
              <span className="text-[#6E6E73]">ความต้องการซื้อ (Qd)</span>
              <span className="font-semibold text-[#0071E3] tabular-nums">{qd} หน่วย</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#6E6E73]">ปริมาณเสนอขาย (Qs)</span>
              <span className="font-semibold text-[#059669] tabular-nums">{qs} หน่วย</span>
            </div>
            <div className="pt-1.5 border-t border-black/[0.06] flex justify-between items-center">
              <span className="font-medium text-[#1D1D1F]">สถานะตลาด</span>
              {shortage > 0 ? (
                <span className="font-semibold text-[#DC2626] tabular-nums">
                  ขาดตลาด {shortage} หน่วย
                </span>
              ) : (
                <span className="font-semibold text-[#059669]">สมดุล (ไม่ขาดตลาด)</span>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ---------------- 2. Demand & Supply Interactive Simulation ---------------- */
const DemandSupplySim: React.FC = () => {
  const [price, setPrice] = useState<number>(50);
  const qd = 120 - price;
  const qs = 20 + price;
  const diff = qs - qd;

  const toX = (q: number) => 40 + ((q - 10) / 100) * 240;
  const toY = (p: number) => 180 - ((p - 10) / 80) * 160;
  const py = toY(price);

  return (
    <div className="rounded-2xl bg-[#F5F5F7] p-4 border border-black/[0.06]">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div>
          <p className="text-sm font-semibold text-[#1D1D1F]">
            แบบจำลองกลไกราคา (อุปสงค์ - อุปทาน - ดุลยภาพ)
          </p>
          <p className="text-xs text-[#6E6E73]">
            เลื่อนระดับราคาเพื่อสังเกตภาวะสินค้าล้นตลาด ดุลยภาพ และขาดตลาด
          </p>
        </div>
        <span className="text-xs font-mono font-semibold tabular-nums px-2.5 py-1 rounded-lg bg-white border border-black/[0.08]">
          ราคาตลาด: {price} บาท
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-5 gap-4 items-center">
        <svg viewBox="0 0 310 210" className="w-full h-auto md:col-span-3 bg-white rounded-xl border border-black/[0.05] p-2">
          <line x1="40" y1="20" x2="40" y2="180" stroke="#CBD5E1" strokeWidth="1.5" />
          <line x1="40" y1="180" x2="285" y2="180" stroke="#CBD5E1" strokeWidth="1.5" />
          <line x1={toX(40)} y1={toY(80)} x2={toX(100)} y2={toY(20)} stroke="#0071E3" strokeWidth="2.5" />
          <line x1={toX(40)} y1={toY(20)} x2={toX(100)} y2={toY(80)} stroke="#059669" strokeWidth="2.5" />
          <text x={toX(98)} y={toY(22)} fontSize="11" fontWeight="600" fill="#0071E3">D</text>
          <text x={toX(98)} y={toY(82)} fontSize="11" fontWeight="600" fill="#059669">S</text>

          <line x1="40" y1={py} x2="280" y2={py} stroke="#1D1D1F" strokeWidth="1.5" strokeDasharray="4 3" />
          <circle cx={toX(qd)} cy={py} r="4.5" fill="#0071E3" />
          <circle cx={toX(qs)} cy={py} r="4.5" fill="#059669" />
          <circle cx={toX(70)} cy={toY(50)} r="3.5" fill="#6E6E73" />
        </svg>

        <div className="md:col-span-2 space-y-3">
          <input
            type="range"
            min={25}
            max={75}
            step={5}
            value={price}
            onChange={(e) => setPrice(Number(e.target.value))}
            className="w-full accent-[#0071E3] cursor-pointer"
          />
          <div className="rounded-xl bg-white p-3 border border-black/[0.06] space-y-1.5 text-xs">
            <div className="flex justify-between">
              <span className="text-[#6E6E73]">ปริมาณซื้อ (Qd)</span>
              <span className="font-semibold text-[#0071E3] tabular-nums">{qd} หน่วย</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#6E6E73]">ปริมาณขาย (Qs)</span>
              <span className="font-semibold text-[#059669] tabular-nums">{qs} หน่วย</span>
            </div>
            <div className="pt-1.5 border-t border-black/[0.06] font-semibold">
              {diff === 0 && <span className="text-[#059669]">จุดดุลยภาพ (Qd = Qs พอดี)</span>}
              {diff > 0 && <span className="text-[#D97706]">สินค้าล้นตลาด {diff} หน่วย (ราคาจะลดลง)</span>}
              {diff < 0 && <span className="text-[#DC2626]">สินค้าขาดตลาด {Math.abs(diff)} หน่วย (ราคาจะสูงขึ้น)</span>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ---------------- 3. Unemployment Interactive Calculator ---------------- */
const UnemploymentSim: React.FC = () => {
  const [employed, setEmployed] = useState<number>(45);
  const [unemployed, setUnemployed] = useState<number>(2);
  const [students, setStudents] = useState<number>(3);

  const laborForce = employed + unemployed;
  const totalWorkingAge = laborForce + students;
  const rate = laborForce > 0 ? ((unemployed / laborForce) * 100).toFixed(2) : '0.00';

  const empPct = (employed / totalWorkingAge) * 100;
  const unempPct = (unemployed / totalWorkingAge) * 100;
  const stuPct = (students / totalWorkingAge) * 100;

  return (
    <div className="rounded-2xl bg-[#F5F5F7] p-4 border border-black/[0.06]">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div>
          <p className="text-sm font-semibold text-[#1D1D1F]">
            เครื่องคำนวณจำลอง: อัตราการว่างงาน (ตามเกณฑ์ ILO)
          </p>
          <p className="text-xs text-[#6E6E73]">
            สังเกตว่าตัวหารคือ "กำลังแรงงานรวม ({laborForce} ล้าน)" ไม่ใช่วัยแรงงานทั้งหมด ({totalWorkingAge} ล้าน)
          </p>
        </div>
        <span className="text-sm font-mono font-bold text-[#0071E3] tabular-nums bg-white px-3 py-1 rounded-lg border border-black/[0.08]">
          อัตราการว่างงาน = {rate}%
        </span>
      </div>

      {/* Visual stacked bar */}
      <div className="h-7 w-full rounded-xl overflow-hidden flex border border-black/[0.08] mb-3 bg-white">
        <div
          style={{ width: `${empPct}%` }}
          className="bg-[#059669] text-white text-[11px] font-medium flex items-center justify-center transition-all"
        >
          มีงานทำ {employed}M
        </div>
        <div
          style={{ width: `${unempPct}%` }}
          className="bg-[#DC2626] text-white text-[11px] font-medium flex items-center justify-center transition-all"
        >
          {unemployed}M
        </div>
        <div
          style={{ width: `${stuPct}%` }}
          className="bg-[#94A3B8] text-white text-[11px] font-medium flex items-center justify-center transition-all"
        >
          นศ. {students}M
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
        <div className="bg-white p-3 rounded-xl border border-black/[0.06]">
          <label className="flex justify-between font-medium mb-1">
            <span className="text-[#059669]">ผู้มีงานทำ</span>
            <span className="tabular-nums">{employed} ล้านคน</span>
          </label>
          <input
            type="range"
            min={20}
            max={60}
            value={employed}
            onChange={(e) => setEmployed(Number(e.target.value))}
            className="w-full accent-[#059669] cursor-pointer"
          />
        </div>
        <div className="bg-white p-3 rounded-xl border border-black/[0.06]">
          <label className="flex justify-between font-medium mb-1">
            <span className="text-[#DC2626]">ผู้ว่างงาน (หางานอยู่)</span>
            <span className="tabular-nums">{unemployed} ล้านคน</span>
          </label>
          <input
            type="range"
            min={1}
            max={10}
            value={unemployed}
            onChange={(e) => setUnemployed(Number(e.target.value))}
            className="w-full accent-[#DC2626] cursor-pointer"
          />
        </div>
        <div className="bg-white p-3 rounded-xl border border-black/[0.06]">
          <label className="flex justify-between font-medium mb-1">
            <span className="text-[#6E6E73]">นศ./แม่บ้าน (ไม่นับตัวหาร)</span>
            <span className="tabular-nums">{students} ล้านคน</span>
          </label>
          <input
            type="range"
            min={0}
            max={15}
            value={students}
            onChange={(e) => setStudents(Number(e.target.value))}
            className="w-full accent-[#64748B] cursor-pointer"
          />
        </div>
      </div>

      <div className="mt-3 text-xs text-[#1D1D1F] bg-white rounded-xl p-2.5 border border-black/[0.06] font-mono tabular-nums text-center">
        ({unemployed} ÷ ({employed} + {unemployed})) × 100 = ({unemployed} ÷ {laborForce}) × 100 = {rate}%
      </div>
    </div>
  );
};

/* ---------------- 4. Exchange Rate Simulator ---------------- */
const ExchangeRateSim: React.FC<{ mode: 'weakening' | 'appreciation' }> = ({ mode }) => {
  const [rate, setRate] = useState<number>(mode === 'weakening' ? 40 : 32);
  const baseRate = mode === 'weakening' ? 38 : 35;
  const amount = 5000;
  const baseCost = amount * baseRate;
  const currentCost = amount * rate;
  const diff = currentCost - baseCost;

  return (
    <div className="rounded-2xl bg-[#F5F5F7] p-4 border border-black/[0.06]">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div>
          <p className="text-sm font-semibold text-[#1D1D1F]">
            {mode === 'weakening'
              ? 'จำลองผลกระทบ: เงินบาทอ่อนค่า (นำเข้า 5,000 ยูโร)'
              : 'จำลองผลกระทบ: สกุลเงินแข็งค่า-อ่อนค่าเทียบดอลลาร์'}
          </p>
          <p className="text-xs text-[#6E6E73]">
            {mode === 'weakening'
              ? 'เทียบจากเดือนฐาน 1 ยูโร = 38 บาท'
              : 'ลองปรับค่าเงิน (บาท/ดอลลาร์) เพื่อดูอำนาจซื้อและต้นทุน'}
          </p>
        </div>
        <span className="text-xs font-mono font-semibold tabular-nums px-2.5 py-1 rounded-lg bg-white border border-black/[0.08]">
          {mode === 'weakening' ? `1 ยูโร = ${rate} บาท` : `1 ดอลลาร์ = ${rate} บาท`}
        </span>
      </div>

      <input
        type="range"
        min={mode === 'weakening' ? 35 : 28}
        max={mode === 'weakening' ? 44 : 40}
        step={1}
        value={rate}
        onChange={(e) => setRate(Number(e.target.value))}
        className="w-full accent-[#0071E3] cursor-pointer mb-3"
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
        <div className="bg-white p-3 rounded-xl border border-black/[0.06]">
          <div className="text-[#6E6E73]">ต้นทุนเดิม ({baseRate} บ.)</div>
          <div className="text-base font-bold tabular-nums text-[#1D1D1F] mt-0.5">
            {baseCost.toLocaleString()} บาท
          </div>
        </div>
        <div className="bg-white p-3 rounded-xl border border-black/[0.06]">
          <div className="text-[#6E6E73]">ต้นทุนปัจจุบัน ({rate} บ.)</div>
          <div className="text-base font-bold tabular-nums text-[#0071E3] mt-0.5">
            {currentCost.toLocaleString()} บาท
          </div>
        </div>
        <div className="bg-white p-3 rounded-xl border border-black/[0.06]">
          <div className="text-[#6E6E73]">ส่วนต่างผู้นำเข้า</div>
          <div
            className={`text-base font-bold tabular-nums mt-0.5 ${
              diff > 0 ? 'text-[#DC2626]' : diff < 0 ? 'text-[#059669]' : 'text-[#1D1D1F]'
            }`}
          >
            {diff > 0
              ? `จ่ายเพิ่ม +${diff.toLocaleString()} บ.`
              : diff < 0
              ? `จ่ายลดลง ${Math.abs(diff).toLocaleString()} บ.`
              : 'เท่าเดิม 0 บ.'}
          </div>
        </div>
      </div>
    </div>
  );
};

/* ---------------- 5. Inflation / Deflation Simulator ---------------- */
const InflationDeflationSim: React.FC = () => {
  const [cpi, setCpi] = useState<number>(106);
  const change = cpi - 100;
  const state = change > 0 ? 'ภาวะเงินเฟ้อ (ของแพง เงินด้อยค่า)' : change < 0 ? 'ภาวะเงินฝืด (ของถูก เงินมีค่าสูง)' : 'เสถียรภาพราคา (เท่าปีฐาน)';

  return (
    <div className="rounded-2xl bg-[#F5F5F7] p-4 border border-black/[0.06]">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div>
          <p className="text-sm font-semibold text-[#1D1D1F]">
            จำลองดัชนีราคาผู้บริโภค (CPI เทียบปีฐาน = 100)
          </p>
          <p className="text-xs text-[#6E6E73]">
            คำนวณจากตะกร้าสินค้าและบริการ "ทั่วไป" ไม่ใช่สินค้าชนิดเดียว
          </p>
        </div>
        <span className="text-xs font-mono font-semibold tabular-nums px-2.5 py-1 rounded-lg bg-white border border-black/[0.08]">
          CPI = {cpi} ({change >= 0 ? `+${change}%` : `${change}%`})
        </span>
      </div>

      <input
        type="range"
        min={90}
        max={115}
        value={cpi}
        onChange={(e) => setCpi(Number(e.target.value))}
        className="w-full accent-[#0071E3] cursor-pointer mb-3"
      />

      <div className="bg-white rounded-xl p-3 border border-black/[0.06] text-xs space-y-2">
        <div className="font-semibold text-sm text-[#1D1D1F]">สถานะ: {state}</div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <div className="p-2 rounded-lg bg-[#F5F5F7]">
            <span className="font-semibold text-[#059669]">ผู้ได้เปรียบ: </span>
            {change > 0
              ? 'ลูกหนี้, พ่อค้า, ผู้ถือทองคำ/อสังหาฯ'
              : change < 0
              ? 'เจ้าหนี้, ผู้มีรายได้ประจำ, ผู้ถือเงินสด'
              : 'ทุกฝ่ายวางแผนการเงินได้มั่นคง'}
          </div>
          <div className="p-2 rounded-lg bg-[#F5F5F7]">
            <span className="font-semibold text-[#DC2626]">ผู้เสียเปรียบ: </span>
            {change > 0
              ? 'เจ้าหนี้, ผู้มีรายได้ประจำ, ผู้ออมเงินสด'
              : change < 0
              ? 'ลูกหนี้, เกษตรกร, นักธุรกิจ/ผู้ผลิต'
              : 'ไม่มีความผันผวนรุนแรง'}
          </div>
        </div>
      </div>
    </div>
  );
};

/* ---------------- 6. Market Failure Visual ---------------- */
const MarketFailureDiagram: React.FC = () => {
  const pillars = [
    { title: '1. การผูกขาด', desc: 'ผู้ขายรายเดียว ตั้งราคาแพงเกินจริง', color: '#DC2626' },
    { title: '2. ข้อมูลไม่สมมาตร', desc: 'ผู้ขายรู้มากกว่า ผู้ซื้อจำใจเชื่อ', color: '#D97706' },
    { title: '3. ผลกระทบภายนอก', desc: 'น้ำเสียโรงงาน (ลบ) / วัคซีน (บวก)', color: '#0071E3' },
    { title: '4. สินค้าสาธารณะ', desc: 'ไฟถนน สวนสาธารณะ (Free Rider)', color: '#059669' }
  ];
  return (
    <div className="rounded-2xl bg-[#F5F5F7] p-4 border border-black/[0.06]">
      <p className="text-sm font-semibold text-[#1D1D1F] mb-3">
        แผนภาพ 4 สาเหตุของภาวะตลาดล้มเหลว (Market Failure)
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {pillars.map((p) => (
          <div key={p.title} className="bg-white rounded-xl p-3 border border-black/[0.06]">
            <div className="text-xs font-bold" style={{ color: p.color }}>{p.title}</div>
            <div className="text-xs text-[#1D1D1F] mt-1">{p.desc}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

/* ---------------- 7. Religion & Other Visual Diagrams ---------------- */
const BaramiVisual: React.FC = () => (
  <div className="rounded-2xl bg-[#F5F5F7] p-4 border border-black/[0.06]">
    <p className="text-sm font-semibold text-[#1D1D1F] mb-2">แผนภาพคีย์เวิร์ดทศชาติชาดก (3 บารมีเด่น)</p>
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
      <div className="bg-white p-3 rounded-xl border border-black/[0.06]">
        <div className="font-bold text-[#0071E3]">ขันติบารมี (จันทกุมาร)</div>
        <div className="text-[#6E6E73] mt-1">อดทนคำดูถูกเหยียดหยาม อุปสรรค และความยากลำบาก</div>
      </div>
      <div className="bg-white p-3 rounded-xl border border-black/[0.06]">
        <div className="font-bold text-[#059669]">วิริยบารมี (มหาชนก)</div>
        <div className="text-[#6E6E73] mt-1">พากเพียร ขวนขวายหาความรู้ ไม่ย่อท้อต่อความล้มเหลว</div>
      </div>
      <div className="bg-white p-3 rounded-xl border border-black/[0.06]">
        <div className="font-bold text-[#D97706]">ปัญญาบารมี (มโหสถ)</div>
        <div className="text-[#6E6E73] mt-1">ใช้ความรู้ระดับสูง ร่างกฎหมาย แก้ปัญหาเพื่อส่วนรวม</div>
      </div>
    </div>
  </div>
);

const YonisoVisual: React.FC = () => (
  <div className="rounded-2xl bg-[#F5F5F7] p-4 border border-black/[0.06]">
    <p className="text-sm font-semibold text-[#1D1D1F] mb-2">โมเดลคิด 3 ขั้น: คุณ - โทษ - ทางออก</p>
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs text-center">
      <div className="bg-white p-3 rounded-xl border border-black/[0.06]">
        <div className="font-bold text-[#059669]">1. อัสสาทะ (คุณ)</div>
        <div className="text-[#6E6E73] mt-1">มองเห็นข้อดี/เงินก้อนใหญ่</div>
      </div>
      <div className="bg-white p-3 rounded-xl border border-black/[0.06]">
        <div className="font-bold text-[#DC2626]">2. อาทีนวะ (โทษ)</div>
        <div className="text-[#6E6E73] mt-1">เห็นบาปกรรม/ผิดกฎหมายระยะยาว</div>
      </div>
      <div className="bg-white p-3 rounded-xl border border-black/[0.06]">
        <div className="font-bold text-[#0071E3]">3. นิสสรณะ (ทางออก)</div>
        <div className="text-[#6E6E73] mt-1">ลาออกมาทำงานสุจริตสบายใจ</div>
      </div>
    </div>
  </div>
);

const IdappaccayataVisual: React.FC = () => (
  <div className="rounded-2xl bg-[#F5F5F7] p-4 border border-black/[0.06]">
    <p className="text-sm font-semibold text-[#1D1D1F] mb-2">วงจรเหตุปัจจัย: อิทัปปัจจยตา</p>
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
      <div className="bg-white p-3 rounded-xl border border-black/[0.06]">
        <div className="font-bold text-[#059669]">ฝ่ายเกิด (สมุทยวาร)</div>
        <div className="text-[#1D1D1F] mt-1">เมื่อสิ่งนี้มี → สิ่งนี้ย่อมมี</div>
        <div className="text-[#6E6E73]">เพราะสิ่งนี้เกิด → สิ่งนี้จึงเกิด</div>
      </div>
      <div className="bg-white p-3 rounded-xl border border-black/[0.06]">
        <div className="font-bold text-[#0071E3]">ฝ่ายดับ (นิโรธวาร)</div>
        <div className="text-[#1D1D1F] mt-1">เมื่อสิ่งนี้ไม่มี → สิ่งนี้ย่อมไม่มี</div>
        <div className="text-[#6E6E73]">เพราะสิ่งนี้ดับ → สิ่งนี้จึงดับ</div>
      </div>
    </div>
  </div>
);

const ProverbsVisual: React.FC = () => (
  <div className="rounded-2xl bg-[#F5F5F7] p-4 border border-black/[0.06]">
    <p className="text-sm font-semibold text-[#1D1D1F] mb-2">จับคู่พุทธศาสนสุภาษิตกับผู้รับคำเตือน</p>
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
      <div className="bg-white p-2.5 rounded-xl border border-black/[0.06]">
        <span className="font-semibold text-[#0071E3]">สติ โลกสฺมิ ชาคโร</span> — เตือนให้มีสติรอบคอบ
      </div>
      <div className="bg-white p-2.5 rounded-xl border border-black/[0.06]">
        <span className="font-semibold text-[#0071E3]">โก ฆตฺวา สุขํ เสติ</span> — เตือนให้ระงับความโกรธ
      </div>
      <div className="bg-white p-2.5 rounded-xl border border-black/[0.06]">
        <span className="font-semibold text-[#0071E3]">นตฺถิ โลเก อนินฺทิโต</span> — เตือนเมื่อถูกนินทา
      </div>
      <div className="bg-white p-2.5 rounded-xl border border-black/[0.06]">
        <span className="font-semibold text-[#DC2626]">อิณาทานํ ทุกขํ โลเก</span> — เตือน "ลูกหนี้" ไม่ใช่เจ้าหนี้
      </div>
    </div>
  </div>
);

const IslamPillarsVisual: React.FC = () => (
  <div className="rounded-2xl bg-[#F5F5F7] p-4 border border-black/[0.06]">
    <p className="text-sm font-semibold text-[#1D1D1F] mb-2">โครงสร้างหลักศาสนาอิสลาม</p>
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
      <div className="bg-white p-3 rounded-xl border border-black/[0.06]">
        <div className="font-bold text-[#059669]">ความสัมพันธ์ตรงต่อพระเจ้า</div>
        <div className="text-[#6E6E73] mt-1">ไม่มีระบบนักบวช มนุษย์ทุกคนเท่าเทียมกัน ยำเกรงต่อพระอัลลอฮ์องค์เดียว</div>
      </div>
      <div className="bg-white p-3 rounded-xl border border-black/[0.06]">
        <div className="font-bold text-[#0071E3]">ศรัทธา 6 · ปฏิบัติ 5</div>
        <div className="text-[#6E6E73] mt-1">ละหมาด 5 เวลา · ซะกาตช่วยเหลือผู้ยากไร้ · ถือศีลอดเดือนรอมฎอน · ฮัจญ์</div>
      </div>
    </div>
  </div>
);

const ReligionRulesVisual: React.FC = () => (
  <div className="rounded-2xl bg-[#F5F5F7] p-4 border border-black/[0.06]">
    <p className="text-sm font-semibold text-[#1D1D1F] mb-2">ข้อปฏิบัติและข้อห้ามเฉพาะศาสนา</p>
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
      <div className="bg-white p-2.5 rounded-xl border border-black/[0.06]">
        <div className="font-bold text-[#059669]">พุทธ</div>
        <div className="text-[#6E6E73]">ถือศีลอดฝึกตนได้ ไม่ผิดศีล</div>
      </div>
      <div className="bg-white p-2.5 rounded-xl border border-black/[0.06]">
        <div className="font-bold text-[#DC2626]">อิสลาม</div>
        <div className="text-[#6E6E73]">ห้ามดูดวง เสี่ยงโชค ดื่มสุรา</div>
      </div>
      <div className="bg-white p-2.5 rounded-xl border border-black/[0.06]">
        <div className="font-bold text-[#D97706]">ซิกข์</div>
        <div className="text-[#6E6E73]">ห้ามตัดผม และห้ามดื่มสุรา</div>
      </div>
      <div className="bg-white p-2.5 rounded-xl border border-black/[0.06]">
        <div className="font-bold text-[#0071E3]">คริสต์</div>
        <div className="text-[#6E6E73]">มีวันสับบาโตหยุดพักนมัสการ</div>
      </div>
    </div>
  </div>
);

const ScripturesVisual: React.FC = () => (
  <div className="rounded-2xl bg-[#F5F5F7] p-4 border border-black/[0.06]">
    <p className="text-sm font-semibold text-[#1D1D1F] mb-2">คัมภีร์สำคัญของ 5 ศาสนา</p>
    <div className="space-y-1.5 text-xs">
      <div className="bg-white px-3 py-2 rounded-lg border border-black/[0.06] flex justify-between">
        <span className="font-semibold text-[#059669]">อิสลาม: อัลกุรอาน (อาหรับ)</span>
        <span className="text-[#6E6E73]">วจนะพระอัลลอฮ์โดยตรงผ่านนบีมุฮัมมัด</span>
      </div>
      <div className="bg-white px-3 py-2 rounded-lg border border-black/[0.06] flex justify-between">
        <span className="font-semibold text-[#1D1D1F]">พุทธ: พระไตรปิฎก (บาลี)</span>
        <span className="text-[#6E6E73]">สังคายนา 3 ปิฎก (วินัย-สุตตันตะ-อภิธรรม)</span>
      </div>
      <div className="bg-white px-3 py-2 rounded-lg border border-black/[0.06] flex justify-between">
        <span className="font-semibold text-[#1D1D1F]">คริสต์: ไบเบิล · ฮินดู: พระเวท · ซิกข์: คุรุครันถสาหิพ</span>
        <span className="text-[#6E6E73]">คัมภีร์หลักประจำศาสนา</span>
      </div>
    </div>
  </div>
);

const RitualsVisual: React.FC = () => (
  <div className="rounded-2xl bg-[#F5F5F7] p-4 border border-black/[0.06]">
    <p className="text-sm font-semibold text-[#1D1D1F] mb-2">แก่นความหมายของพิธีกรรม</p>
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
      <div className="bg-white p-2.5 rounded-xl border border-black/[0.06]">
        <span className="font-bold text-[#0071E3]">ศีลมหาสนิท (คริสต์):</span> ระลึกถึงความรักและการไถ่บาปของพระเยซู
      </div>
      <div className="bg-white p-2.5 rounded-xl border border-black/[0.06]">
        <span className="font-bold text-[#059669]">จำพรรษา (พุทธ):</span> ป้องกันการเหยียบย่ำข้าวกล้าชาวบ้านฤดูฝน
      </div>
    </div>
  </div>
);

const FaithCompareVisual: React.FC = () => (
  <div className="rounded-2xl bg-[#F5F5F7] p-4 border border-black/[0.06]">
    <p className="text-sm font-semibold text-[#1D1D1F] mb-2">เปรียบเทียบแก่น "ศรัทธา"</p>
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
      <div className="bg-white p-3 rounded-xl border border-black/[0.06]">
        <div className="font-bold text-[#D97706]">ศรัทธาพุทธ (อเทวนิยม)</div>
        <div className="text-[#6E6E73] mt-1">เชื่อเรื่องกรรมและการกระทำของตน (ความขยันนำมาซึ่งผลดี)</div>
      </div>
      <div className="bg-white p-3 rounded-xl border border-black/[0.06]">
        <div className="font-bold text-[#059669]">ศรัทธาอิสลาม (เอกเทวนิยม)</div>
        <div className="text-[#6E6E73] mt-1">เชื่อมั่นในพระอัลลอฮ์องค์เดียว และคัมภีร์อัลกุรอาน</div>
      </div>
    </div>
  </div>
);

const UltimateGoalsVisual: React.FC = () => (
  <div className="rounded-2xl bg-[#F5F5F7] p-4 border border-black/[0.06]">
    <p className="text-sm font-semibold text-[#1D1D1F] mb-2">เป้าหมายสูงสุด 5 ศาสนา</p>
    <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-xs text-center">
      <div className="bg-white p-2.5 rounded-xl border border-black/[0.06]">
        <div className="font-bold">พุทธ</div>
        <div className="text-[#0071E3] mt-0.5">นิพพาน (ดับทุกข์)</div>
      </div>
      <div className="bg-white p-2.5 rounded-xl border border-black/[0.06]">
        <div className="font-bold">ฮินดู</div>
        <div className="text-[#DC2626] mt-0.5">โมกษะ (รวมปรมาตมัน)</div>
      </div>
      <div className="bg-white p-2.5 rounded-xl border border-black/[0.06]">
        <div className="font-bold">คริสต์</div>
        <div className="text-[#059669] mt-0.5">อาณาจักรพระเจ้า</div>
      </div>
      <div className="bg-white p-2.5 rounded-xl border border-black/[0.06]">
        <div className="font-bold">อิสลาม</div>
        <div className="text-[#059669] mt-0.5">สวรรค์นิรันดร์</div>
      </div>
      <div className="bg-white p-2.5 rounded-xl border border-black/[0.06]">
        <div className="font-bold">ซิกข์</div>
        <div className="text-[#D97706] mt-0.5">มุกติ (รวมพระเจ้า)</div>
      </div>
    </div>
  </div>
);

const FtaRegionsVisual: React.FC = () => (
  <div className="rounded-2xl bg-[#F5F5F7] p-4 border border-black/[0.06]">
    <p className="text-sm font-semibold text-[#1D1D1F] mb-2">แผนภาพภูมิภาค FTA ของไทย</p>
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
      <div className="bg-white p-3 rounded-xl border border-black/[0.06]">
        <div className="font-bold text-[#059669]">มีข้อตกลงระดับภูมิภาคแล้ว</div>
        <div className="text-[#6E6E73] mt-1">อาเซียน (AFTA), จีน, ญี่ปุ่น, เกาหลีใต้, เอเชียใต้ (อินเดีย), โอเชียเนีย, ฮ่องกง, RCEP</div>
      </div>
      <div className="bg-white p-3 rounded-xl border border-black/[0.06]">
        <div className="font-bold text-[#DC2626]">ยังไม่มี FTA ระดับภูมิภาค</div>
        <div className="text-[#1D1D1F] mt-1 font-semibold">ทวีปแอฟริกา</div>
      </div>
    </div>
  </div>
);

const EconomicCycleVisual: React.FC = () => (
  <div className="rounded-2xl bg-[#F5F5F7] p-4 border border-black/[0.06]">
    <p className="text-sm font-semibold text-[#1D1D1F] mb-2">วงจรกิจกรรมทางเศรษฐกิจ 4 ด้าน</p>
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs text-center">
      <div className="bg-white p-2.5 rounded-xl border border-black/[0.06] font-semibold text-[#0071E3]">1. การผลิต</div>
      <div className="bg-white p-2.5 rounded-xl border border-black/[0.06] font-semibold text-[#059669]">2. การกระจาย</div>
      <div className="bg-white p-2.5 rounded-xl border border-black/[0.06] font-semibold text-[#D97706]">3. การแลกเปลี่ยน</div>
      <div className="bg-white p-2.5 rounded-xl border border-black/[0.06] font-semibold text-[#1D1D1F]">4. การบริโภค</div>
    </div>
    <p className="text-xs text-[#DC2626] mt-2 text-center font-medium">
      การเข้าคูหาเลือกตั้ง = กิจกรรมทางการเมือง (ไม่ใช่กิจกรรมทางเศรษฐกิจ)
    </p>
  </div>
);

const CoopVisual: React.FC = () => (
  <div className="rounded-2xl bg-[#F5F5F7] p-4 border border-black/[0.06]">
    <p className="text-sm font-semibold text-[#1D1D1F] mb-2">สหกรณ์ vs บริษัทจำกัด</p>
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
      <div className="bg-white p-3 rounded-xl border border-black/[0.06]">
        <div className="font-bold text-[#059669]">สหกรณ์ (ประชาธิปไตย)</div>
        <div className="text-[#6E6E73] mt-1">ยึดหลัก 1 สมาชิก 1 เสียง · เน้นช่วยเหลือตนเองและสมาชิก</div>
      </div>
      <div className="bg-white p-3 rounded-xl border border-black/[0.06]">
        <div className="font-bold text-[#6E6E73]">บริษัทจำกัด</div>
        <div className="text-[#6E6E73] mt-1">นับเสียงตามจำนวนหุ้น · เน้นกำไรสูงสุดให้ผู้ถือหุ้น</div>
      </div>
    </div>
  </div>
);
