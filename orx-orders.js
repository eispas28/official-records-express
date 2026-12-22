/* ORX prototype: one shared list of certificate orders.
   Every page (Certificate Orders, Apostille Queue, Dashboard, Reports, batch pages)
   reads its orders from here, so an order shows the same customer, destination,
   format, dates and statuses wherever it appears. */
(function () {
  var cache = null;
  window.ORX_ORDERS = function () {
    if (cache) return cache;
    var s = 7;
    var r = function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
    var names = ['Ana Torres','Priya Nair','Grace Obi','Rosa Diaz','Hana Sato','Mia Rossi','Marcus Webb','Elena Petrova','Tomás Ruiz','Nora Quinn','Wei Zhang','Sofia Lund'];
    // order, customer, license, type, received [y,m,d,h,min], apostille step, certificate status, destination, apostille format
    var first = [
      ['UTCO-1054610001','Ana Torres','385440','New Issuance',[2026,10,16,9,2],'Queued','Issued','India','Paper'],
      ['UTCO-1053970001','Priya Nair','385441','New Issuance',[2026,10,15,16,40],'Sent to AX','Issued','Spain','Digital'],
      ['UTCO-1052830001','Grace Obi','385442','Replacement/Correction',[2026,10,15,14,15],'None','Error','—','Not Requested'],
      ['UTCO-1051420001','Rosa Diaz','296587','Replacement/Correction',[2026,10,14,15,5],'Queued','Issued','Italy','Paper'],
      ['UTCO-1050160001','Rosa Diaz','296587','New Issuance',[2026,10,12,14,15],'None','Revoked','—','Not Requested'],
      ['UTCO-1049350001','Hana Sato','385445','New Issuance',[2026,10,10,9,20],'Issued','Issued','United Kingdom','Digital'],
      ['UTCO-1048270001','Mia Rossi','385446','New Issuance',[2026,10,9,9,48],'Requested','Issued','Japan','Digital']
    ];
    var out = first.map(function (a) {
      return { order: a[0], urn: a[6] === 'Error' ? 'No URN' : 'x', customer: a[1], license: a[2], type: a[3], ts: new Date(a[4][0], a[4][1], a[4][2], a[4][3], a[4][4]).getTime(), apostille: a[5], status: a[6], _dest: a[7], _fmt: a[8] };
    });
    var ts = out[out.length - 1].ts, n = 104827;
    var ap = ['None','None','Issued','Queued','Sent to AX','Requested'];
    for (var i = 0; i < 105; i++) {
      ts -= (3 + Math.floor(r() * 20)) * 36e5; n -= 1 + Math.floor(r() * 90);
      var e = r() < .08, rv = !e && r() < .07;
      out.push({ order: 'UTCO-' + n + '0001', urn: e ? 'No URN' : 'x', customer: names[Math.floor(r() * names.length)], license: String(200000 + Math.floor(r() * 190000)), type: r() < .3 ? 'Replacement/Correction' : 'New Issuance', ts: ts, apostille: ap[Math.floor(r() * ap.length)], status: e ? 'Error' : rv ? 'Revoked' : 'Issued' });
    }
    var E = ['Rejected','Cancelled','Revoked'], CT = ['Spain','Italy','Germany','Japan','Mexico','France','Brazil','India','Canada','United Kingdom'];
    out.forEach(function (o, i) {
      var u = o.urn !== 'No URN';
      o.urn = u ? 'UTC-' + String(482913076 + i) : '—';
      o.email = o.customer.toLowerCase().normalize('NFD').replace(/[^a-z ]/g, '').replace(' ', '.') + '@example.com';
      o.type = o.type === 'New Issuance' ? 'New Issuance' : 'Correction';
      var a = o.apostille;
      if (o._fmt) o.apType = o._fmt;
      else o.apType = a === 'None' || o.status === 'Error' ? 'Not Requested' : (a === 'Issued' || a === 'Sent to AX') ? 'Digital' : (i % 2 ? 'Paper' : 'Digital');
      o.apStatus = o.apType === 'Not Requested' ? 'None' : o.status === 'Revoked' ? 'Revoked' : a === 'Queued' ? 'Queued' : a === 'Sent to AX' ? 'Sent to AX' : a === 'Requested' ? 'Requested' : i % 11 === 0 ? E[i % 3] : o.apType === 'Digital' ? 'Issued' : 'Printed';
      o.apostille = o.apType === 'Not Requested' ? (i % 2 ? 'Paper' : 'Digital') : o.apType;
      o.dest = o.apType === 'Not Requested' ? '—' : (o._dest || CT[i % CT.length]);
      o.cs = o.status === 'Error' ? 'Error' : o.status === 'Revoked' ? 'Revoked' : o.type === 'Correction' ? 'Reissued' : 'Issued';
      if (o.cs === 'Reissued') o.status = 'Reissued';
      delete o._dest; delete o._fmt;
    });
    return (cache = out);
  };
})();
