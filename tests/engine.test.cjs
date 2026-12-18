const {test}=require('node:test'),assert=require('node:assert/strict'),E=require('../engine.js');
test('statement extraction',()=>{const a=E.parse('12/12/2026 SWIGGY 450.00 DR\n13/12/2026 SALARY 15,000.00 CR\nClosing balance 14000.00');assert.equal(a.rows.length,2);assert.equal(a.rows[0].category,'Food & dining');assert.equal(a.rows[1].type,'income');assert.equal(a.rows[1].amount,15000);assert.equal(a.skipped.length,1)});
test('ambiguous imported rows flagged',()=>{const r=E.parse('12 Dec 2026 AMAZON 900.00 8,000.00').rows[0];assert.equal(r.type,'');assert.match(r.warning,/Multiple amounts/);assert.equal(r.date,'2026-12-12')});
test('invalid date',()=>assert.equal(E.dateFrom('31/02/2026').date,''));
test('paisa precision',()=>assert.equal(E.summarize([{type:'income',amount:.1},{type:'income',amount:.2}]).income,.3));
test('CSV formula safety',()=>assert.match(E.csv([{date:'2026-12-12',description:'=1+1',type:'expense',category:'Other',amount:1}]),/"'=1\+1"/));
