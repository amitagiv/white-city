  // ---------------------------------------------------------------- v86: כפר הנוער הדסים, the school campus, from Amit's walk video
  //  (entrance gate -> lawn path -> planters by the stone wall -> flagstone path -> steps -> herringbone plaza -> grey yard -> light-blue
  //  prefabs -> the turquoise wall with the village sign -> the narrow path by the bar fence -> steps down -> the class).
  //  This part runs before the road surfaces and the building loop: campus service lanes become brick paths (no asphalt, no traffic) and
  //  the campus buildings get the colours, heights and kinds seen in the video.
  const HADIN=(x,z)=>x>2195&&x<2472&&z>-7748&&z<-7528;
  // v146: hard surfaces of the walk (no garden terrace may lift them), and the raised brick path with its steps [surface height]
  const HADP=[[2384.4,2389.2,-7650.4,-7553],[2362,2389,-7650.4,-7647.6],[2335,2362,-7652.4,-7645.6],[2334.8,2348.8,-7646,-7635.8],[2307,2336,-7664.2,-7655],[2315,2336.2,-7673.2,-7664],[2274,2307.2,-7664.2,-7640],[2266.2,2273.5,-7697.2,-7661.5],[2241.8,2273.5,-7701.3,-7696.6]],
    HADHARD=(x,z)=>{if(!HADIN(x,z))return false;for(const q of HADP)if(x>=q[0]&&x<=q[1]&&z>=q[2]&&z<=q[3])return true;return false},
    HADT={z0:-7662,z1:-7692,y0:47.75,y1:47.46,n:12,tr:.32,r:.16},
    HADS=(x,z)=>{if(z>HADT.z0||x<2266.3||x>2273.4)return null;if(z>=HADT.z1)return HADT.y0+(HADT.y1-HADT.y0)*(z-HADT.z0)/(HADT.z1-HADT.z0);if(x<2268.2||x>2271)return null;const k=Math.floor((HADT.z1-z)/HADT.tr);return k<HADT.n-1?HADT.y1-(k+1)*HADT.r:null};
  const HADO=(()=>{const W='#efeee8',LB='#c3d9e1',o={};
    const s=(l,k,h,f,fk,c,x)=>{for(const i of l)o[i]=Object.assign({k,h,f,fk,c},x||{})};
    s([3312,3314,3291],'school',7,2,'modp',W);s([3313],'school',8.4,2,'modp',W);s([3299],'school',7.4,2,'modp',W);s([3292],'school',3.6,1,'modp',W);
    s([3288],'school',10.2,3,'pub','#ab9184');s([3290],'school',7,2,'modp','#85c7c0');
    s([3289,3311,3287,3295,3293,3300,3317,3301],'school',3.3,1,'res',LB);
    s([3298,3286,3297],'school',3.7,1,'res','#8597ab');
    o[3296]={skip:1};o[3294]={skip:1};o[1103]={skip:1};o[1114]={skip:1};/* v108/v112: inside the bigger Karaso */return o})();
  // v158: footprints that are really shade sails, the skate park, the amphitheatre stage, a tent court or empty court corners on the aerial photo
  for(const i of[2590,350,943,349,2853,3185,3184,2733,1551,1712,2852,2897,1484,2970,3378,1625,3277,2898,676,67])HADO[i]={skip:1};
  // v146: the houses added from the aerial just outside the land box stood over or under the hills there (up to 50 m): drop them
  for(const b of BL)if(b.cx>B[1]-13||b.cx<B[0]+5||b.cz<B[2]+5||b.cz>B[3]-5)HADO[b.i]={skip:1};
  {let w=0,mv=0;for(const p of RA){let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const q of p[0]){x0=Math.min(x0,q[0]);x1=Math.max(x1,q[0]);z0=Math.min(z0,q[1]);z1=Math.max(z1,q[1])}
      if(HADIN(x0,z0)&&HADIN(x1,z1)){SWp.push(p);mv++}else RA[w++]=p}RA.length=w;window.__HADMV=mv}
