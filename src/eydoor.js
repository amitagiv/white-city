  // v167: front doors as they really are in Israel. Frame with a rebate, steel security leaf in four designs (long grooves, raised panels, slats with a
  // glass strip, six-panel wood), stainless pull bar or lever, lock rose and cylinder, peephole, hinges, stone sill and step, bristle mat, bell with a
  // name plate, wall lamp and the thin concrete canopy with a drip edge. DOORL: [x,y,z,angle,kind 0 house / 1 apartments,leaf colour]
  {const mk=()=>{const L=[];return{L,b:(w,h,d,x,y,z,c)=>L.push({g:new THREE.BoxGeometry(w,h,d),m:T_(x,y,z),c:C(c)}),
      cy:(r,l,x,y,z,c,rx,rz,n)=>L.push({g:new THREE.CylinderGeometry(r,r,l,n||10),m:TR(x,y,z,rx||0,0,rz||0),c:C(c)}),
      // raised panel: a bevelled plate standing on the leaf
      p:(w,h,x,y,z,t,bv,c)=>{const g=new THREE.BoxGeometry(w,h,t),q=g.attributes.position;for(let i=0;i<q.count;i++)if(q.getZ(i)>0){q.setX(i,q.getX(i)-Math.sign(q.getX(i))*bv);q.setY(i,q.getY(i)-Math.sign(q.getY(i))*bv)}g.computeVertexNormals();L.push({g,m:T_(x,y,z+t/2),c:C(c)})}}};
    const FR='#4a4541',SS='#b9bcbd',HN='#8b8f91';
    const frame=(q,apt)=>{const{b,cy}=q;for(const s of[-1,1]){b(.075,2.18,.15,s*.5525,1.09,.045,FR);b(.03,2.13,.05,s*.505,1.065,.10,'#5a5550')}b(1.18,.08,.15,0,2.14,.045,FR);b(1.02,.03,.05,0,2.112,.10,'#5a5550');
      b(1.14,.025,.2,0,.006,.05,'#a9a79f');b(1.5,.13,.62,0,-.055,.36,'#d3cab8');b(1.56,.03,.68,0,.012,.36,'#ddd5c4');// steel threshold, stone step with a nosing
      b(.7,.018,.42,0,.036,.36,'#54442f');b(.64,.008,.36,0,.047,.36,'#7a6446');// mat
      b(.085,.15,.028,.72,1.36,.02,'#d9dadb');b(.05,.035,.012,.72,1.395,.038,'#33393d');cy(.014,.012,.72,1.33,.038,'#8fb4d6',PI/2);b(.13,.045,.014,.72,1.5,.013,'#efe9da');// bell, name plate
      b(.09,.2,.03,-.74,1.98,.015,'#2b2d2f');b(.075,.17,.075,-.74,1.97,.065,'#f3ead2');b(.095,.02,.1,-.74,2.065,.06,'#2b2d2f');b(.095,.015,.1,-.74,1.875,.06,'#2b2d2f');
      if(!apt){b(1.9,.1,.95,0,2.47,.475,'#dcd8cf');b(1.94,.035,.99,0,2.535,.485,'#c9c4b9');b(1.8,.02,.06,0,2.412,.86,'#b9b4a8')}};
    const hard=(q,bar)=>{const{b,cy}=q;if(bar){cy(.016,1.2,.4,1.1,.125,SS,0,0,10);for(const y of[.65,1.55])cy(.01,.06,.4,y,.093,SS,PI/2)}else{b(.045,.24,.012,.42,1.02,.066,SS);cy(.012,.05,.42,1.07,.09,SS,PI/2);cy(.011,.13,.36,1.07,.115,SS,0,PI/2)}
      cy(.024,.018,.42,.9,.07,'#cfc7a8',PI/2,0,12);cy(.012,.008,0,1.52,.065,'#d8c37e',PI/2);for(const y of[.25,1.05,1.85])cy(.011,.1,-.497,y,.07,HN)};
    const W='#ffffff',G1='#a8a8a8',LEAF=[q=>{q.b(1,2.1,.06,0,1.05,.03,W);for(const x of[-.3,-.2,-.1])q.b(.012,1.9,.004,x,1.05,.0605,'#4c4c4c');for(const y of[.55,1.05,1.55])q.b(.55,.012,.004,.2,y,.0605,'#4c4c4c');hard(q,1)},
      q=>{q.b(1,2.1,.06,0,1.05,.03,W);for(const[y,h]of[[.42,.6],[1.04,.44],[1.66,.62]]){q.b(.8,h+.03,.006,0,y,.062,G1);q.p(.76,h-.01,0,y,.062,.018,.035,W)}hard(q,0)},
      q=>{q.b(1,2.1,.055,0,1.05,.0275,W);for(let k=0;k<13;k++)q.p(.66,.142,.13,.14+k*.152,.055,.012,.008,W);q.b(.13,1.8,.012,-.33,1.05,.057,'#1d2529');for(const x of[-.4,-.26])q.b(.014,1.82,.02,x,1.05,.06,SS);hard(q,1)},
      q=>{q.b(1,2.1,.06,0,1.05,.03,W);for(const x of[-.215,.215])for(const[y,h]of[[.45,.66],[1.16,.6],[1.75,.4]]){q.b(.36,h+.02,.006,x,y,.062,G1);q.p(.325,h-.02,x,y,.062,.02,.04,W)}hard(q,0)},
      // v188: grey-blue leaf with a glazed upper half behind flat bars, lock with a keypad
      q=>{q.b(1,.98,.06,0,.49,.03,W);for(const s of[-1,1])q.b(.2,1.12,.06,s*.4,1.54,.03,W);q.b(.6,.16,.06,0,2.02,.03,W);q.b(.6,.06,.06,0,1.01,.03,W);q.b(.6,.9,.012,0,1.49,.03,'#cfe0ea');for(const x of[-.2,-.1,0,.1,.2])q.b(.018,.9,.014,x,1.49,.05,'#e9edf0');for(const y of[1.28,1.7])q.b(.6,.016,.012,0,y,.052,'#e9edf0');for(const[y,h]of[[.5,.72]]){q.b(.74,h+.02,.006,0,y,.062,G1);q.p(.7,h-.02,0,y,.062,.018,.04,W)}hard(q,0);q.b(.07,.2,.025,.42,1.28,.07,'#1d2023');q.b(.05,.09,.004,.42,1.31,.084,'#39424a')}];
    let dm,d2;const KD=i=>i===H8O.id?4:Math.floor(Math.abs(Math.sin((i||0)*3.7+1.3)*4e4))%4,LG=[];window.__EYDOOR=(b,k)=>{k=KD(b.i);return[LG[k],d2,doorCol(b)]};// the same leaf for the door that swings open (inplace.js)
    const A=mk();frame(A);const B2=mk();{const{b,cy}=B2;// apartment lobby: glazed aluminium double door, name board, broad canopy
      for(const x of[-1.27,-.02,.02,1.27])b(.06,2.4,.1,x,1.2,.04,'#6d7376');for(const y of[.06,1.0,2.12,2.38])b(2.6,.06,.1,0,y,.04,'#6d7376');b(2.5,2.3,.02,0,1.2,.03,'#2d3a42');for(const s of[-1,1]){cy(.016,.7,s*.14,1.15,.14,SS);for(const y of[.85,1.45])cy(.01,.06,s*.14,y,.11,SS,PI/2)}
      b(3,.14,1.6,0,2.65,.8,'#d8d4cc');b(3.04,.04,1.64,0,2.74,.81,'#c2bdb2');b(2.9,.02,.05,0,2.57,1.5,'#b5b0a5');for(const x of[-.8,.8])b(.16,.02,.16,x,2.57,.8,'#fff3d6');b(2.7,.14,1,0,-.05,.5,'#cfc6b4');b(2.76,.03,1.05,0,.025,.5,'#d9d1c0');b(1.2,.02,.6,0,.05,.5,'#54442f');
      b(.42,.6,.05,1.62,1.45,.025,'#8d9396');for(let k=0;k<6;k++){b(.24,.05,.01,1.57,1.68-k*.08,.054,'#efe9da');b(.05,.05,.014,1.75,1.68-k*.08,.054,'#30373b')}}
    dm=vcm({roughness:.45,metalness:.05,envMapIntensity:.8});N3.door=dm;d2=dm.clone();
    for(const[k,q]of[[0,A],[1,B2]])(INAME=k?'door_apt':'door_frame',im(merge(q.L),dm,DOORL.filter(o=>o[4]===k),o=>TR(o[0],o[1],o[2],0,o[3],0),true));
    const DD=[[],[],[],[],[]];for(const o of DOORL)if(o[4]===0)DD[KD(o[6])].push(o);
    DD.forEach((l,k)=>{const q=mk();LEAF[k](q);LG[k]=merge(q.L);if(k===4){/* hinged on the left seen from the street */const g=LG[k],P=g.attributes.position,N=g.attributes.normal,ix=g.index;for(let i=0;i<P.count;i++){P.setX(i,-P.getX(i));N.setX(i,-N.getX(i))}if(ix)for(let i=0;i<ix.count;i+=3){const a=ix.getX(i+1);ix.setX(i+1,ix.getX(i+2));ix.setX(i+2,a)}else for(const A of Object.values(g.attributes))for(let i=0;i<A.count;i+=3)for(let c=0;c<A.itemSize;c++){const a=A.array[(i+1)*A.itemSize+c];A.array[(i+1)*A.itemSize+c]=A.array[(i+2)*A.itemSize+c];A.array[(i+2)*A.itemSize+c]=a}}const lm=(INAME='door_leaf',im(LG[k],dm,l,o=>TR(o[0],o[1],o[2],0,o[3],0),false));if(lm)l.forEach((o,i)=>lm.setColorAt(i,C(o[5])))})}
