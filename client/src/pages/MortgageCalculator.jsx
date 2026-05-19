import MortgageCalc from '../components/mortgage/MortgageCalculator';

export default function MortgageCalculatorPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="font-heading text-4xl font-bold text-white mb-2">Mortgage Calculator</h1>
      <p className="text-gray-400 mb-8">Calculate your monthly mortgage payments in Ethiopian Birr (ETB)</p>
      <MortgageCalc />
    </div>
  );
}
