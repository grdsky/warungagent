// WarungAgent core — original code, no external APIs, simulated demo data labelled in UI.
function planDay(items, cash) {
  const steps = [];
  steps.push({step:'Understand', detail:`Read ${items.length} stock lines and today's cash position.`});
  const need = [], watch = [];
  let stockValue = 0, potentialMargin = 0;
  for (const it of items) {
    stockValue += it.stock * it.cost;
    potentialMargin += it.stock * (it.price - it.cost);
    const daysLeft = it.dailySales > 0 ? it.stock / it.dailySales : 99;
    const target = Math.ceil(it.dailySales * 7);
    if (daysLeft < 3) need.push({...it, daysLeft:+daysLeft.toFixed(1), want:Math.max(0,target-it.stock)});
    else if (daysLeft < 5) watch.push({...it, daysLeft:+daysLeft.toFixed(1)});
  }
  // Priority: soonest stock-out first, then margin per rupiah of cost.
  need.sort((a,b)=> a.daysLeft-b.daysLeft || ((b.price-b.cost)/b.cost)-((a.price-a.cost)/a.cost));
  steps.push({step:'Plan', detail:`${need.length} items run out in under 3 days; ${watch.length} on watch. One-week cover target, soonest stock-out first.`});
  // Adapt to budget: buy in priority order until cash runs out; defer the rest explicitly.
  let remaining = cash; const reorder = [], deferred = [];
  for (const n of need) {
    const qty = Math.min(n.want, Math.floor(remaining / n.cost));
    if (qty > 0) { reorder.push({...n, qty, spend:qty*n.cost}); remaining -= qty*n.cost; }
    if (qty < n.want) deferred.push({...n, short:n.want-qty});
  }
  const spend = reorder.reduce((s,r)=>s+r.spend,0);
  steps.push({step:'Adapt to budget', detail:`Cash Rp${cash.toLocaleString('id-ID')} allocated by priority: spend Rp${spend.toLocaleString('id-ID')}, Rp${remaining.toLocaleString('id-ID')} kept as reserve${deferred.length?`; deferred: ${deferred.map(d=>d.name+' x'+d.short).join(', ')} (order after tomorrow's sales)`:''}.`});
  const msg = reorder.length ? 'Halo, saya mau pesan:\n' + reorder.map(r=>`- ${r.name} x${r.qty}`).join('\n') + '\nMohon info total + ongkir. Terima kasih.' : 'Tidak ada pesanan hari ini.';
  steps.push({step:'Draft action', detail:'Supplier message drafted in Bahasa Indonesia. Nothing is sent without owner approval.'});
  steps.push({step:'Human gate', detail:'Owner approves, edits, or rejects. Every decision is written to the audit log.'});
  return {steps, reorder, deferred, watch, spend, remaining, stockValue, potentialMargin, msg, affordable: spend<=cash};
}
if (typeof module!=='undefined') module.exports={planDay};
