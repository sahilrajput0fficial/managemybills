/**
 * Converts a number into Indian currency words format.
 * Examples:
 * 123456.78 => One Lakh Twenty Three Thousand Four Hundred Fifty Six and Seventy Eight Paise Only
 * 100 => One Hundred Rupees Only
 */
const numberToWords = (num) => {
  if (num === 0) return 'Zero Rupees Only';
  
  const singleDigits = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'];
  const doubleDigits = ['Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
  const tensPlace = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
  
  const formatTrio = (n) => {
    let res = '';
    const h = Math.floor(n / 100);
    const remaining = n % 100;
    
    if (h > 0) {
      res += singleDigits[h] + ' Hundred ';
    }
    
    if (remaining > 0) {
      if (remaining < 10) {
        res += singleDigits[remaining];
      } else if (remaining < 20) {
        res += doubleDigits[remaining - 10];
      } else {
        const t = Math.floor(remaining / 10);
        const u = remaining % 10;
        res += tensPlace[t] + (u > 0 ? ' ' + singleDigits[u] : '');
      }
    }
    return res.trim();
  };

  const splitNum = num.toString().split('.');
  let mainPart = parseInt(splitNum[0]);
  let paisePart = splitNum[1] ? parseInt(splitNum[1].substring(0, 2).padEnd(2, '0')) : 0;
  
  let result = '';
  
  // Crores
  if (mainPart >= 10000000) {
    const crores = Math.floor(mainPart / 10000000);
    result += formatTrio(crores) + ' Crore ';
    mainPart %= 10000000;
  }
  
  // Lakhs
  if (mainPart >= 100000) {
    const lakhs = Math.floor(mainPart / 100000);
    result += formatTrio(lakhs) + ' Lakh ';
    mainPart %= 100000;
  }
  
  // Thousands
  if (mainPart >= 1000) {
    const thousands = Math.floor(mainPart / 1000);
    result += formatTrio(thousands) + ' Thousand ';
    mainPart %= 1000;
  }
  
  // Hundreds/Tens/Ones
  if (mainPart > 0) {
    result += formatTrio(mainPart);
  }
  
  result = result.trim() + ' Rupees';
  
  if (paisePart > 0) {
    result += ' and ' + formatTrio(paisePart) + ' Paise';
  }
  
  return result.trim() + ' Only';
};

export default numberToWords;
