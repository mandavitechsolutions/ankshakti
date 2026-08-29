export type NumerologyReport = { mobileTotal:number; driver:number; conductor:number; score:number; scoreLabel:string; pattern:string; compatible:number[]; enemies:number[]; hardCoreEnemies:number[]; neutral:number[]; recommendedTotals:number[] };

// Relationship matrix: update these values if your approved numerology methodology differs.
const MATRIX: Record<number, { lucky:number[]; enemy:number[]; hardEnemy:number[]; neutral:number[] }> = {
  1:{lucky:[1,2,3,9],enemy:[6,8],hardEnemy:[4],neutral:[5,7]},
  2:{lucky:[1,2,3,7],enemy:[5,8],hardEnemy:[9],neutral:[4,6]},
  3:{lucky:[1,2,3,5,6,9],enemy:[4,8],hardEnemy:[7],neutral:[]},
  4:{lucky:[5,6,8],enemy:[1,2,9],hardEnemy:[3],neutral:[7]},
  5:{lucky:[1,3,5,6],enemy:[2,9],hardEnemy:[8],neutral:[4,7]},
  6:{lucky:[3,5,6,9],enemy:[1,2],hardEnemy:[8],neutral:[4,7]},
  7:{lucky:[1,2,7],enemy:[4,6,8],hardEnemy:[3],neutral:[5,9]},
  8:{lucky:[5,6,8],enemy:[1,2,3,7],hardEnemy:[9],neutral:[4]},
  9:{lucky:[1,3,6,9],enemy:[2,4,5,8],hardEnemy:[7],neutral:[]}
};
const reduce = (n:number):number => { while(n > 9) n = String(n).split("").reduce((sum,d)=>sum+Number(d),0); return n; };
export function calculateNumerology(mobileInput:string, dobInput:string): NumerologyReport {
  const digits = mobileInput.replace(/\D/g, "");
  if (!/^\d{10}$/.test(digits)) throw new Error("Please enter a valid 10-digit mobile number.");
  const date = new Date(`${dobInput}T00:00:00`);
  if (!dobInput || Number.isNaN(date.valueOf())) throw new Error("Please choose a valid date of birth.");
  const mobileTotal = reduce(Array.from(digits).reduce((sum,d)=>sum+Number(d),0));
  const driver = reduce(date.getDate());
  const conductor = reduce(dobInput.replace(/-/g, "").split("").reduce((sum,d)=>sum+Number(d),0));
  const primary = MATRIX[conductor]; const secondary = MATRIX[driver];
  let score = 45;
  score += primary.lucky.includes(mobileTotal) ? 30 : primary.neutral.includes(mobileTotal) ? 10 : primary.enemy.includes(mobileTotal) ? -12 : -25;
  score += secondary.lucky.includes(mobileTotal) ? 15 : secondary.neutral.includes(mobileTotal) ? 5 : secondary.enemy.includes(mobileTotal) ? -6 : -12;
  score = Math.max(0, Math.min(100, score));
  const scoreLabel = score >= 80 ? "Strong alignment with your core numbers." : score >= 60 ? "A balanced and supportive number." : score >= 40 ? "Mixed energy; a tailored report can add context." : "Lower alignment; consider one of the recommended totals.";
  const pattern = `Your mobile number reduces to ${mobileTotal}. Your Driver number is ${driver}, showing your outward nature, while your Conductor number is ${conductor}, your broader life-path vibration. ${primary.lucky.includes(mobileTotal) ? "This mobile total sits in a supportive zone for your Conductor." : "This mobile total is not among your strongest Conductor matches."}`;
  const recommendedTotals = Array.from(new Set(primary.lucky.concat(secondary.lucky))).filter(n=>!primary.hardEnemy.includes(n)).slice(0,6);
  return { mobileTotal, driver, conductor, score, scoreLabel, pattern, compatible:primary.lucky, enemies:primary.enemy, hardCoreEnemies:primary.hardEnemy, neutral:primary.neutral, recommendedTotals };
}
