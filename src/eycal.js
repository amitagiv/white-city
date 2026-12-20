// v121: colour calibration of Even Yehuda against the GovMap orthophoto (tools/evenyehuda/colcal.py measures photo vs top-down game shots per
// surface: asphalt, sidewalks, flat/tile/PV roofs, tree crowns, ground classes). Each entry is a linear RGB multiplier on the material's own
// colour (after its texture loaded). Live: change window.__EYCAL and call window.__EYCALAPPLY().
// terr = [all, lawn, straw, sand, red soil, dark soil] layers of the eyterrain shader. Measured on 4 spots (3 iterations), target: every
// surface's linear colour = photo / 0.8 (a little brighter than the noon orthophoto), neutral hue.
window.__EYCAL={asph:[.711,.759,.904],walk:[.357,.504,.714],paver:[.357,.504,.714],gpath:[.357,.504,.714],curb:[1,1,1],roofF:[.41,.48,.57],roofT:[.54,.59,.8],
  crn:[2.97,2,10.8],leaf:[1.4,1.65,8.64],terr:[[.52,.58,1.06],[1,1,1],[.78,.94,.84],[1,1,1],[1,1,1],[1,1,1]]};
window.__EYCALM=[];
window.__EYCALREG=(m,key)=>{if(!m)return;if(m.userData.calK===undefined)__EYCALM.push(m);m.userData.cal0=m.color.clone();m.userData.calK=key;m.color.multiply(new THREE.Color().fromArray(__EYCAL[key]))};
window.__EYCALAPPLY=()=>{for(const m of __EYCALM)m.color.copy(m.userData.cal0).multiply(new THREE.Color().fromArray(__EYCAL[m.userData.calK]));
  if(window.__EYK)__EYCAL.terr.forEach((v,i)=>__EYK.value[i].fromArray(v))};
// v122: tn = amplitude of 0.3-2 m procedural patch noise per terrain layer [-, lawn, straw, sand, red, dark] (eyterrain uEYN): the photo's
// ground has 1.5-2x the game's fine detail from above (shrubs, dry patches); a world-space hash noise adds it back (faded by pixel size, no shimmer).
window.__EYCAL.tn=[0,.35,.6,.6,.6,.6];// v124: calmer (was 1.2/2.5: blotchy)
{const ap=window.__EYCALAPPLY;window.__EYCALAPPLY=()=>{ap();if(window.__EYTN)__EYCAL.tn.forEach((v,i)=>__EYTN.value[i]=v)}}
