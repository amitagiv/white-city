  // ---------------------------------------------------------------- v86: כפר הנוער הדסים, the school campus, from Amit's walk video
  //  (entrance gate -> lawn path -> planters by the stone wall -> flagstone path -> steps -> herringbone plaza -> grey yard -> light-blue
  //  prefabs -> the turquoise wall with the village sign -> the narrow path by the bar fence -> steps down -> the class).
  //  This part runs before the road surfaces and the building loop: campus service lanes become brick paths (no asphalt, no traffic) and
  //  the campus buildings get the colours, heights and kinds seen in the video.
  const HADIN=(x,z)=>x>2195&&x<2472&&z>-7748&&z<-7528;
  const HADO=(()=>{const W='#efeee8',LB='#c3d9e1',o={};
    const s=(l,k,h,f,fk,c,x)=>{for(const i of l)o[i]=Object.assign({k,h,f,fk,c},x||{})};
    s([3312,3314,3291],'school',7,2,'modp',W);s([3313],'school',8.4,2,'modp',W);s([3299],'school',7.4,2,'modp',W);s([3292],'school',3.6,1,'modp',W);
    s([3288],'school',10.2,3,'pub','#b45f3e');s([3290],'school',7,2,'modp','#85c7c0');
    s([3289,3311,3287,3295,3293,3300,3317,3301],'school',3.3,1,'res',LB);
    s([3298,3286,3297],'school',3.7,1,'res','#8597ab');
    o[3296]={skip:1};o[3294]={skip:1};o[1103]={skip:1};o[1114]={skip:1};/* v108/v112: inside the bigger Karaso */return o})();
  {let w=0,mv=0;for(const p of RA){let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const q of p[0]){x0=Math.min(x0,q[0]);x1=Math.max(x1,q[0]);z0=Math.min(z0,q[1]);z1=Math.max(z1,q[1])}
      if(HADIN(x0,z0)&&HADIN(x1,z1)){SWp.push(p);mv++}else RA[w++]=p}RA.length=w;window.__HADMV=mv}
