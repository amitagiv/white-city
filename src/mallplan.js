  // ---------------------------------------------------------------- v147: קניון ההדרים (B1267), the plan every mall part shares. Traced from the
  //  GovMap aerial (reference only) + Amit's night video IMG_1473 and day photos. `MP.W` = the outer face of the podium / canopy ring, west to east along
  //  המייסדים, round the roundabout corner and down ההדרים. The sidewalk polygon there is moved out to the real kerb and filled up to the building.
  const MP=(()=>{const b=BL[1267];if(!b)return null;
    const mv=[[2801.1,-5734.7,2802.4,-5735.2],[2804.6,-5731.8,2807.4,-5733],[2805.1,-5729.1,2809.2,-5729.8],[2805.8,-5729,2809.6,-5728.8],[2806.2,-5715.9,2810,-5715.9],[2804.3,-5702.5,2806.2,-5702.5]];
    for(const S of[RA,SWp])for(const p of S)for(const r of p)for(const q of r)if(q[0]>2800&&q[0]<2807&&q[1]<-5702&&q[1]>-5735)for(const m of mv)if(Math.hypot(q[0]-m[0],q[1]-m[1])<.16){q[0]=m[2];q[1]=m[3];break}
    // rounded corner: Chaikin on the traced points, ends kept
    let A=[[2788,-5730.35],[2796.4,-5730],[2801,-5729.6],[2803.9,-5727.3],[2805.7,-5723.9],[2806.4,-5719.1],[2805.8,-5713.2],[2804.4,-5706],[2803.2,-5701]];
    for(let k=0;k<3;k++){const o=[A[0]];for(let i=0;i<A.length-1;i++){const a=A[i],c=A[i+1];o.push([a[0]*.75+c[0]*.25,a[1]*.75+c[1]*.25],[a[0]*.25+c[0]*.75,a[1]*.25+c[1]*.75])}o.push(A[A.length-1]);A=o}
    const W=[[2749.4,-5731.7],[2757.5,-5731.5],...A];
    // the drum behind the ring at the corner (the struts land on it)
    let Dm=[[2790,-5724.2],[2796.5,-5725.4],[2800.2,-5724],[2801.7,-5720.4],[2801.4,-5714.5],[2799.9,-5706],[2797.9,-5699.5]];
    for(let k=0;k<3;k++){const o=[Dm[0]];for(let i=0;i<Dm.length-1;i++){const a=Dm[i],c=Dm[i+1];o.push([a[0]*.75+c[0]*.25,a[1]*.75+c[1]*.25],[a[0]*.25+c[0]*.75,a[1]*.25+c[1]*.75])}o.push(Dm[Dm.length-1]);Dm=o}
    SWp.push([[[2746,-5736.72],[2748.2,-5736.62],[2748.3,-5737.4],[2766.4,-5736.9],[2770.9,-5736],[2794.2,-5735.3],[2799.9,-5732.8],[2803.4,-5729.5],[2803.9,-5716],[2802,-5703],[2801.4,-5700.9],[2803,-5700.9],
      ...W.slice(1).reverse().map(q=>[q[0]-.05,q[1]+.1]),[2746,-5731.7]]]);
    if(typeof EYBAY!=='undefined')EYBAY.push([2764,-5741,1,0,1,9,4]);// paid bays along the podium (day photos, aerial)
    return{W,Dm}})();
