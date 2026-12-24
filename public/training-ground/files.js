// Makes the accountant's Excel and PDF files in the browser, without a library or a server.
// A report is {title, lines, sheets: [{name, cols, rows, total}]}. Numbers stay numbers. total: columns to add up.
{
const enc=new TextEncoder, esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const SAMPLE='SAMPLE FIGURES. NOT REAL ACCOUNTS.';

/* ---------- Excel: a zip of small XML files ---------- */
const CRC=Array.from({length:256},(_,n)=>{for(let k=0;k<8;k++)n=n&1?0xedb88320^n>>>1:n>>>1;return n>>>0});
const crc=b=>{let c=~0;for(const x of b)c=CRC[(c^x)&255]^c>>>8;return ~c>>>0};
function zip(files){
  const out=[],dir=[];let at=0;
  const head=(sig,size,set)=>{const v=new DataView(new ArrayBuffer(size));v.setUint32(0,sig,true);set((o,x)=>v.setUint16(o,x,true),(o,x)=>v.setUint32(o,x,true));return new Uint8Array(v.buffer)};
  for(const [name,text] of files){
    const n=enc.encode(name),d=enc.encode(text),c=crc(d);
    // 0x5c21 is 1 January 2026: a zip needs some date
    out.push(head(0x04034b50,30,(s,l)=>{s(4,20);s(12,0x5c21);l(14,c);l(18,d.length);l(22,d.length);s(26,n.length)}),n,d);
    dir.push(head(0x02014b50,46,(s,l)=>{s(4,20);s(6,20);s(14,0x5c21);l(16,c);l(20,d.length);l(24,d.length);s(28,n.length);l(42,at)}),n);
    at+=30+n.length+d.length;
  }
  const size=dir.reduce((t,x)=>t+x.length,0);
  return new Blob([...out,...dir,head(0x06054b50,22,(s,l)=>{s(8,files.length);s(10,files.length);l(12,size);l(16,at)})],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});
}
const X='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>', MAIN='http://schemas.openxmlformats.org/spreadsheetml/2006/main', REL='http://schemas.openxmlformats.org/officeDocument/2006/relationships';
function excel(r){
  // styles: 1 number, 2 heading, 3 total, 4 sample notice, 5 title
  const cell=(v,c,n,s)=>{const ref='ABCDEFGH'[c]+n;return typeof v==='number'?`<c r="${ref}" s="${s||1}"><v>${v}</v></c>`:v?.f?`<c r="${ref}" s="3"><f>${v.f}</f><v>${v.v}</v></c>`:`<c r="${ref}" t="inlineStr" s="${s||0}"><is><t>${esc(v??'')}</t></is></c>`};
  const sheet=t=>{
    const rows=[[[SAMPLE],4],[[`${r.title}: ${t.name}`],5],...r.lines.map(l=>[[l],0]),[[],0],[t.cols,2]], first=rows.length+1;
    t.rows.forEach(x=>rows.push([x,0])); const last=rows.length;
    if(t.total)rows.push([t.cols.map((c,i)=>i===0?'Total':t.total.includes(i)?{f:`SUM(${'ABCDEFGH'[i]}${first}:${'ABCDEFGH'[i]}${last})`,v:t.rows.reduce((s,x)=>s+x[i],0)}:''),3]);
    return `${X}<worksheet xmlns="${MAIN}"><cols>${t.cols.map((c,i)=>`<col min="${i+1}" max="${i+1}" width="${Math.max(14,...t.rows.map(x=>String(x[i]).length+3),c.length+3)}" customWidth="1"/>`).join('')}</cols><sheetData>${rows.map(([v,s],i)=>`<row r="${i+1}">${v.map((x,c)=>cell(x,c,i+1,s)).join('')}</row>`).join('')}</sheetData></worksheet>`;
  };
  const n=r.sheets.length, each=f=>r.sheets.map((t,i)=>f(i+1,t)).join('');
  return zip([
    ['[Content_Types].xml',`${X}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${each(i=>`<Override PartName="/xl/worksheets/sheet${i}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`)}</Types>`],
    ['_rels/.rels',`${X}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${REL}/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
    ['xl/workbook.xml',`${X}<workbook xmlns="${MAIN}" xmlns:r="${REL}"><sheets>${each((i,t)=>`<sheet name="${esc(t.name)}" sheetId="${i}" r:id="rId${i}"/>`)}</sheets></workbook>`],
    ['xl/_rels/workbook.xml.rels',`${X}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${each(i=>`<Relationship Id="rId${i}" Type="${REL}/worksheet" Target="worksheets/sheet${i}.xml"/>`)}<Relationship Id="rId${n+1}" Type="${REL}/styles" Target="styles.xml"/></Relationships>`],
    ['xl/styles.xml',`${X}<styleSheet xmlns="${MAIN}"><fonts count="3"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="14"/><name val="Calibri"/></font></fonts><fills count="4"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FFFFD42E"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFE9E8E6"/></patternFill></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="6"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="3" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/><xf numFmtId="0" fontId="1" fillId="3" borderId="0" xfId="0" applyFont="1" applyFill="1"/><xf numFmtId="3" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1" applyNumberFormat="1"/><xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"/><xf numFmtId="0" fontId="2" fillId="0" borderId="0" xfId="0" applyFont="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`],
    ...r.sheets.map((t,i)=>[`xl/worksheets/sheet${i+1}.xml`,sheet(t)])
  ]);
}

/* ---------- PDF: A4 pages of tables in the reader's built-in Helvetica ---------- */
function pdf(r){
  const W=595,H=842,L=44,R=W-44, pages=[]; let c,y;
  const pen=document.createElement('canvas').getContext('2d'), width=(s,z,b)=>{pen.font=`${b?'bold ':''}${z*10}px Helvetica, Arial, sans-serif`;return pen.measureText(s).width/10};
  const plain=s=>String(s).replace(/฿/g,'THB ').replace(/[−–]/g,'-').replace(/[’‘]/g,"'").replace(/[^\x20-\x7e]/g,'?');
  const text=(s,x,yy,z=10,b)=>c.push(`BT /F${b?2:1} ${z} Tf ${x.toFixed(1)} ${yy.toFixed(1)} Td (${plain(s).replace(/[\\()]/g,'\\$&')}) Tj ET`);
  const box=(x,yy,w,h,rgb)=>c.push(`${rgb} rg ${x} ${yy.toFixed(1)} ${w} ${h} re f 0 0 0 rg`);
  const page=()=>{c=[];pages.push(c);box(0,H-34,W,34,'1 0.83 0.18');text(SAMPLE,L,H-22,11,1);y=H-66};
  page();text(r.title,L,y,20,1);y-=20;r.lines.forEach(l=>{text(l,L,y);y-=14});y-=14;
  for(const t of r.sheets){
    const num=t.cols.map((_,i)=>typeof t.rows[0][i]==='number'), show=v=>typeof v==='number'?v.toLocaleString('en-US'):v;
    const all=[t.cols,...t.rows], sum=t.total&&t.cols.map((_,i)=>i===0?'Total':t.total.includes(i)?t.rows.reduce((s,x)=>s+x[i],0):''); if(sum)all.push(sum);
    const need=t.cols.map((_,i)=>Math.max(...all.map(x=>width(plain(show(x[i])),10,1)))+14), spare=(R-L-need.reduce((a,b)=>a+b))/t.cols.length, x=[L]; need.forEach((w,i)=>x.push(x[i]+w+spare));
    const line=(v,b)=>{v.forEach((s,i)=>{s=show(s);if(s!=='')text(s,num[i]?x[i+1]-7-width(plain(s),10,b):x[i]+5,y,10,b)});y-=17};
    const heads=()=>{box(L,y-5,R-L,17,'0.91 0.91 0.9');line(t.cols,1)};
    if(y<44+17*Math.min(all.length+2,8))page();
    text(t.name,L,y,13,1);y-=20;heads();
    for(const v of t.rows){if(y<52){page();text(t.name+', continued',L,y,13,1);y-=20;heads()}line(v)}
    if(sum){c.push(`0.6 G ${L} ${(y+12).toFixed(1)} m ${R} ${(y+12).toFixed(1)} l S`);line(sum,1)} y-=20;
  }
  pages.forEach((p,i)=>{c=p;text(`Page ${i+1} of ${pages.length}. Made with a ryrydev concept dashboard. Every figure and name is made up.`,L,26,9)});
  const obj=['<</Type/Catalog/Pages 2 0 R>>',`<</Type/Pages/Count ${pages.length}/Kids[${pages.map((_,i)=>`${5+i*2} 0 R`).join(' ')}]>>`,...['Helvetica','Helvetica-Bold'].map(f=>`<</Type/Font/Subtype/Type1/BaseFont/${f}/Encoding/WinAnsiEncoding>>`)];
  pages.forEach((p,i)=>{const s=p.join('\n');obj.push(`<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${W} ${H}]/Resources<</Font<</F1 3 0 R/F2 4 0 R>>>>/Contents ${6+i*2} 0 R>>`,`<</Length ${s.length}>>stream\n${s}\nendstream`)});
  let out='%PDF-1.4\n';const at=obj.map((o,i)=>{const n=out.length;out+=`${i+1} 0 obj\n${o}\nendobj\n`;return n}),ref=out.length;
  out+=`xref\n0 ${obj.length+1}\n0000000000 65535 f \n${at.map(n=>String(n).padStart(10,'0')+' 00000 n \n').join('')}trailer\n<</Size ${obj.length+1}/Root 1 0 R>>\nstartxref\n${ref}\n%%EOF`;
  return new Blob([out],{type:'application/pdf'});
}
window.saveReport=(kind,r)=>{
  const a=document.createElement('a'),u=URL.createObjectURL(kind==='pdf'?pdf(r):excel(r));
  a.href=u;a.download=`${r.file}.${kind}`;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),6e4);
};
}
