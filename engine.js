(function(root){
const groups={
'Food & dining':/swiggy|zomato|restaurant|cafe|coffee|pizza|domino|food|canteen|tea\b/i,
'Groceries':/grocery|groceries|blinkit|zepto|bigbasket|dmart|kirana|supermarket/i,
'Transport':/uber|ola\b|rapido|petrol|diesel|fuel|irctc|metro|fastag|parking|bus\b/i,
'Shopping':/amazon|flipkart|myntra|ajio|meesho|shopping|clothing/i,
'Bills & utilities':/electricity|recharge|jio\b|airtel|broadband|water bill|gas bill|bsnl|vi recharge|utility/i,
'Education':/university|college|tuition|school|course|exam fee|udemy|coursera|srmu|education/i,
'Health':/hospital|pharmacy|medicine|doctor|clinic|apollo|medical|health/i,
'Entertainment':/netflix|spotify|hotstar|prime video|cinema|movie|bookmyshow|gaming/i,
'Housing':/rent\b|landlord|maintenance/i,
'Financial':/insurance|lic\b|emi\b|loan|interest charge|bank charge|mutual fund/i,
'Transfers':/transfer|upi|imps|neft|rtgs|sent to|paid to|received from/i
};
const categories=[...Object.keys(groups),'Salary','Refunds','Other income','Other'];
function category(desc,type){if(type==='income'){if(/salary|payroll|stipend/i.test(desc))return 'Salary';if(/refund|cashback|reversal/i.test(desc))return 'Refunds';return /transfer|upi|received|neft|imps/i.test(desc)?'Transfers':'Other income'}return Object.keys(groups).find(k=>groups[k].test(desc))||'Other'}
function validDate(s){if(!/^\d{4}-\d{2}-\d{2}$/.test(s))return false;const d=new Date(s+'T00:00:00Z');return !isNaN(d)&&d.toISOString().slice(0,10)===s}
function dateFrom(s){
 let m=s.match(/\b(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})\b/);
 let date=m?[m[1],m[2],m[3]]:null;
 if(!date){m=s.match(/\b(\d{1,2})[-/.](\d{1,2})[-/.](\d{2}|\d{4})\b/);if(m)date=[m[3].length===2?'20'+m[3]:m[3],m[2],m[1]]}
 if(!date){m=s.match(/\b(\d{1,2})[ -]+(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*[ ,.-]+(\d{4}|\d{2})\b/i);if(m){date=[m[3].length===2?'20'+m[3]:m[3],String('jan feb mar apr may jun jul aug sep oct nov dec'.split(' ').indexOf(m[2].toLowerCase())+1),m[1]]}}
 const value=date?date.map((p,i)=>i?p.padStart(2,'0'):p).join('-'):'';
 return {date:validDate(value)?value:'',raw:m?.[0]||''}
}
function parse(text){
 let rows=[],skipped=[];
 for(let raw of text.split(/\r?\n/)){
  let line=raw.trim();if(!line)continue;
  if(/opening balance|closing balance|available balance|total debit|total credit|total balance|account number|statement period|page \d|^date\s|^balance\b/i.test(line)){skipped.push(line);continue}
  const dt=dateFrom(line);let body=line.replace(dt.raw,'').trim();
  // Prefer currency/signed amounts or amounts with exactly two decimals; otherwise review trailing whole number.
  const matches=[...body.matchAll(/(?<![\w.])(?:₹|INR\s*|Rs\.?\s*|[+-]\s*)?\d[\d,]*(?:\.\d{2})?(?![\d.])/gi)];
  const strong=matches.filter(m=>/₹|INR|Rs|^[+-]|\.\d{2}$/i.test(m[0]));
  const candidates=strong.length?strong:matches.filter(m=>m.index+m[0].length===body.length);
  if(!candidates.length){skipped.push(line);continue}
  let m=candidates[0],amount=Number(m[0].replace(/[^\d.]/g,''));
  if(!amount||!Number.isFinite(amount)){skipped.push(line);continue}
  let type=/\b(?:credit(?:ed)?|cr|received|refund|cashback|salary)\b/i.test(body)||/^\+/.test(m[0])?'income':/\b(?:debit(?:ed)?|dr|paid|sent|purchase|withdrawal)\b/i.test(body)||/^-/.test(m[0])?'expense':'';
  const description=body.slice(0,m.index).replace(/[|:-]+$/,'').trim()||body.slice(m.index+m[0].length).trim()||'Statement transaction';
  rows.push({date:dt.date,description,amount,type,category:category(description,type||'expense'),source:line,warning:[!dt.date?'Date missing':'',!type?'Choose credit/debit':'',candidates.length>1?'Multiple amounts — check transaction vs balance':'',!strong.length?'Check amount':''].filter(Boolean).join(' · ')});
 }
 return {rows,skipped}
}
function summarize(rows){const income=rows.filter(r=>r.type==='income').reduce((n,r)=>n+Math.round(r.amount*100),0),expense=rows.filter(r=>r.type==='expense').reduce((n,r)=>n+Math.round(r.amount*100),0);const totals={};for(const r of rows)if(r.type==='expense')totals[r.category]=(totals[r.category]||0)+Math.round(r.amount*100);return {income:income/100,expense:expense/100,balance:(income-expense)/100,categories:Object.entries(totals).map(([name,v])=>({name,amount:v/100})).sort((a,b)=>b.amount-a.amount)}}
function csv(rows){const cell=s=>'"'+String(s).replace(/^[=+\-@\t\r]/,"'$&").replaceAll('"','""')+'"';return ['Date,Description,Type,Category,Amount',...rows.map(r=>[r.date,r.description,r.type,r.category,r.amount.toFixed(2)].map(cell).join(','))].join('\r\n')}
const api={categories,category,parse,dateFrom,validDate,summarize,csv};if(typeof module!=='undefined')module.exports=api;else root.SpendEngine=api;
})(globalThis);
