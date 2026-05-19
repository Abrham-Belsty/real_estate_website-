import { useState, useEffect } from 'react';
import { calculateMortgage } from '../../utils/mortgageCalc';
import { formatETB } from '../../utils/formatETB';
import { generateAmortizationPDF } from '../../utils/pdfGenerator';
import { ChevronDownIcon, ChevronUpIcon } from '@heroicons/react/24/outline';

export default function MortgageCalculator({ defaultPrice = 0 }) {
  const [form, setForm] = useState({
    price: defaultPrice || '',
    downPayment: '',
    interestRate: '12',
    loanTermYears: '15',
    downPaymentType: 'amount', // 'amount' | 'percent'
  });
  const [result, setResult] = useState(null);
  const [showSchedule, setShowSchedule] = useState(false);

  useEffect(() => {
    if (defaultPrice) setForm(f => ({ ...f, price: defaultPrice }));
  }, [defaultPrice]);

  const calculate = () => {
    const price = Number(form.price);
    const dp = form.downPaymentType === 'percent'
      ? price * (Number(form.downPayment) / 100)
      : Number(form.downPayment);
    const rate = Number(form.interestRate);
    const term = Number(form.loanTermYears);

    if (!price || !rate || !term) return;

    const res = calculateMortgage({ price, downPayment: dp, interestRate: rate, loanTermYears: term });
    setResult({ ...res, principal: price - dp, dp, rate, term });
  };

  const handleDownloadPDF = () => {
    if (!result) return;
    generateAmortizationPDF(result.schedule, {
      principal: result.principal,
      rate: result.rate,
      term: result.term,
      monthly: result.monthly,
      totalInterest: result.totalInterest,
    });
  };

  return (
    <div className="card-dark p-6 rounded-xl">
      <h3 className="font-heading text-xl font-semibold text-white mb-6">
        🏦 Mortgage Calculator
      </h3>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
        <div>
          <label className="label">Property Price (ETB)</label>
          <input type="number" className="input" placeholder="e.g. 5000000"
            value={form.price} onChange={e => setForm(f => ({ ...f, price: e.target.value }))} />
        </div>

        <div>
          <label className="label">Down Payment</label>
          <div className="flex gap-2">
            <input type="number" className="input" placeholder={form.downPaymentType === 'percent' ? 'e.g. 20' : 'e.g. 1000000'}
              value={form.downPayment} onChange={e => setForm(f => ({ ...f, downPayment: e.target.value }))} />
            <select className="input w-24" value={form.downPaymentType} onChange={e => setForm(f => ({ ...f, downPaymentType: e.target.value }))}>
              <option value="amount">ETB</option>
              <option value="percent">%</option>
            </select>
          </div>
        </div>

        <div>
          <label className="label">Annual Interest Rate (%)</label>
          <input type="number" step="0.1" className="input" placeholder="e.g. 12"
            value={form.interestRate} onChange={e => setForm(f => ({ ...f, interestRate: e.target.value }))} />
        </div>

        <div>
          <label className="label">Loan Term (Years)</label>
          <select className="input" value={form.loanTermYears} onChange={e => setForm(f => ({ ...f, loanTermYears: e.target.value }))}>
            {[5, 10, 15, 20, 25, 30].map(y => <option key={y} value={y}>{y} years</option>)}
          </select>
        </div>
      </div>

      <button onClick={calculate} className="btn-primary w-full mb-6">Calculate</button>

      {result && (
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-4">
            <div className="bg-navy-light rounded-xl p-4 text-center">
              <p className="text-gray-400 text-xs mb-1">Monthly Payment</p>
              <p className="font-heading font-bold text-gold text-lg">{formatETB(Math.round(result.monthly))}</p>
            </div>
            <div className="bg-navy-light rounded-xl p-4 text-center">
              <p className="text-gray-400 text-xs mb-1">Total Payment</p>
              <p className="font-heading font-bold text-white text-lg">{formatETB(Math.round(result.total))}</p>
            </div>
            <div className="bg-navy-light rounded-xl p-4 text-center">
              <p className="text-gray-400 text-xs mb-1">Total Interest</p>
              <p className="font-heading font-bold text-red-400 text-lg">{formatETB(Math.round(result.totalInterest))}</p>
            </div>
          </div>

          <div className="flex gap-3">
            <button onClick={() => setShowSchedule(!showSchedule)} className="btn-secondary text-sm py-2 flex items-center gap-1">
              {showSchedule ? <ChevronUpIcon className="h-4 w-4" /> : <ChevronDownIcon className="h-4 w-4" />}
              Amortization Schedule
            </button>
            <button onClick={handleDownloadPDF} className="btn-ghost text-sm">
              📄 Download PDF
            </button>
          </div>

          {showSchedule && (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-navy-light">
                    <th className="text-left py-2 text-gray-400">Year</th>
                    <th className="text-right py-2 text-gray-400">Principal</th>
                    <th className="text-right py-2 text-gray-400">Interest</th>
                    <th className="text-right py-2 text-gray-400">Balance</th>
                  </tr>
                </thead>
                <tbody>
                  {result.schedule.map(row => (
                    <tr key={row.year} className="border-b border-navy-light/50 hover:bg-navy-light/30">
                      <td className="py-2 text-white">{row.year}</td>
                      <td className="py-2 text-right text-emerald">{formatETB(Math.round(row.principal))}</td>
                      <td className="py-2 text-right text-red-400">{formatETB(Math.round(row.interest))}</td>
                      <td className="py-2 text-right text-gray-300">{formatETB(Math.round(row.balance))}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
