  // v84: Amit's list of the shops of Even Yehuda (names + real street addresses). Each one is resolved to its building through the
  // house-number plates (EYBIZ.H: exact number on the street, else the nearest number with the same parity), replaces any older
  // entry with the same name and gets its real kind of place, colours, subtitle and interior variant (eshops / eshops2).
  {const NS=EYBIZ.NS,norm=s=>s.replace('המיסדים','המייסדים').replace(/^ה(?=רימון$)/,''),
    addr=(st,n)=>{const ids=new Set(NS.map((x,i)=>norm(x)===norm(st)?i:-1).filter(i=>i>=0));let best=null,bd=1e9;
      for(const[bi,si,num]of EYBIZ.H){if(!ids.has(si))continue;const v=parseInt(num,10);if(!(v>=0))continue;const d=Math.abs(v-n)+((v-n)%2?.5:0);if(d<bd){bd=d;best=bi}}return best},
    byName=re=>{const i=BL.findIndex(b=>b&&b.n&&re.test(b.n));return i>=0?i:null};
    // [match old names, name, category, bg, fg, subtitle, variant, where: [street,number] | building index | name regexp]
    const L=[
      [/גוטלה|Gutale/,'גוטלה','bakery','#2d4a2b','#f1ead8','מסעדה · קפה · קונדיטוריה','patis',['המייסדים',54]],
      [/שטמפפר/,'קפה שטמפפר במושבה','cafe','#3b2a20','#f1e4c8','בית קפה · מאז 1998','stamp',['ההסתדרות',2]],
      [/Haupt|האופט/,'Haupt','bakery','#1f1f1f','#e8c46a','מאפיית לחם כוסמין ושיפון','',['הלוחמים',9]],
      [/Lotie|לוטי/,'Lotie לוטי','bakery','#f7e1e6','#7a2e46','עוגות וקינוחי בוטיק','',['תמר',18]],
      [/החמישייה/,'החמישייה','grill','#b71c1c','#ffffff','גריל ישראלי · שווארמה','',['המייסדים',56]],
      [/המעדניה/,'המעדניה','deli','#a23b16','#fff4e0','מעדנייה · אוכל מוכן','',['המייסדים',63]],
      [/אבו יונס|Younes/,'אבו יונס','grill','#a23b16','#fff4e0','מסעדת גריל ובשרים','',2708],
      [/אלוף השו?ו?ארמה/,'אלוף השווארמה','grill','#f4b400','#7a1010','שווארמה · לאפה · צ\'יפס','',['בני בנימין',2]],
      [/שבתאי|Shabtai/,'Shabtai Pizza & Beer','pizza','#1b1b1b','#f2b134','פיצה ובירה','',['רימון',1]],
      [/Goz|גוז/,'Goz Goz','rest','#111111','#ffcc00','המבורגר · דור אלון 553','fast',16],
      [/חצר יין/,'חצר יין','bar','#4a0d1a','#f3e3c3','בר יין','',['האלה',27]],
      [/איזיק|Izik/,'Izik Bar','bar','#1a1a1a','#ff9f1c','בר · בירה · קוקטיילים','',['האלה',27]],
      [/ברוש עגלה/,'ברוש עגלה','cafe','#2f5d3a','#f4ead2','עגלת קפה · ליד אולם הספורט','cart',/רלף|קלין/],
      [/חדווה בגן/,'חדווה בגן','cafe','#7cb342','#ffffff','בית קפה בגן · תל יצחק','garden',3927],
      [/שוק המייסדים/,'שוק המייסדים','super','#1b5e20','#ffffff','שוק ירקות וסופר','',['המייסדים',66]],
      [/Homey|נעמי/,'Homey Naomy','florist','#e8d5e0','#6b2d5c','פרחים ומתנות','',['גבעונית',8]],
      [/פוטופון/,'פוטופון','photo','#e11d48','#ffffff','צילום · הדפסה · סלולר','',1267]];
    let n=0;for(const[re,name,cat,bg,fg,sub,v,w]of L){for(let i=EYBIZ.S.length-1;i>=0;i--)if(re.test(EYBIZ.S[i][1]))EYBIZ.S.splice(i,1);
      const bi=Array.isArray(w)?addr(w[0],w[1]):w instanceof RegExp?byName(w):w,b=BL[bi];if(!b||bi===1115)continue;
      const dx=b.door?b.door[0]-b.cx:0,dz=b.door?b.door[1]-b.cz:0;EYBIZ.S.push([bi,name,cat,bg,fg,sub,v,dx,dz]);n++}
    window.__EYUSER=EYBIZ.S.slice(-n);console.log('EY user shops',n)}
