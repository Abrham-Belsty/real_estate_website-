/**
 * Calculate monthly mortgage payment
 * M = P[r(1+r)^n] / [(1+r)^n - 1]
 */
export const calculateMortgage = ({ price, downPayment, interestRate, loanTermYears }) => {
  const principal = price - downPayment;
  if (principal <= 0) return { monthly: 0, total: 0, totalInterest: 0, schedule: [] };

  const monthlyRate = interestRate / 100 / 12;
  const n = loanTermYears * 12;

  let monthly;
  if (monthlyRate === 0) {
    monthly = principal / n;
  } else {
    monthly = (principal * monthlyRate * Math.pow(1 + monthlyRate, n)) /
              (Math.pow(1 + monthlyRate, n) - 1);
  }

  const total = monthly * n;
  const totalInterest = total - principal;

  // Amortization schedule (yearly summary)
  const schedule = [];
  let balance = principal;
  for (let year = 1; year <= loanTermYears; year++) {
    let yearlyPrincipal = 0;
    let yearlyInterest = 0;
    for (let m = 0; m < 12; m++) {
      const interestPayment = balance * monthlyRate;
      const principalPayment = monthly - interestPayment;
      yearlyInterest += interestPayment;
      yearlyPrincipal += principalPayment;
      balance -= principalPayment;
    }
    schedule.push({
      year,
      principal: Math.max(0, yearlyPrincipal),
      interest: yearlyInterest,
      balance: Math.max(0, balance),
    });
  }

  return { monthly, total, totalInterest, schedule };
};
